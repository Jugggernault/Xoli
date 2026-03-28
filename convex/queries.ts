import { query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ─────────────────────────────────────────────────────────────────────────────
// getMyOrgProfile
// Returns the org_profile for the currently authenticated user.
// Priority:
//   1. Individual org_profile tied to this betterAuthUserId (account owner)
//   2. Org joined as an active team member (invited collaborator)
// Client dashboard pages call this once to get the orgId, then use it
// for all subsequent data queries.
// ─────────────────────────────────────────────────────────────────────────────
export const getMyOrgProfile = query({
  args: {},
  handler: async (ctx) => {
    let authUser;
    try {
      authUser = await authComponent.getAuthUser(ctx);
    } catch {
      return null;
    }
    if (!authUser) return null;

    // Priority 1: Individual/owner account — has a direct betterAuthUserId link
    const ownProfile = await ctx.db
      .query("org_profiles")
      .withIndex("by_better_auth_user_id", (q) =>
        q.eq("betterAuthUserId", authUser._id)
      )
      .first();

    if (ownProfile) return ownProfile;

    // Priority 2: This user was invited as a team member — find their active
    // membership and return the corresponding org_profile.
    const email = ((authUser as any).email as string | undefined)?.toLowerCase();
    if (!email) return null;

    const activeMembership = await ctx.db
      .query("team_members")
      .withIndex("by_email", (q) => q.eq("email", email))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (!activeMembership) return null;

    return ctx.db.get(activeMembership.orgId);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getAnalyticsStats
// Aggregated counts for the analytics dashboard.
// ─────────────────────────────────────────────────────────────────────────────
export const getAnalyticsStats = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    const [
      openConversations,
      botConversations,
      humanConversations,
      resolvedConversations,
      totalContacts,
      openTickets,
      resolvedTickets,
    ] = await Promise.all([
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "open")
        )
        .collect(),
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "bot")
        )
        .collect(),
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "human")
        )
        .collect(),
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "resolved")
        )
        .collect(),
      ctx.db
        .query("contacts")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "open")
        )
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "resolved")
        )
        .collect(),
    ]);

    const totalConversations =
      openConversations.length +
      botConversations.length +
      humanConversations.length +
      resolvedConversations.length;

    const escalationRate =
      totalConversations > 0
        ? Math.round((humanConversations.length / totalConversations) * 100)
        : 0;

    return {
      totalContacts: totalContacts.length,
      totalConversations,
      openConversations: openConversations.length,
      botConversations: botConversations.length,
      escalatedConversations: humanConversations.length,
      resolvedConversations: resolvedConversations.length,
      openTickets: openTickets.length,
      resolvedTickets: resolvedTickets.length,
      escalationRate,
    };
  },
});

export const getDashboardSummary = query({
  args: { orgId: v.id("org_profiles") },
  returns: v.object({
    totalMessages: v.number(),
    activeFlows: v.number(),
    openTickets: v.number(),
    avgResponseSeconds: v.number(),
  }),
  handler: async (ctx, args) => {
    const [messages, openTickets, orgFlows] = await Promise.all([
      ctx.db
        .query("messages")
        .withIndex("by_org_status", (q) => q.eq("orgId", args.orgId))
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) => q.eq("orgId", args.orgId).eq("status", "open"))
        .collect(),
      ctx.db
        .query("org_flow_configs")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .collect(),
    ]);

    const totalMessages = messages.length;

    const inbound = messages.filter((m) => m.direction === "inbound").sort((a, b) => a.waTimestamp - b.waTimestamp);
    const outbound = messages.filter((m) => m.direction === "outbound").sort((a, b) => a.waTimestamp - b.waTimestamp);

    const maxPairs = Math.min(20, Math.min(inbound.length, outbound.length));
    let totalResponseMs = 0;
    let pairCount = 0;

    for (let i = 0; i < maxPairs; i++) {
      const delta = outbound[i].waTimestamp - inbound[i].waTimestamp;
      if (delta > 0) {
        totalResponseMs += delta;
        pairCount += 1;
      }
    }

    return {
      totalMessages,
      activeFlows: orgFlows.filter((f) => f.enabled).length,
      openTickets: openTickets.length,
      avgResponseSeconds: pairCount > 0 ? Math.round(totalResponseMs / pairCount / 100) / 10 : 0,
    };
  },
});

export const getRecentActivity = query({
  args: {
    orgId: v.id("org_profiles"),
    limit: v.optional(v.number()),
  },
  returns: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      subtitle: v.string(),
      timestamp: v.number(),
      kind: v.union(
        v.literal("message"),
        v.literal("ticket"),
        v.literal("document"),
        v.literal("broadcast")
      ),
    })
  ),
  handler: async (ctx, args) => {
    const maxItems = args.limit ?? 8;
    const [messages, tickets, docs, broadcasts] = await Promise.all([
      ctx.db
        .query("messages")
        .withIndex("by_org_status", (q) => q.eq("orgId", args.orgId))
        .order("desc")
        .take(maxItems),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) => q.eq("orgId", args.orgId).eq("status", "open"))
        .order("desc")
        .take(maxItems),
      ctx.db
        .query("kb_documents")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .order("desc")
        .take(maxItems),
      ctx.db
        .query("broadcasts")
        .withIndex("by_org_status", (q) => q.eq("orgId", args.orgId).eq("status", "running"))
        .order("desc")
        .take(maxItems),
    ]);

    const messageItems = await Promise.all(
      messages.map(async (m) => {
        const contact = await ctx.db.get(m.contactId);
        return {
          id: m._id,
          title: `Message ${m.direction === "inbound" ? "recu" : "envoye"}`,
          subtitle: `${contact?.name ?? contact?.waId ?? "Contact"}: ${m.text ?? m.type}`,
          timestamp: m.waTimestamp,
          kind: "message" as const,
        };
      })
    );

    const ticketItems = await Promise.all(
      tickets.map(async (t) => {
        const contact = await ctx.db.get(t.contactId);
        return {
          id: t._id,
          title: "Ticket ouvert",
          subtitle: `${t.subject} · ${contact?.name ?? contact?.waId ?? "Contact"}`,
          timestamp: t.createdAt,
          kind: "ticket" as const,
        };
      })
    );

    const docItems = docs.map((d) => ({
      id: d._id,
      title: "Document ajoute",
      subtitle: d.name,
      timestamp: d.createdAt,
      kind: "document" as const,
    }));

    const broadcastItems = broadcasts.map((b) => ({
      id: b._id,
      title: "Diffusion active",
      subtitle: b.name,
      timestamp: b.updatedAt,
      kind: "broadcast" as const,
    }));

    return [...messageItems, ...ticketItems, ...docItems, ...broadcastItems]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, maxItems);
  },
});
