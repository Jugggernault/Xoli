import { mutation, query, internalMutation, internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { requireRole, requireOrgAccess } from "./rbac";
import { authComponent } from "./auth";

export const listOrgFlows = query({
  args: {
    orgId: v.id("org_profiles"),
    search: v.optional(v.string()),
  },
  returns: v.array(
    v.object({
      _id: v.id("flows"),
      _creationTime: v.number(),
      name: v.string(),
      description: v.optional(v.string()),
      categories: v.array(v.string()),
      wabaFlowId: v.optional(v.string()),
      isPublished: v.boolean(),
      agentEnabled: v.boolean(),
      whenToUse: v.optional(v.string()),
      flowJson: v.string(),
      triggerConditions: v.optional(v.string()),
      createdByBetterAuthUserId: v.string(),
      createdAt: v.number(),
      updatedAt: v.number(),
      enabledForOrg: v.boolean(),
      enabledAt: v.optional(v.number()),
      triggerCount: v.number(),
      completionCount: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const configs = await ctx.db
      .query("org_flow_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const rows = await Promise.all(
      configs.map(async (config) => {
        const flow = await ctx.db.get(config.flowId);
        if (!flow) return null;

        const submissions = await ctx.db
          .query("flow_submissions")
          .withIndex("by_flow", (q) => q.eq("flowId", flow._id))
          .collect();

        return {
          ...flow,
          // Per-org WABA flow ID takes precedence over the global one on the flow record
          wabaFlowId: config.wabaFlowId ?? flow.wabaFlowId,
          enabledForOrg: config.enabled,
          enabledAt: config.enabledAt,
          triggerCount: submissions.length,
          completionCount: submissions.filter((s) => !!s.processedAt).length,
        };
      })
    );

    const normalizedSearch = args.search?.trim().toLowerCase();
    return rows
      .filter((row): row is NonNullable<typeof row> => !!row)
      .filter((row) => {
        if (!normalizedSearch) return true;
        return (
          row.name.toLowerCase().includes(normalizedSearch) ||
          (row.description ?? "").toLowerCase().includes(normalizedSearch)
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const createFlow = mutation({
  args: {
    orgId: v.id("org_profiles"),
    name: v.string(),
    description: v.optional(v.string()),
    categories: v.array(v.string()),
    flowJson: v.string(),
    createdByBetterAuthUserId: v.string(),
  },
  returns: v.id("flows"),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    // Derive the creator server-side — never trust the client-supplied id.
    const authUser = await authComponent.getAuthUser(ctx);
    const creatorId = authUser?._id ?? args.createdByBetterAuthUserId;
    const now = Date.now();
    const flowId = await ctx.db.insert("flows", {
      name: args.name,
      description: args.description,
      categories: args.categories,
      wabaFlowId: undefined,
      isPublished: true,
      agentEnabled: true,
      whenToUse: undefined,
      flowJson: args.flowJson,
      triggerConditions: undefined,
      createdByBetterAuthUserId: creatorId,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("org_flow_configs", {
      orgId: args.orgId,
      flowId,
      enabled: true,
      enabledAt: now,
      updatedAt: now,
    });

    return flowId;
  },
});

export const updateFlow = mutation({
  args: {
    orgId: v.id("org_profiles"),
    flowId: v.id("flows"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    categories: v.optional(v.array(v.string())),
    flowJson: v.optional(v.string()),
    isPublished: v.optional(v.boolean()),
    agentEnabled: v.optional(v.boolean()),
    whenToUse: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Authorization: caller must be owner/manager of an org that actually has
    // this flow configured — prevents editing another tenant's catalog flow.
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    const link = await ctx.db
      .query("org_flow_configs")
      .withIndex("by_org_flow", (q) =>
        q.eq("orgId", args.orgId).eq("flowId", args.flowId)
      )
      .first();
    if (!link) {
      throw new Error("Flow introuvable pour cette organisation");
    }

    await ctx.db.patch(args.flowId, {
      name: args.name,
      description: args.description,
      categories: args.categories,
      flowJson: args.flowJson,
      isPublished: args.isPublished,
      agentEnabled: args.agentEnabled,
      whenToUse: args.whenToUse,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const setOrgFlowEnabled = mutation({
  args: {
    orgId: v.id("org_profiles"),
    flowId: v.id("flows"),
    enabled: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    const existing = await ctx.db
      .query("org_flow_configs")
      .withIndex("by_org_flow", (q) => q.eq("orgId", args.orgId).eq("flowId", args.flowId))
      .first();

    const now = Date.now();
    let configId: string;
    let alreadyHasWabaId: boolean;

    if (!existing) {
      configId = await ctx.db.insert("org_flow_configs", {
        orgId: args.orgId,
        flowId: args.flowId,
        enabled: args.enabled,
        enabledAt: args.enabled ? now : undefined,
        updatedAt: now,
      });
      alreadyHasWabaId = false;
    } else {
      await ctx.db.patch(existing._id, {
        enabled: args.enabled,
        enabledAt: args.enabled ? now : undefined,
        // Clear any previous error when re-activating
        wabaFlowError: args.enabled ? undefined : existing.wabaFlowError,
        updatedAt: now,
      });
      configId = existing._id;
      alreadyHasWabaId = !!existing.wabaFlowId;
    }

    // Auto-create the WABA flow on first activation
    if (args.enabled && !alreadyHasWabaId) {
      await ctx.scheduler.runAfter(0, internal.flows._ensureOrgWabaFlow, {
        orgId: args.orgId,
        flowId: args.flowId,
        orgFlowConfigId: configId as any,
      });
    }

    return null;
  },
});

export const deleteFlow = mutation({
  args: {
    orgId: v.id("org_profiles"),
    flowId: v.id("flows"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    const configs = await ctx.db
      .query("org_flow_configs")
      .withIndex("by_org_flow", (q) => q.eq("orgId", args.orgId).eq("flowId", args.flowId))
      .collect();

    // Only allow deleting a flow this org actually has configured — otherwise a
    // tenant could delete a global catalog flow used by other orgs.
    if (configs.length === 0) {
      throw new Error("Flow introuvable pour cette organisation");
    }

    await Promise.all(configs.map((row) => ctx.db.delete(row._id)));
    await ctx.db.delete(args.flowId);
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// listPublishedCatalogFlows
// All published platform flows with this org's activation status.
// Used by the enterprise dashboard to browse and activate flows.
// ─────────────────────────────────────────────────────────────────────────────
export const listPublishedCatalogFlows = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const flows = await ctx.db
      .query("flows")
      .withIndex("by_published", (q) => q.eq("isPublished", true))
      .collect();

    const rows = await Promise.all(
      flows.map(async (flow) => {
        const config = await ctx.db
          .query("org_flow_configs")
          .withIndex("by_org_flow", (q) =>
            q.eq("orgId", args.orgId).eq("flowId", flow._id),
          )
          .first();

        const submissions = await ctx.db
          .query("flow_submissions")
          .withIndex("by_flow", (q) => q.eq("flowId", flow._id))
          .collect();

        return {
          ...flow,
          enabledForOrg: config?.enabled ?? false,
          // Per-org WABA flow ID (set automatically after activation)
          wabaFlowId: config?.wabaFlowId,
          wabaFlowError: config?.wabaFlowError,
          triggerCount: submissions.length,
          completionCount: submissions.filter((s) => !!s.processedAt).length,
        };
      }),
    );

    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Internal helpers for auto WABA flow creation
// ─────────────────────────────────────────────────────────────────────────────

export const _getFlowAndWabaConfig = internalQuery({
  args: {
    flowId: v.id("flows"),
    orgId: v.id("org_profiles"),
  },
  handler: async (ctx, args) => {
    const flow = await ctx.db.get(args.flowId);
    const wabaConfig = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first();
    return { flow, wabaConfig };
  },
});

export const _setOrgFlowWabaId = internalMutation({
  args: {
    orgFlowConfigId: v.id("org_flow_configs"),
    wabaFlowId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orgFlowConfigId, {
      wabaFlowId: args.wabaFlowId,
      wabaFlowError: undefined,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const _setOrgFlowError = internalMutation({
  args: {
    orgFlowConfigId: v.id("org_flow_configs"),
    error: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orgFlowConfigId, {
      wabaFlowError: args.error,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const _ensureOrgWabaFlow = internalAction({
  args: {
    orgId: v.id("org_profiles"),
    flowId: v.id("flows"),
    orgFlowConfigId: v.id("org_flow_configs"),
  },
  handler: async (ctx, args) => {
    const { flow, wabaConfig } = await ctx.runQuery(
      internal.flows._getFlowAndWabaConfig,
      { flowId: args.flowId, orgId: args.orgId },
    );

    if (!flow || !wabaConfig) {
      console.error("[flows] Missing flow or WABA config for org", args.orgId);
      return;
    }

    const microserviceUrl = process.env.WABA_MICROSERVICE_URL;
    const secret = process.env.WABA_INTERNAL_SECRET;
    if (!microserviceUrl || !secret) {
      console.error("[flows] WABA_MICROSERVICE_URL or WABA_INTERNAL_SECRET not configured");
      return;
    }

    try {
      const res = await fetch(`${microserviceUrl}/flow/ensure`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Secret": secret,
        },
        body: JSON.stringify({
          phone_id: wabaConfig.phoneId,
          access_token: wabaConfig.accessToken,
          waba_id: wabaConfig.wabaId,
          name: flow.name,
          categories: flow.categories,
          flow_json: JSON.parse(flow.flowJson),
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        let message = `Erreur ${res.status}`;
        try {
          const errJson = JSON.parse(errText);
          message = errJson?.detail ?? errJson?.message ?? message;
        } catch {
          if (errText) message = errText.slice(0, 200);
        }
        console.error("[flows] /flow/ensure failed:", res.status, errText);
        await ctx.runMutation(internal.flows._setOrgFlowError, {
          orgFlowConfigId: args.orgFlowConfigId,
          error: message,
        });
        return;
      }

      const data = (await res.json()) as { flow_id: string };
      await ctx.runMutation(internal.flows._setOrgFlowWabaId, {
        orgFlowConfigId: args.orgFlowConfigId,
        wabaFlowId: data.flow_id,
      });

      console.log("[flows] WABA flow ready for org", args.orgId, "→", data.flow_id);
    } catch (err) {
      console.error("[flows] Unexpected error in _ensureOrgWabaFlow:", err);
      await ctx.runMutation(internal.flows._setOrgFlowError, {
        orgFlowConfigId: args.orgFlowConfigId,
        error: err instanceof Error ? err.message : "Erreur inattendue",
      });
    }
  },
});