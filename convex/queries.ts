import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { requireOrgAccess } from "./rbac";

// ─────────────────────────────────────────────────────────────────────────────
// getMyOrgProfile
// Returns the org_profile for the currently authenticated user.
// Priority:
//   1. Explicit preference stored in user_active_org (team switcher selection)
//   2. Individual org_profile tied to this betterAuthUserId (account owner)
//   3. Org joined as an active team member (invited collaborator)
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

    const email = ((authUser as any).email as string | undefined)?.toLowerCase();

    // Priority 1: Explicit team switcher preference
    const preference = await ctx.db
      .query("user_active_org")
      .withIndex("by_user", (q) => q.eq("betterAuthUserId", authUser._id))
      .first();

    if (preference) {
      // Validate the user still has access to that org
      const preferred = await ctx.db.get(preference.orgId);
      if (preferred) {
        // Quick access check: either they own it or are an active member
        const isOwner = preferred.betterAuthUserId === authUser._id;
        if (isOwner) return preferred;
        if (email) {
          const membership = await ctx.db
            .query("team_members")
            .withIndex("by_org_email", (q) =>
              q.eq("orgId", preferred._id).eq("email", email)
            )
            .filter((q) => q.eq(q.field("status"), "active"))
            .first();
          if (membership) return preferred;
        }
        // Preference is stale — fall through to default resolution
      }
    }

    // Priority 2: Individual/owner account — has a direct betterAuthUserId link
    const ownProfile = await ctx.db
      .query("org_profiles")
      .withIndex("by_better_auth_user_id", (q) =>
        q.eq("betterAuthUserId", authUser._id)
      )
      .first();

    if (ownProfile) return ownProfile;

    // Priority 3: This user was invited as a team member — find their active
    // membership and return the corresponding org_profile.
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
// getMyAllOrgs
// Returns every org the current user has access to:
//   - Their own org_profile (if they have one)
//   - Every org where they are an active team member
// Used by the sidebar team switcher to populate the dropdown.
// ─────────────────────────────────────────────────────────────────────────────
export const getMyAllOrgs = query({
  args: {},
  handler: async (ctx) => {
    let authUser;
    try {
      authUser = await authComponent.getAuthUser(ctx);
    } catch {
      return [];
    }
    if (!authUser) return [];

    const email = ((authUser as any).email as string | undefined)?.toLowerCase();
    const results: { _id: string; name: string; accountType: string; role: string }[] = [];
    const seen = new Set<string>();

    // Own org_profile
    const ownProfile = await ctx.db
      .query("org_profiles")
      .withIndex("by_better_auth_user_id", (q) =>
        q.eq("betterAuthUserId", authUser._id)
      )
      .first();

    if (ownProfile && !seen.has(ownProfile._id)) {
      seen.add(ownProfile._id);
      results.push({ _id: ownProfile._id, name: ownProfile.name, accountType: ownProfile.accountType, role: "owner" });
    }

    // Active team memberships
    if (email) {
      const memberships = await ctx.db
        .query("team_members")
        .withIndex("by_email", (q) => q.eq("email", email))
        .filter((q) => q.eq(q.field("status"), "active"))
        .collect();

      for (const m of memberships) {
        if (seen.has(m.orgId)) continue;
        seen.add(m.orgId);
        const orgProfile = await ctx.db.get(m.orgId);
        if (orgProfile) {
          results.push({ _id: orgProfile._id, name: orgProfile.name, accountType: orgProfile.accountType, role: m.role });
        }
      }
    }

    return results;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// setActiveOrg
// Persists the user's active org selection. Called by the sidebar switcher.
// ─────────────────────────────────────────────────────────────────────────────
export const setActiveOrg = mutation({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    let authUser;
    try {
      authUser = await authComponent.getAuthUser(ctx);
    } catch {
      throw new Error("Non authentifié");
    }
    if (!authUser) throw new Error("Non authentifié");

    const email = ((authUser as any).email as string | undefined)?.toLowerCase();

    // Verify access
    const org = await ctx.db.get(args.orgId);
    if (!org) throw new Error("Organisation introuvable");

    const isOwner = org.betterAuthUserId === authUser._id;
    if (!isOwner) {
      if (!email) throw new Error("Accès refusé");
      const membership = await ctx.db
        .query("team_members")
        .withIndex("by_org_email", (q) =>
          q.eq("orgId", args.orgId).eq("email", email)
        )
        .filter((q) => q.eq(q.field("status"), "active"))
        .first();
      if (!membership) throw new Error("Accès refusé");
    }

    const existing = await ctx.db
      .query("user_active_org")
      .withIndex("by_user", (q) => q.eq("betterAuthUserId", authUser._id))
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { orgId: args.orgId, updatedAt: now });
    } else {
      await ctx.db.insert("user_active_org", {
        betterAuthUserId: authUser._id,
        orgId: args.orgId,
        updatedAt: now,
      });
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getAnalyticsStats
// Aggregated counts for the analytics dashboard.
// ─────────────────────────────────────────────────────────────────────────────
export const getAnalyticsStats = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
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
    await requireOrgAccess(ctx, args.orgId);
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
    await requireOrgAccess(ctx, args.orgId);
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

// ─────────────────────────────────────────────────────────────────────────────
// getAnalyticsChartData
// Time-series data for the analytics dashboard charts.
// Returns daily aggregates for the last N days (default 30).
// ─────────────────────────────────────────────────────────────────────────────
export const getAnalyticsChartData = query({
  args: {
    orgId: v.id("org_profiles"),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const numDays = args.days ?? 30;
    const now = Date.now();
    const startMs = now - numDays * 86_400_000;

    // Fetch all messages in the period
    const allMessages = await ctx.db
      .query("messages")
      .withIndex("by_org_status", (q) => q.eq("orgId", args.orgId))
      .collect();

    const recentMessages = allMessages.filter((m) => m.createdAt >= startMs);

    // Fetch all conversations for status breakdown
    const conversationStatuses = ["bot", "open", "human", "pending", "resolved"] as const;
    const allConversations = (
      await Promise.all(
        conversationStatuses.map((s) =>
          ctx.db
            .query("conversations")
            .withIndex("by_org_status", (q) =>
              q.eq("orgId", args.orgId).eq("status", s)
            )
            .collect()
        )
      )
    ).flat();

    // Fetch tickets
    const allTickets = (
      await Promise.all(
        (["open", "pending", "resolved", "closed"] as const).map((s) =>
          ctx.db
            .query("tickets")
            .withIndex("by_org_status", (q) =>
              q.eq("orgId", args.orgId).eq("status", s)
            )
            .collect()
        )
      )
    ).flat();
    const recentTickets = allTickets.filter((t) => t.createdAt >= startMs);

    // Fetch contacts
    const allContacts = await ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    // Build daily buckets
    const dailyMessages: {
      date: string;
      inbound: number;
      outbound: number;
      botHandled: number;
      humanHandled: number;
    }[] = [];

    for (let i = 0; i < numDays; i++) {
      const dayStart = startMs + i * 86_400_000;
      const dayEnd = dayStart + 86_400_000;
      const dayStr = new Date(dayStart).toISOString().slice(0, 10);

      const dayMsgs = recentMessages.filter(
        (m) => m.createdAt >= dayStart && m.createdAt < dayEnd
      );
      const inbound = dayMsgs.filter((m) => m.direction === "inbound").length;
      const outbound = dayMsgs.filter((m) => m.direction === "outbound").length;
      const botHandled = dayMsgs.filter(
        (m) => m.direction === "outbound" && m.sentByAgent
      ).length;
      const humanHandled = dayMsgs.filter(
        (m) =>
          m.direction === "outbound" &&
          !m.sentByAgent &&
          m.sentByBetterAuthUserId
      ).length;

      dailyMessages.push({ date: dayStr, inbound, outbound, botHandled, humanHandled });
    }

    // Conversation status distribution
    const conversationBreakdown = {
      bot: allConversations.filter((c) => c.status === "bot").length,
      open: allConversations.filter((c) => c.status === "open").length,
      human: allConversations.filter((c) => c.status === "human").length,
      resolved: allConversations.filter((c) => c.status === "resolved").length,
    };

    // Ticket volume over time
    const dailyTickets: { date: string; opened: number; resolved: number }[] = [];
    for (let i = 0; i < numDays; i++) {
      const dayStart = startMs + i * 86_400_000;
      const dayEnd = dayStart + 86_400_000;
      const dayStr = new Date(dayStart).toISOString().slice(0, 10);

      const opened = recentTickets.filter(
        (t) => t.createdAt >= dayStart && t.createdAt < dayEnd
      ).length;
      const resolved = recentTickets.filter(
        (t) => t.resolvedAt && t.resolvedAt >= dayStart && t.resolvedAt < dayEnd
      ).length;

      dailyTickets.push({ date: dayStr, opened, resolved });
    }

    // Contact growth — cumulative new contacts per day
    const dailyContacts: { date: string; newContacts: number; cumulative: number }[] = [];
    const contactsBefore = allContacts.filter((c) => c.createdAt < startMs).length;
    let cumulative = contactsBefore;
    for (let i = 0; i < numDays; i++) {
      const dayStart = startMs + i * 86_400_000;
      const dayEnd = dayStart + 86_400_000;
      const dayStr = new Date(dayStart).toISOString().slice(0, 10);

      const newContacts = allContacts.filter(
        (c) => c.createdAt >= dayStart && c.createdAt < dayEnd
      ).length;
      cumulative += newContacts;
      dailyContacts.push({ date: dayStr, newContacts, cumulative });
    }

    // Response time by day (avg per day for last period)
    const dailyResponseTime: { date: string; avgSeconds: number }[] = [];
    for (let i = 0; i < numDays; i++) {
      const dayStart = startMs + i * 86_400_000;
      const dayEnd = dayStart + 86_400_000;
      const dayStr = new Date(dayStart).toISOString().slice(0, 10);

      const dayInbound = recentMessages.filter(
        (m) =>
          m.direction === "inbound" &&
          m.createdAt >= dayStart &&
          m.createdAt < dayEnd
      );
      const dayOutbound = recentMessages.filter(
        (m) =>
          m.direction === "outbound" &&
          m.createdAt >= dayStart &&
          m.createdAt < dayEnd
      );

      let totalMs = 0;
      let count = 0;
      // Match inbound→outbound per conversation (simple heuristic)
      for (const inMsg of dayInbound) {
        const reply = dayOutbound.find(
          (o) =>
            o.conversationId === inMsg.conversationId &&
            o.createdAt > inMsg.createdAt
        );
        if (reply) {
          totalMs += reply.createdAt - inMsg.createdAt;
          count++;
        }
      }

      dailyResponseTime.push({
        date: dayStr,
        avgSeconds: count > 0 ? Math.round(totalMs / count / 100) / 10 : 0,
      });
    }

    return {
      dailyMessages,
      conversationBreakdown,
      dailyTickets,
      dailyContacts,
      dailyResponseTime,
      totalMessages: allMessages.length,
    };
  },
});
