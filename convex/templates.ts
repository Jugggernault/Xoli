import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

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
    submitForApproval: v.optional(v.boolean()),
  },
  returns: v.id("templates"),
  handler: async (ctx, args) => {
    const now = Date.now();
    const templateId = await ctx.db.insert("templates", {
      orgId: args.orgId,
      waTemplateId: undefined,
      name: args.name.trim().toLowerCase(),
      language: args.language,
      category: args.category.toUpperCase(),
      status: args.submitForApproval ? "pending" : "draft",
      componentsJson: JSON.stringify({
        header: args.header?.trim() || null,
        body: args.bodyText,
        footer: args.footer?.trim() || null,
      }),
      bodyText: args.bodyText,
      qualityScore: undefined,
      rejectionReason: undefined,
      createdByBetterAuthUserId: args.createdByBetterAuthUserId,
      createdAt: now,
      updatedAt: now,
    });

    return templateId;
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
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.templateId);
    if (!existing) return null;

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
      updatedAt: Date.now(),
    });

    return null;
  },
});

export const deleteTemplate = mutation({
  args: { templateId: v.id("templates") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.templateId);
    return null;
  },
});