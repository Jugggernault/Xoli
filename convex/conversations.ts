import { query, internalQuery, action } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { requireOrgAccess } from "./rbac";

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
    await requireOrgAccess(ctx, args.orgId);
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
    const conv = await ctx.db.get(args.conversationId);
    if (!conv) return [];
    await requireOrgAccess(ctx, conv.orgId);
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
    await requireOrgAccess(ctx, args.orgId);
    return ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .take(args.limit ?? 100);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getConversationsPaginated
// Paginated list of all conversations for an org, sorted latest→oldest.
// Uses the by_org_last_message index for efficient DESC ordering.
// ─────────────────────────────────────────────────────────────────────────────
export const getConversationsPaginated = query({
  args: {
    orgId: v.id("org_profiles"),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const result = await ctx.db
      .query("conversations")
      .withIndex("by_org_last_message", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .paginate(args.paginationOpts);

    const enrichedPage = await Promise.all(
      result.page.map(async (conv) => {
        const contact = await ctx.db.get(conv.contactId);
        return {
          ...conv,
          contactName: contact?.name ?? contact?.waId ?? "Inconnu",
          contactPhone: contact?.displayPhone ?? contact?.waId ?? "",
          contactWaId: contact?.waId ?? "",
        };
      })
    );

    return { ...result, page: enrichedPage };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getConversationForSend (internal)
// Loads conversation + contact + whatsapp config for the sendHumanMessage action.
// ─────────────────────────────────────────────────────────────────────────────
export const getConversationForSend = internalQuery({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const conv = await ctx.db.get(args.conversationId);
    if (!conv) return null;
    const [contact, waConfig] = await Promise.all([
      ctx.db.get(conv.contactId),
      ctx.db
        .query("whatsapp_configs")
        .withIndex("by_org", (q) => q.eq("orgId", conv.orgId))
        .first(),
    ]);
    return { conv, contact, waConfig };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// sendHumanMessage
// Sends a text message from the dashboard (human agent) via the WABA microservice.
// Records the outbound message in the DB, updates the conversation preview.
// ─────────────────────────────────────────────────────────────────────────────
export const sendHumanMessage = action({
  args: {
    conversationId: v.id("conversations"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    // ── Auth check: verify caller is authenticated ──────────────────────
    const authUser = await ctx.runQuery(internal.conversations._getAuthUser, {});
    if (!authUser) {
      throw new Error("Non authentifié");
    }

    const data = await ctx.runQuery(
      internal.conversations.getConversationForSend,
      { conversationId: args.conversationId }
    );
    if (!data || !data.contact || !data.waConfig) {
      throw new Error("Conversation, contact ou configuration WhatsApp introuvable");
    }
    const { conv, contact, waConfig } = data;

    // ── Verify caller has access to this org ────────────────────────────
    const hasAccess = await ctx.runQuery(
      internal.conversations._verifyOrgAccess,
      { orgId: conv.orgId, userId: authUser._id, email: authUser.email }
    );
    if (!hasAccess) {
      throw new Error("Accès refusé");
    }

    const microserviceUrl = process.env.WABA_MICROSERVICE_URL;
    if (!microserviceUrl) throw new Error("WABA_MICROSERVICE_URL not set");
    const internalSecret = process.env.INTERNAL_SECRET;
    if (!internalSecret) throw new Error("INTERNAL_SECRET not set");

    const envelope = {
      phone_id: waConfig.phoneId,
      access_token: waConfig.accessToken,
      message: {
        type: "text",
        to: contact.waId,
        text: args.text,
      },
    };

    const res = await fetch(`${microserviceUrl}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Secret": internalSecret,
      },
      body: JSON.stringify(envelope),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Microservice error ${res.status}: ${body}`);
    }

    const json = await res.json() as { message_id?: string };
    const waMessageId = json.message_id ?? `human-${Date.now()}`;

    await ctx.runMutation(internal.agent.recordOutboundMessage, {
      orgId: conv.orgId,
      conversationId: conv._id,
      contactId: conv.contactId,
      waMessageId,
      type: "text",
      text: args.text,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _getAuthUser (internal) — returns minimal auth info for action callers
// ─────────────────────────────────────────────────────────────────────────────
export const _getAuthUser = internalQuery({
  args: {},
  handler: async (ctx) => {
    try {
      const authUser = await authComponent.getAuthUser(ctx);
      if (!authUser) return null;
      const email = ((authUser as any).email as string | undefined)?.toLowerCase();
      return { _id: authUser._id, email: email ?? "" };
    } catch {
      return null;
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _verifyOrgAccess (internal) — checks if a user is owner or active member
// ─────────────────────────────────────────────────────────────────────────────
export const _verifyOrgAccess = internalQuery({
  args: {
    orgId: v.id("org_profiles"),
    userId: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.orgId);
    if (!org) return false;
    if (org.betterAuthUserId === args.userId) return true;
    if (!args.email) return false;
    const member = await ctx.db
      .query("team_members")
      .withIndex("by_org_email", (q) =>
        q.eq("orgId", args.orgId).eq("email", args.email)
      )
      .first();
    return !!member && member.status === "active";
  },
});
