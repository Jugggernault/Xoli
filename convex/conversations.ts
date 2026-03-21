import { query } from "./_generated/server";
import { v } from "convex/values";

// ─────────────────────────────────────────────────────────────────────────────
// getConversations
// List conversations for an org, enriched with contact name + last message.
// Ordered by most recent activity.
// ─────────────────────────────────────────────────────────────────────────────
export const getConversations = query({
  args: {
    orgId: v.id("org_profiles"),
    status: v.optional(
      v.union(
        v.literal("open"),
        v.literal("pending"),
        v.literal("resolved"),
        v.literal("bot"),
        v.literal("human")
      )
    ),
  },
  handler: async (ctx, args) => {
    let rows;
    if (args.status) {
      rows = await ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", args.status!)
        )
        .order("desc")
        .take(50);
    } else {
      // Collect across all statuses (index requires status filter — fetch then sort)
      const statuses = ["bot", "open", "human", "pending", "resolved"] as const;
      const batches = await Promise.all(
        statuses.map((s) =>
          ctx.db
            .query("conversations")
            .withIndex("by_org_status", (q) =>
              q.eq("orgId", args.orgId).eq("status", s)
            )
            .order("desc")
            .take(20)
        )
      );
      rows = batches
        .flat()
        .sort((a, b) => b.lastMessageAt - a.lastMessageAt)
        .slice(0, 50);
    }

    const enriched = await Promise.all(
      rows.map(async (conv) => {
        const contact = await ctx.db.get(conv.contactId);
        return {
          ...conv,
          contactName: contact?.name ?? contact?.waId ?? "Inconnu",
          contactPhone: contact?.displayPhone ?? contact?.waId ?? "",
          contactWaId: contact?.waId ?? "",
        };
      })
    );

    return enriched;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getMessages
// Fetch messages for a single conversation, ordered chronologically.
// ─────────────────────────────────────────────────────────────────────────────
export const getMessages = query({
  args: {
    conversationId: v.id("conversations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .order("asc")
      .take(args.limit ?? 100);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getContacts
// List contacts for an org, ordered by most recent message.
// ─────────────────────────────────────────────────────────────────────────────
export const getContacts = query({
  args: {
    orgId: v.id("org_profiles"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .take(args.limit ?? 100);
  },
});
