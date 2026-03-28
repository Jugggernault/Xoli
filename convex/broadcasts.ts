import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole } from "./rbac";

const broadcastStatus = v.union(
  v.literal("draft"),
  v.literal("scheduled"),
  v.literal("running"),
  v.literal("completed"),
  v.literal("failed")
);

const statuses = ["draft", "scheduled", "running", "completed", "failed"] as const;

export const listBroadcasts = query({
  args: {
    orgId: v.id("org_profiles"),
    status: v.optional(broadcastStatus),
    search: v.optional(v.string()),
  },
  returns: v.array(
    v.object({
      _id: v.id("broadcasts"),
      _creationTime: v.number(),
      orgId: v.id("org_profiles"),
      name: v.string(),
      templateId: v.id("templates"),
      audienceFilterJson: v.string(),
      status: broadcastStatus,
      scheduledAt: v.optional(v.number()),
      startedAt: v.optional(v.number()),
      completedAt: v.optional(v.number()),
      totalRecipients: v.number(),
      sentCount: v.number(),
      deliveredCount: v.number(),
      readCount: v.number(),
      failedCount: v.number(),
      createdByBetterAuthUserId: v.string(),
      createdAt: v.number(),
      updatedAt: v.number(),
      templateName: v.optional(v.string()),
    })
  ),
  handler: async (ctx, args) => {
    let rows;
    if (args.status) {
      rows = await ctx.db
        .query("broadcasts")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", args.status!)
        )
        .order("desc")
        .collect();
    } else {
      const batches = await Promise.all(
        statuses.map((status) =>
          ctx.db
            .query("broadcasts")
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
    const withTemplate = await Promise.all(
      rows.map(async (broadcast) => {
        const template = await ctx.db.get(broadcast.templateId);
        return {
          ...broadcast,
          templateName: template?.name,
        };
      })
    );

    return withTemplate
      .filter((row) => {
        if (!normalizedSearch) return true;
        return (
          row.name.toLowerCase().includes(normalizedSearch) ||
          (row.templateName ?? "").toLowerCase().includes(normalizedSearch)
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const createBroadcast = mutation({
  args: {
    orgId: v.id("org_profiles"),
    name: v.string(),
    templateId: v.id("templates"),
    createdByBetterAuthUserId: v.string(),
    audienceFilterJson: v.string(),
    scheduleType: v.union(v.literal("now"), v.literal("later"), v.literal("draft")),
    scheduledAt: v.optional(v.number()),
  },
  returns: v.id("broadcasts"),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    const now = Date.now();

    const totalRecipients = (
      await ctx.db
        .query("contacts")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .collect()
    ).length;

    const status =
      args.scheduleType === "draft"
        ? "draft"
        : args.scheduleType === "later"
          ? "scheduled"
          : "running";

    const broadcastId = await ctx.db.insert("broadcasts", {
      orgId: args.orgId,
      name: args.name,
      templateId: args.templateId,
      audienceFilterJson: args.audienceFilterJson,
      status,
      scheduledAt: args.scheduleType === "later" ? args.scheduledAt : undefined,
      startedAt: args.scheduleType === "now" ? now : undefined,
      completedAt: undefined,
      totalRecipients,
      sentCount: 0,
      deliveredCount: 0,
      readCount: 0,
      failedCount: 0,
      createdByBetterAuthUserId: args.createdByBetterAuthUserId,
      createdAt: now,
      updatedAt: now,
    });

    return broadcastId;
  },
});

export const updateBroadcastStatus = mutation({
  args: {
    broadcastId: v.id("broadcasts"),
    status: broadcastStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.broadcastId, {
      status: args.status,
      startedAt: args.status === "running" ? now : undefined,
      completedAt: args.status === "completed" ? now : undefined,
      updatedAt: now,
    });
    return null;
  },
});

export const deleteBroadcast = mutation({
  args: { broadcastId: v.id("broadcasts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const recipients = await ctx.db
      .query("broadcast_recipients")
      .withIndex("by_broadcast", (q) => q.eq("broadcastId", args.broadcastId))
      .collect();

    await Promise.all(recipients.map((row) => ctx.db.delete(row._id)));
    await ctx.db.delete(args.broadcastId);
    return null;
  },
});