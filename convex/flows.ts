import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole, requireOrgAccess } from "./rbac";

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
      createdByBetterAuthUserId: args.createdByBetterAuthUserId,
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
    if (!existing) {
      await ctx.db.insert("org_flow_configs", {
        orgId: args.orgId,
        flowId: args.flowId,
        enabled: args.enabled,
        enabledAt: args.enabled ? now : undefined,
        updatedAt: now,
      });
      return null;
    }

    await ctx.db.patch(existing._id, {
      enabled: args.enabled,
      enabledAt: args.enabled ? now : undefined,
      updatedAt: now,
    });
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

    await Promise.all(configs.map((row) => ctx.db.delete(row._id)));
    await ctx.db.delete(args.flowId);
    return null;
  },
});