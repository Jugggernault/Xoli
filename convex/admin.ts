// ─────────────────────────────────────────────────────────────────────────────
// convex/admin.ts
//
// Platform super-admin queries and mutations for admin.xoli.app.
// Every public function is gated by requirePlatformAdmin().
// ─────────────────────────────────────────────────────────────────────────────

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requirePlatformAdmin } from "./admin_rbac";
import { authComponent } from "./auth";
import type { Id } from "./_generated/dataModel";

// ─────────────────────────────────────────────────────────────────────────────
// checkIsAdmin
// Lightweight check used by the admin layout to gate the UI.
// Returns true/false — never throws — so the layout can redirect cleanly.
// ─────────────────────────────────────────────────────────────────────────────
export const checkIsAdmin = query({
  args: {},
  handler: async (ctx) => {
    let authUser;
    try {
      authUser = await authComponent.getAuthUser(ctx);
    } catch {
      return false;
    }
    if (!authUser) return false;

    let admin = await ctx.db
      .query("platform_admins")
      .withIndex("by_user_id", (q) => q.eq("betterAuthUserId", authUser!._id))
      .first();

    // Fallback: match by email in case betterAuthUserId was recorded before
    // the user signed in for the first time (ID not yet known at record creation).
    if (!admin) {
      const email = ((authUser as any).email as string | undefined)?.toLowerCase();
      if (email) {
        admin = await ctx.db
          .query("platform_admins")
          .withIndex("by_email", (q) => q.eq("email", email))
          .first();
      }
    }

    return !!admin;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getPlatformStats
// Cross-org aggregates for the admin overview page.
// Realtime — client uses useQuery for live updates.
// ─────────────────────────────────────────────────────────────────────────────
export const getPlatformStats = query({
  args: {},
  handler: async (ctx) => {
    await requirePlatformAdmin(ctx);

    const now = Date.now();
    const last24h = now - 24 * 60 * 60 * 1000;
    const last7d = now - 7 * 24 * 60 * 60 * 1000;

    // Total orgs
    const allOrgs = await ctx.db.query("org_profiles").collect();
    const totalOrgs = allOrgs.length;
    const paidOrgs = allOrgs.filter(
      (o) => o.plan && o.plan !== "gratuit"
    ).length;
    const trialOrgs = allOrgs.filter(
      (o) => o.trialStartedAt && (!o.plan || o.plan === "gratuit")
    ).length;

    // Active conversations — realtime
    const allConversations = await ctx.db.query("conversations").collect();
    const activeConversations = allConversations.filter((c) =>
      ["bot", "open", "human"].includes(c.status)
    ).length;

    // Conversations escalated this week (aiPaused=true, created in last 7 days)
    const escalatedThisWeek = allConversations.filter(
      (c) => c.aiPaused && c.createdAt >= last7d
    ).length;

    // Failed messages last 24h
    const recentFailedMessages = await ctx.db
      .query("messages")
      .filter((q) =>
        q.and(
          q.eq(q.field("status"), "failed"),
          q.gte(q.field("createdAt"), last24h)
        )
      )
      .collect();
    const failedMessages24h = recentFailedMessages.length;

    // KB documents stuck in processing or failed
    const stuckKbDocs = await ctx.db
      .query("kb_documents")
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "processing"),
          q.eq(q.field("status"), "failed")
        )
      )
      .collect();
    const stuckKbCount = stuckKbDocs.length;

    // WABA configs in pending or disconnected state
    const problematicWaba = await ctx.db
      .query("whatsapp_configs")
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "disconnected")
        )
      )
      .collect();
    const problematicWabaCount = problematicWaba.length;

    return {
      totalOrgs,
      paidOrgs,
      trialOrgs,
      activeConversations,
      escalatedThisWeek,
      failedMessages24h,
      stuckKbCount,
      problematicWabaCount,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// listAllOrgs
// Paginated list of all tenants with summary info.
// accessToken is intentionally excluded from whatsapp_configs.
// ─────────────────────────────────────────────────────────────────────────────
export const listAllOrgs = query({
  args: {
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const orgs = await ctx.db.query("org_profiles").collect();

    const results = await Promise.all(
      orgs.map(async (org) => {
        const wabaConfig = await ctx.db
          .query("whatsapp_configs")
          .withIndex("by_org", (q) => q.eq("orgId", org._id))
          .first();

        const teamCount = await ctx.db
          .query("team_members")
          .withIndex("by_org", (q) => q.eq("orgId", org._id))
          .collect()
          .then((m) => m.length);

        return {
          _id: org._id,
          name: org.name,
          accountType: org.accountType,
          plan: org.plan ?? "gratuit",
          planExpiresAt: org.planExpiresAt,
          trialUsed: org.trialUsed ?? false,
          country: org.country,
          industry: org.industry,
          language: org.language,
          createdAt: org.createdAt,
          wabaStatus: wabaConfig?.status ?? null,
          wabaPhoneNumber: wabaConfig?.phoneNumber ?? null,
          teamMemberCount: teamCount,
        };
      })
    );

    const normalized = args.search?.trim().toLowerCase();
    if (!normalized) {
      return results.sort((a, b) => b.createdAt - a.createdAt);
    }

    return results
      .filter(
        (org) =>
          org.name.toLowerCase().includes(normalized) ||
          (org.wabaPhoneNumber ?? "").includes(normalized) ||
          (org.country ?? "").toLowerCase().includes(normalized)
      )
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getOrgDetail
// Full org detail for the enterprise detail page.
// accessToken is masked — only the last 6 chars are returned.
// ─────────────────────────────────────────────────────────────────────────────
export const getOrgDetail = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const org = await ctx.db.get(args.orgId);
    if (!org) return null;

    const wabaConfigs = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const agentConfig = await ctx.db
      .query("agent_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first();

    const teamMembers = await ctx.db
      .query("team_members")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const flowConfigs = await ctx.db
      .query("org_flow_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    return {
      org,
      wabaConfigs: wabaConfigs.map((c) => ({
        ...c,
        // Mask the access token — show only last 6 chars
        accessToken: `...${c.accessToken.slice(-6)}`,
      })),
      agentConfig,
      teamMembers,
      activeFlowCount: flowConfigs.filter((f) => f.enabled).length,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// listPlatformFlows
// All flows in the platform catalog (not org-scoped).
// ─────────────────────────────────────────────────────────────────────────────
export const listPlatformFlows = query({
  args: {
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const flows = await ctx.db.query("flows").collect();

    // Attach org activation count
    const results = await Promise.all(
      flows.map(async (flow) => {
        const orgCount = await ctx.db
          .query("org_flow_configs")
          .filter((q) => q.eq(q.field("flowId"), flow._id))
          .collect()
          .then((configs) => configs.filter((c) => c.enabled).length);

        const submissionCount = await ctx.db
          .query("flow_submissions")
          .withIndex("by_flow", (q) => q.eq("flowId", flow._id))
          .collect()
          .then((s) => s.length);

        return { ...flow, activeOrgCount: orgCount, submissionCount };
      })
    );

    const normalized = args.search?.trim().toLowerCase();
    if (!normalized) {
      return results.sort((a, b) => b.updatedAt - a.updatedAt);
    }

    return results
      .filter(
        (f) =>
          f.name.toLowerCase().includes(normalized) ||
          (f.description ?? "").toLowerCase().includes(normalized)
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getPlatformAgentSettings
// Read global agent knobs (singleton table).
// ─────────────────────────────────────────────────────────────────────────────
export const getPlatformAgentSettings = query({
  args: {},
  handler: async (ctx) => {
    await requirePlatformAdmin(ctx);
    return ctx.db.query("platform_agent_settings").first();
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// listPlatformAdmins
// ─────────────────────────────────────────────────────────────────────────────
export const listPlatformAdmins = query({
  args: {},
  handler: async (ctx) => {
    await requirePlatformAdmin(ctx);
    return ctx.db.query("platform_admins").collect();
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Mutations
// ─────────────────────────────────────────────────────────────────────────────

export const updateOrgPlan = mutation({
  args: {
    orgId: v.id("org_profiles"),
    plan: v.union(
      v.literal("gratuit"),
      v.literal("independant"),
      v.literal("organisation")
    ),
    planExpiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const org = await ctx.db.get(args.orgId);
    if (!org) throw new Error("Organisation introuvable");

    await ctx.db.patch(args.orgId, {
      plan: args.plan,
      planActivatedAt: Date.now(),
      planExpiresAt: args.planExpiresAt,
      updatedAt: Date.now(),
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// deletePlatformFlow
// Hard-deletes a flow from the catalog along with all org configs and submissions.
// ─────────────────────────────────────────────────────────────────────────────
export const deletePlatformFlow = mutation({
  args: {
    flowId: v.id("flows"),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const flow = await ctx.db.get(args.flowId);
    if (!flow) throw new Error("Flow introuvable");

    // Delete per-org activation configs
    const configs = await ctx.db
      .query("org_flow_configs")
      .filter((q) => q.eq(q.field("flowId"), args.flowId))
      .collect();
    await Promise.all(configs.map((c) => ctx.db.delete(c._id)));

    // Delete flow submissions
    const submissions = await ctx.db
      .query("flow_submissions")
      .withIndex("by_flow", (q) => q.eq("flowId", args.flowId))
      .collect();
    await Promise.all(submissions.map((s) => ctx.db.delete(s._id)));

    // Delete the flow itself
    await ctx.db.delete(args.flowId);
  },
});

export const upsertFlow = mutation({
  args: {
    flowId: v.optional(v.id("flows")),
    name: v.string(),
    description: v.optional(v.string()),
    categories: v.array(v.string()),
    flowJson: v.string(),
    whenToUse: v.optional(v.string()),
    triggerConditions: v.optional(v.string()),
    agentEnabled: v.boolean(),
    isPublished: v.optional(v.boolean()),
    wabaFlowId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await requirePlatformAdmin(ctx);

    // Validate JSON
    try {
      JSON.parse(args.flowJson);
    } catch {
      throw new Error("flowJson contient du JSON invalide");
    }
    if (args.triggerConditions) {
      try {
        JSON.parse(args.triggerConditions);
      } catch {
        throw new Error("triggerConditions contient du JSON invalide");
      }
    }

    const now = Date.now();

    if (args.flowId) {
      const existing = await ctx.db.get(args.flowId);
      if (!existing) throw new Error("Flow introuvable");

      await ctx.db.patch(args.flowId, {
        name: args.name,
        description: args.description,
        categories: args.categories,
        flowJson: args.flowJson,
        whenToUse: args.whenToUse,
        triggerConditions: args.triggerConditions,
        agentEnabled: args.agentEnabled,
        ...(args.isPublished !== undefined && { isPublished: args.isPublished }),
        ...(args.wabaFlowId !== undefined && { wabaFlowId: args.wabaFlowId || undefined }),
        updatedAt: now,
      });
      return args.flowId;
    }

    return await ctx.db.insert("flows", {
      name: args.name,
      description: args.description,
      categories: args.categories,
      flowJson: args.flowJson,
      whenToUse: args.whenToUse,
      triggerConditions: args.triggerConditions,
      agentEnabled: args.agentEnabled,
      isPublished: args.isPublished ?? false,
      wabaFlowId: args.wabaFlowId || undefined,
      createdByBetterAuthUserId: admin.betterAuthUserId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const publishFlow = mutation({
  args: {
    flowId: v.id("flows"),
    isPublished: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const flow = await ctx.db.get(args.flowId);
    if (!flow) throw new Error("Flow introuvable");

    await ctx.db.patch(args.flowId, {
      isPublished: args.isPublished,
      updatedAt: Date.now(),
    });
  },
});

export const setFlowAgentEnabled = mutation({
  args: {
    flowId: v.id("flows"),
    agentEnabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    const flow = await ctx.db.get(args.flowId);
    if (!flow) throw new Error("Flow introuvable");

    await ctx.db.patch(args.flowId, {
      agentEnabled: args.agentEnabled,
      updatedAt: Date.now(),
    });
  },
});

export const updatePlatformAgentSettings = mutation({
  args: {
    maxTurnsBeforeEscalation: v.number(),
    escalationConfidenceThreshold: v.number(),
  },
  handler: async (ctx, args) => {
    await requirePlatformAdmin(ctx);

    if (
      args.escalationConfidenceThreshold < 0 ||
      args.escalationConfidenceThreshold > 1
    ) {
      throw new Error("escalationConfidenceThreshold doit être entre 0 et 1");
    }
    if (args.maxTurnsBeforeEscalation < 1) {
      throw new Error("maxTurnsBeforeEscalation doit être >= 1");
    }

    const existing = await ctx.db.query("platform_agent_settings").first();
    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        maxTurnsBeforeEscalation: args.maxTurnsBeforeEscalation,
        escalationConfidenceThreshold: args.escalationConfidenceThreshold,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("platform_agent_settings", {
        maxTurnsBeforeEscalation: args.maxTurnsBeforeEscalation,
        escalationConfidenceThreshold: args.escalationConfidenceThreshold,
        createdAt: now,
        updatedAt: now,
      });
    }
  },
});

export const addPlatformAdmin = mutation({
  args: {
    email: v.string(),
    betterAuthUserId: v.string(),
  },
  handler: async (ctx, args) => {
    const caller = await requirePlatformAdmin(ctx);

    // Prevent duplicate
    const existing = await ctx.db
      .query("platform_admins")
      .withIndex("by_user_id", (q) =>
        q.eq("betterAuthUserId", args.betterAuthUserId)
      )
      .first();

    if (existing) throw new Error("Cet utilisateur est déjà admin plateforme");

    await ctx.db.insert("platform_admins", {
      betterAuthUserId: args.betterAuthUserId,
      email: args.email.toLowerCase().trim(),
      addedByBetterAuthUserId: caller.betterAuthUserId,
      createdAt: Date.now(),
    });
  },
});

export const removePlatformAdmin = mutation({
  args: {
    adminId: v.id("platform_admins"),
  },
  handler: async (ctx, args) => {
    const caller = await requirePlatformAdmin(ctx);

    const target = await ctx.db.get(args.adminId);
    if (!target) throw new Error("Admin introuvable");

    // Cannot remove yourself
    if (target.betterAuthUserId === caller.betterAuthUserId) {
      throw new Error("Vous ne pouvez pas vous supprimer vous-même");
    }

    await ctx.db.delete(args.adminId);
  },
});
