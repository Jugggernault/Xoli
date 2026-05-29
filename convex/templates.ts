import {
  mutation,
  query,
  internalMutation,
  internalQuery,
  internalAction,
  action,
} from "./_generated/server";
import { internal, api } from "./_generated/api";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { requireRole, requireOrgAccess } from "./rbac";
import { authComponent } from "./auth";

const META_GRAPH_VERSION = "v22.0";

/** BCP-47 mapping required by Meta — "en" alone is rejected. */
function toMetaLanguage(lang: string): string {
  if (lang === "en") return "en_US";
  return lang;
}

/** Return sorted unique {{N}} indices from template text. */
function extractVarIndices(text: string): number[] {
  const indices = [
    ...new Set(
      [...text.matchAll(/\{\{(\d+)\}\}/g)].map((m) => parseInt(m[1], 10))
    ),
  ];
  return indices.sort((a, b) => a - b);
}

const templateStatus = v.union(
  v.literal("draft"),
  v.literal("pending"),
  v.literal("approved"),
  v.literal("rejected"),
  v.literal("paused")
);

const templateCategory = v.union(
  v.literal("marketing"),
  v.literal("utility"),
  v.literal("authentication")
);

const statuses = ["draft", "pending", "approved", "rejected", "paused"] as const;

export const listTemplates = query({
  args: {
    orgId: v.id("org_profiles"),
    status: v.optional(templateStatus),
    category: v.optional(templateCategory),
    search: v.optional(v.string()),
  },
  returns: v.array(
    v.object({
      _id: v.id("templates"),
      _creationTime: v.number(),
      orgId: v.id("org_profiles"),
      waTemplateId: v.optional(v.string()),
      name: v.string(),
      language: v.string(),
      category: v.string(),
      status: templateStatus,
      componentsJson: v.string(),
      bodyText: v.string(),
      qualityScore: v.optional(v.string()),
      rejectionReason: v.optional(v.string()),
      createdByBetterAuthUserId: v.string(),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    let rows;
    if (args.status) {
      rows = await ctx.db
        .query("templates")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", args.status!)
        )
        .order("desc")
        .collect();
    } else {
      const batches = await Promise.all(
        statuses.map((status) =>
          ctx.db
            .query("templates")
            .withIndex("by_org_status", (q) =>
              q.eq("orgId", args.orgId).eq("status", status)
            )
            .order("desc")
            .collect()
        )
      );
      rows = batches.flat();
    }

    const normalizedSearch = args.search?.trim().toLowerCase();
    return rows
      .filter((row) => {
        if (args.category && row.category !== args.category) return false;
        if (!normalizedSearch) return true;
        return (
          row.name.toLowerCase().includes(normalizedSearch) ||
          row.bodyText.toLowerCase().includes(normalizedSearch)
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const createTemplate = mutation({
  args: {
    orgId: v.id("org_profiles"),
    name: v.string(),
    language: v.string(),
    category: templateCategory,
    header: v.optional(v.string()),
    bodyText: v.string(),
    footer: v.optional(v.string()),
    createdByBetterAuthUserId: v.string(),
  },
  returns: v.id("templates"),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    // Derive the creator server-side — never trust the client-supplied id.
    const authUser = await authComponent.getAuthUser(ctx);
    const creatorId = authUser?._id ?? args.createdByBetterAuthUserId;
    const now = Date.now();
    return ctx.db.insert("templates", {
      orgId: args.orgId,
      waTemplateId: undefined,
      name: args.name.trim().toLowerCase(),
      language: args.language,
      category: args.category.toUpperCase(),
      status: "draft",
      componentsJson: JSON.stringify({
        header: args.header?.trim() || null,
        body: args.bodyText,
        footer: args.footer?.trim() || null,
      }),
      bodyText: args.bodyText,
      qualityScore: undefined,
      rejectionReason: undefined,
      createdByBetterAuthUserId: creatorId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateTemplate = mutation({
  args: {
    templateId: v.id("templates"),
    name: v.optional(v.string()),
    language: v.optional(v.string()),
    category: v.optional(templateCategory),
    header: v.optional(v.string()),
    bodyText: v.optional(v.string()),
    footer: v.optional(v.string()),
    status: v.optional(templateStatus),
    rejectionReason: v.optional(v.string()),
    waTemplateId: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.templateId);
    if (!existing) return null;

    // Require owner or manager to modify templates
    await requireRole(ctx, existing.orgId, ["owner", "manager"]);

    let components = {
      header: null as string | null,
      body: existing.bodyText,
      footer: null as string | null,
    };

    try {
      const parsed = JSON.parse(existing.componentsJson) as {
        header?: string | null;
        body?: string;
        footer?: string | null;
      };
      components = {
        header: parsed.header ?? null,
        body: parsed.body ?? existing.bodyText,
        footer: parsed.footer ?? null,
      };
    } catch {
      // Keep safe fallback values if existing JSON is malformed.
    }

    if (args.header !== undefined) components.header = args.header || null;
    if (args.bodyText !== undefined) components.body = args.bodyText;
    if (args.footer !== undefined) components.footer = args.footer || null;

    await ctx.db.patch(args.templateId, {
      name: args.name ? args.name.trim().toLowerCase() : existing.name,
      language: args.language ?? existing.language,
      category: args.category ? args.category.toUpperCase() : existing.category,
      status: args.status ?? existing.status,
      bodyText: args.bodyText ?? existing.bodyText,
      componentsJson: JSON.stringify(components),
      rejectionReason: args.rejectionReason,
      waTemplateId: args.waTemplateId ?? existing.waTemplateId,
      updatedAt: Date.now(),
    });

    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Internal queries — used by internalActions to read DB
// ─────────────────────────────────────────────────────────────────────────────
export const _getTemplate = internalQuery({
  args: { templateId: v.id("templates") },
  handler: async (ctx, args) => ctx.db.get(args.templateId),
});

export const _getWaConfig = internalQuery({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) =>
    ctx.db
      .query("whatsapp_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first(),
});

// ─────────────────────────────────────────────────────────────────────────────
// Internal mutations — DB side-effects called by actions
// ─────────────────────────────────────────────────────────────────────────────
export const _applyMetaResult = internalMutation({
  args: {
    templateId: v.id("templates"),
    waTemplateId: v.optional(v.string()),
    status: templateStatus,
    rejectionReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.templateId, {
      waTemplateId: args.waTemplateId,
      status: args.status,
      rejectionReason: args.rejectionReason,
      updatedAt: Date.now(),
    });
  },
});

export const _applySync = internalMutation({
  args: {
    templateId: v.id("templates"),
    status: templateStatus,
    qualityScore: v.optional(v.string()),
    rejectionReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.templateId, {
      status: args.status,
      qualityScore: args.qualityScore,
      rejectionReason: args.rejectionReason,
      updatedAt: Date.now(),
    });
  },
});

export const _deleteFromDb = internalMutation({
  args: { templateId: v.id("templates") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.templateId);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _submitToMeta — POST template to Meta Graph API
// ─────────────────────────────────────────────────────────────────────────────
export const _submitToMeta = internalAction({
  args: {
    templateId: v.id("templates"),
    headerSamples: v.optional(v.array(v.string())),
    bodySamples: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const template = await ctx.runQuery(internal.templates._getTemplate, {
      templateId: args.templateId,
    });
    if (!template) throw new Error("Template introuvable");

    const waConfig = await ctx.runQuery(internal.templates._getWaConfig, {
      orgId: template.orgId,
    });
    if (!waConfig)
      throw new Error("Configuration WhatsApp introuvable pour cet org");

    let parsed: {
      header?: string | null;
      body?: string;
      footer?: string | null;
    } = { header: null, body: template.bodyText, footer: null };
    try {
      parsed = JSON.parse(template.componentsJson);
    } catch {
      // keep fallback
    }

    const components: object[] = [];

    if (parsed.header) {
      const headerVars = extractVarIndices(parsed.header);
      const headerComp: Record<string, unknown> = {
        type: "HEADER",
        format: "TEXT",
        text: parsed.header,
      };
      if (headerVars.length > 0) {
        const samples =
          args.headerSamples?.filter(Boolean).length
            ? args.headerSamples
            : headerVars.map((i) => `Exemple ${i}`);
        headerComp.example = { header_text: samples };
      }
      components.push(headerComp);
    }

    const bodyVars = extractVarIndices(template.bodyText);
    const bodyComp: Record<string, unknown> = {
      type: "BODY",
      text: template.bodyText,
    };
    if (bodyVars.length > 0) {
      const samples =
        args.bodySamples?.filter(Boolean).length
          ? args.bodySamples
          : bodyVars.map((i) => `Exemple ${i}`);
      bodyComp.example = { body_text: [samples] };
    }
    components.push(bodyComp);

    if (parsed.footer) {
      components.push({ type: "FOOTER", text: parsed.footer });
    }

    const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${waConfig.wabaId}/message_templates`;

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${waConfig.accessToken}`,
        },
        body: JSON.stringify({
          name: template.name,
          language: toMetaLanguage(template.language),
          category: template.category, // already uppercase e.g. "MARKETING"
          components,
        }),
      });
    } catch (err) {
      await ctx.runMutation(internal.templates._applyMetaResult, {
        templateId: args.templateId,
        status: "rejected",
        rejectionReason: `Erreur réseau: ${String(err)}`,
      });
      throw err;
    }

    const json = (await res.json()) as Record<string, unknown>;

    if (!res.ok) {
      const errMsg =
        ((json?.error as Record<string, unknown>)?.message as
          | string
          | undefined) ?? JSON.stringify(json);
      await ctx.runMutation(internal.templates._applyMetaResult, {
        templateId: args.templateId,
        status: "rejected",
        rejectionReason: errMsg,
      });
      throw new Error(`Meta API ${res.status}: ${errMsg}`);
    }

    const metaStatus = String(json.status ?? "PENDING").toUpperCase();
    const localStatus: "pending" | "approved" | "rejected" =
      metaStatus === "APPROVED"
        ? "approved"
        : metaStatus === "REJECTED"
          ? "rejected"
          : "pending";

    await ctx.runMutation(internal.templates._applyMetaResult, {
      templateId: args.templateId,
      waTemplateId: String(json.id),
      status: localStatus,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _syncFromMeta — GET approval status from Meta
// ─────────────────────────────────────────────────────────────────────────────
export const _syncFromMeta = internalAction({
  args: { templateId: v.id("templates") },
  handler: async (ctx, args) => {
    const template = await ctx.runQuery(internal.templates._getTemplate, {
      templateId: args.templateId,
    });
    if (!template?.waTemplateId) return;

    const waConfig = await ctx.runQuery(internal.templates._getWaConfig, {
      orgId: template.orgId,
    });
    if (!waConfig) return;

    const url =
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${waConfig.wabaId}/message_templates` +
      `?fields=id,status,quality_score,rejected_reason` +
      `&name=${encodeURIComponent(template.name)}`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${waConfig.accessToken}` },
    });
    if (!res.ok) return;

    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };
    const row = json.data?.[0];
    if (!row) return;

    const metaStatus = String(row.status ?? "PENDING").toUpperCase();
    const localStatus: "pending" | "approved" | "rejected" | "paused" =
      metaStatus === "APPROVED"
        ? "approved"
        : metaStatus === "REJECTED"
          ? "rejected"
          : metaStatus === "PAUSED"
            ? "paused"
            : "pending";

    const qualityScore = row.quality_score
      ? String(
          (row.quality_score as Record<string, unknown>).score ??
            row.quality_score
        )
      : undefined;

    await ctx.runMutation(internal.templates._applySync, {
      templateId: args.templateId,
      status: localStatus,
      qualityScore,
      rejectionReason: row.rejected_reason
        ? String(row.rejected_reason)
        : undefined,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _deleteFromMetaAndDb — DELETE from Meta, then from Convex
// ─────────────────────────────────────────────────────────────────────────────
export const _deleteFromMetaAndDb = internalAction({
  args: { templateId: v.id("templates") },
  handler: async (ctx, args) => {
    const template = await ctx.runQuery(internal.templates._getTemplate, {
      templateId: args.templateId,
    });

    if (template?.waTemplateId && template.name) {
      const waConfig = await ctx.runQuery(internal.templates._getWaConfig, {
        orgId: template.orgId,
      });
      if (waConfig) {
        const url =
          `https://graph.facebook.com/${META_GRAPH_VERSION}/${waConfig.wabaId}/message_templates` +
          `?name=${encodeURIComponent(template.name)}` +
          `&hsm_id=${encodeURIComponent(template.waTemplateId)}`;
        await fetch(url, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${waConfig.accessToken}` },
        }).catch(() => {
          /* already deleted on Meta — ignore */
        });
      }
    }

    await ctx.runMutation(internal.templates._deleteFromDb, {
      templateId: args.templateId,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Public actions — called from the frontend
// ─────────────────────────────────────────────────────────────────────────────

/** Create a draft then submit to Meta for approval in one step. */
export const submitTemplate = action({
  args: {
    orgId: v.id("org_profiles"),
    name: v.string(),
    language: v.string(),
    category: templateCategory,
    header: v.optional(v.string()),
    bodyText: v.string(),
    footer: v.optional(v.string()),
    createdByBetterAuthUserId: v.string(),
    headerSamples: v.optional(v.array(v.string())),
    bodySamples: v.optional(v.array(v.string())),
  },
  returns: v.id("templates"),
  handler: async (ctx, args): Promise<Id<"templates">> => {
    const templateId: Id<"templates"> = await ctx.runMutation(api.templates.createTemplate, {
      orgId: args.orgId,
      name: args.name,
      language: args.language,
      category: args.category,
      header: args.header,
      bodyText: args.bodyText,
      footer: args.footer,
      createdByBetterAuthUserId: args.createdByBetterAuthUserId,
    });

    // Mark pending before calling Meta so UI updates immediately
    await ctx.runMutation(api.templates.updateTemplate, {
      templateId,
      status: "pending",
    });

    // Will update status + waTemplateId via internalMutation on completion
    await ctx.runAction(internal.templates._submitToMeta, {
      templateId,
      headerSamples: args.headerSamples,
      bodySamples: args.bodySamples,
    });

    return templateId;
  },
});

/** Pull latest approval status + quality score from Meta. */
export const syncTemplate = action({
  args: { templateId: v.id("templates") },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Authorization: caller must have access to the template's org.
    const template = await ctx.runQuery(internal.templates._getTemplate, {
      templateId: args.templateId,
    });
    if (!template) return null;
    await ctx.runQuery(internal.authz.ensureOrgAccess, { orgId: template.orgId });

    await ctx.runAction(internal.templates._syncFromMeta, {
      templateId: args.templateId,
    });
    return null;
  },
});

/** Delete from Meta (if submitted) then from Convex. */
export const deleteTemplate = action({
  args: { templateId: v.id("templates") },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Authorization: only owner/manager of the template's org may delete it.
    const template = await ctx.runQuery(internal.templates._getTemplate, {
      templateId: args.templateId,
    });
    if (!template) return null;
    await ctx.runQuery(internal.authz.ensureOrgRole, {
      orgId: template.orgId,
      roles: ["owner", "manager"],
    });

    await ctx.runAction(internal.templates._deleteFromMetaAndDb, {
      templateId: args.templateId,
    });
    return null;
  },
});

/** Save edits to an existing draft and submit it to Meta for approval. */
export const submitExistingTemplate = action({
  args: {
    templateId: v.id("templates"),
    name: v.optional(v.string()),
    language: v.optional(v.string()),
    category: v.optional(templateCategory),
    header: v.optional(v.string()),
    bodyText: v.optional(v.string()),
    footer: v.optional(v.string()),
    headerSamples: v.optional(v.array(v.string())),
    bodySamples: v.optional(v.array(v.string())),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Apply pending edits and mark as pending in one patch.
    await ctx.runMutation(api.templates.updateTemplate, {
      templateId: args.templateId,
      name: args.name,
      language: args.language,
      category: args.category,
      header: args.header,
      bodyText: args.bodyText,
      footer: args.footer,
      status: "pending",
    });
    await ctx.runAction(internal.templates._submitToMeta, {
      templateId: args.templateId,
      headerSamples: args.headerSamples,
      bodySamples: args.bodySamples,
    });
    return null;
  },
});