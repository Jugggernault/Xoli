import {
  query,
  mutation,
  action,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { requireRole, requireOrgAccess } from "./rbac";
import { authComponent } from "./auth";

// ─────────────────────────────────────────────────────────────────────────────
// getTickets
// List tickets for an org, optionally filtered by status.
// Returns ticket + contact name/phone for display.
// ─────────────────────────────────────────────────────────────────────────────
export const getTickets = query({
  args: {
    orgId: v.id("org_profiles"),
    status: v.optional(
      v.union(
        v.literal("open"),
        v.literal("pending"),
        v.literal("resolved"),
        v.literal("closed")
      )
    ),
  },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const rows = await ctx.db
      .query("tickets")
      .withIndex("by_org_status", (q) => {
        const base = q.eq("orgId", args.orgId);
        return args.status ? base.eq("status", args.status) : base;
      })
      .order("desc")
      .take(100);

    // Join contact name + phone for display
    const enriched = await Promise.all(
      rows.map(async (ticket) => {
        const contact = await ctx.db.get(ticket.contactId);
        return {
          ...ticket,
          contactName: contact?.name ?? contact?.waId ?? "Inconnu",
          contactPhone: contact?.displayPhone ?? contact?.waId ?? "",
        };
      })
    );

    return enriched;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getTicketStats
// Counts per status for the tickets dashboard.
// ─────────────────────────────────────────────────────────────────────────────
export const getTicketStats = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const [open, pending, resolved, closed] = await Promise.all([
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "open")
        )
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "pending")
        )
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "resolved")
        )
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "closed")
        )
        .collect(),
    ]);

    return {
      open: open.length,
      pending: pending.length,
      resolved: resolved.length,
      closed: closed.length,
      total: open.length + pending.length + resolved.length + closed.length,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// resolveTicket
// Mark a ticket as resolved (human handled it without sending a message).
// ─────────────────────────────────────────────────────────────────────────────
export const resolveTicket = mutation({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) throw new Error("Ticket introuvable");
    await requireRole(ctx, ticket.orgId, ["owner", "manager", "agent"]);
    await ctx.db.patch(args.ticketId, {
      status: "resolved",
      resolvedAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// closeTicket
// Dismiss / cancel a ticket (e.g. user-action dismiss button).
// ─────────────────────────────────────────────────────────────────────────────
export const closeTicket = mutation({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) throw new Error("Ticket introuvable");
    await requireRole(ctx, ticket.orgId, ["owner", "manager", "agent"]);
    await ctx.db.patch(args.ticketId, {
      status: "closed",
      resolvedAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Auth helpers — used by actions that cannot call requireRole directly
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

// ─────────────────────────────────────────────────────────────────────────────
// sendHumanReply
// Send a reply from a human agent to the customer, then resolve the ticket.
// Optionally re-enables the AI agent on the conversation.
// Flow: fetch context → POST microservice → record DB → resolve/update ticket
// ─────────────────────────────────────────────────────────────────────────────
export const sendHumanReply = action({
  args: {
    ticketId: v.id("tickets"),
    replyText: v.string(),
    /** If true, re-enables the AI agent once the human reply is sent. */
    resumeAgent: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // ── 0. Auth check ────────────────────────────────────────────────────────
    const authUser = await ctx.runQuery(internal.tickets._getAuthUser, {});
    if (!authUser) throw new Error("Non authentifié");

    // ── 1. Load ticket + conversation + org + waConfig ──────────────────────
    const ticket = await ctx.runQuery(internal.tickets.getTicketForAction, {
      ticketId: args.ticketId,
    });
    if (!ticket) throw new Error("Ticket not found");

    const hasAccess = await ctx.runQuery(internal.tickets._verifyOrgAccess, {
      orgId: ticket.orgId,
      userId: authUser._id,
      email: authUser.email,
    });
    if (!hasAccess) throw new Error("Accès refusé");

    const microserviceUrl = process.env.WABA_MICROSERVICE_URL;
    const internalSecret = process.env.WABA_INTERNAL_SECRET;
    if (!microserviceUrl || !internalSecret) {
      throw new Error("Microservice env vars not configured");
    }

    // ── 2. POST to microservice ─────────────────────────────────────────────
    const payload = {
      phone_id: ticket.waPhoneId,
      access_token: ticket.waAccessToken,
      message: {
        type: "text",
        to: ticket.contactWaId,
        body: args.replyText,
      },
    };

    const res = await fetch(`${microserviceUrl}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Secret": internalSecret,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "(no body)");
      throw new Error(`Microservice send failed: ${res.status} — ${body}`);
    }

    const { message_id } = (await res.json()) as { message_id: string };

    // ── 3. Record the outbound message + resolve ticket ─────────────────────
    await ctx.runMutation(internal.tickets.recordHumanReplyAndResolve, {
      ticketId: args.ticketId,
      conversationId: ticket.conversationId,
      orgId: ticket.orgId,
      contactId: ticket.contactId,
      waMessageId: message_id,
      replyText: args.replyText,
      resumeAgent: args.resumeAgent ?? false,
    });

    return { messageId: message_id };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getTicketForAction — internal query used by sendHumanReply action
// ─────────────────────────────────────────────────────────────────────────────
export const getTicketForAction = internalQuery({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) return null;

    const [conversation, contact, waConfig] = await Promise.all([
      ctx.db.get(ticket.conversationId),
      ctx.db.get(ticket.contactId),
      ctx.db
        .query("whatsapp_configs")
        .withIndex("by_org", (q) => q.eq("orgId", ticket.orgId))
        .first(),
    ]);

    if (!conversation || !contact || !waConfig) return null;

    return {
      orgId: ticket.orgId,
      conversationId: ticket.conversationId,
      contactId: ticket.contactId,
      contactWaId: contact.waId,
      waPhoneId: waConfig.phoneId,
      waAccessToken: waConfig.accessToken,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// recordHumanReplyAndResolve — internal mutation used by sendHumanReply action
// Inserts outbound message, resolves ticket, optionally resumes agent.
// ─────────────────────────────────────────────────────────────────────────────
export const recordHumanReplyAndResolve = internalMutation({
  args: {
    ticketId: v.id("tickets"),
    conversationId: v.id("conversations"),
    orgId: v.id("org_profiles"),
    contactId: v.id("contacts"),
    waMessageId: v.string(),
    replyText: v.string(),
    resumeAgent: v.boolean(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Insert outbound message
    await ctx.db.insert("messages", {
      orgId: args.orgId,
      conversationId: args.conversationId,
      contactId: args.contactId,
      waMessageId: args.waMessageId,
      direction: "outbound",
      type: "text",
      text: args.replyText,
      sentByAgent: false,
      status: "sent",
      waTimestamp: now,
      sentAt: now,
      createdAt: now,
    });

    // Resolve ticket
    await ctx.db.patch(args.ticketId, {
      status: "resolved",
      resolvedAt: now,
      updatedAt: now,
    });

    // Update conversation preview
    const convPatch: Record<string, unknown> = {
      lastMessageAt: now,
      lastMessagePreview: args.replyText.slice(0, 80),
      updatedAt: now,
    };

    if (args.resumeAgent) {
      convPatch.aiPaused = false;
      convPatch.status = "bot";
    } else {
      convPatch.status = "pending";
    }

    await ctx.db.patch(args.conversationId, convPatch);
  },
});
