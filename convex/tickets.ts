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
// Ingest-side helpers — used wherever a ticket is created from an untrusted
// payload (agent escalation, flow submission, agent_request, manual UI input).
// Goal: a ticket must always land in the DB; never let one stray field throw.
// ─────────────────────────────────────────────────────────────────────────────

const ALLOWED_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
const ALLOWED_SOURCES = [
  "agent_escalation",
  "agent_request",
  "flow_completion",
  "manual",
] as const;

type SafePriority = (typeof ALLOWED_PRIORITIES)[number];
type SafeSource = (typeof ALLOWED_SOURCES)[number];

const MAX_SUBJECT = 200;
const MAX_NOTES = 4000;
const MAX_TAG = 64;
const MAX_TAGS = 20;

/** Trim, coerce to string, and clip; returns `undefined` for empty/nullish. */
export function safeString(value: unknown, max: number): string | undefined {
  if (value == null) return undefined;
  let s: string;
  try {
    s = typeof value === "string" ? value : String(value);
  } catch {
    return undefined;
  }
  s = s.replace(/\s+/g, " ").trim();
  if (!s) return undefined;
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

export function safePriority(value: unknown): SafePriority {
  if (typeof value === "string" && (ALLOWED_PRIORITIES as readonly string[]).includes(value)) {
    return value as SafePriority;
  }
  return "normal";
}

export function safeSource(value: unknown): SafeSource {
  if (typeof value === "string" && (ALLOWED_SOURCES as readonly string[]).includes(value)) {
    return value as SafeSource;
  }
  return "manual";
}

export function safeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const t of value) {
    const s = safeString(t, MAX_TAG);
    if (s) out.push(s);
    if (out.length >= MAX_TAGS) break;
  }
  return out;
}

/**
 * Parse a Flow's response_json into a list of {key, value} rows that are safe
 * to render. Never throws — always returns an array (possibly empty) plus the
 * parsed object for downstream consumers.
 *
 * - Strips Meta-internal keys (flow_token, version, screen, _*).
 * - Stringifies non-primitive values via JSON.stringify so an unexpected
 *   nested object never crashes the UI.
 * - Caps the number and length of fields surfaced.
 */
export function safeParseFlowResponse(rawJson: string | undefined | null): {
  fields: { key: string; value: string }[];
  raw: Record<string, unknown> | null;
} {
  if (!rawJson || typeof rawJson !== "string") return { fields: [], raw: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { fields: [], raw: null };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { fields: [], raw: null };
  }
  const obj = parsed as Record<string, unknown>;
  const HIDDEN = new Set(["flow_token", "version", "screen"]);
  const fields: { key: string; value: string }[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (HIDDEN.has(k) || k.startsWith("_")) continue;
    if (v == null || v === "") continue;
    let asStr: string;
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      asStr = String(v);
    } else {
      try {
        asStr = JSON.stringify(v);
      } catch {
        continue;
      }
    }
    fields.push({
      key: safeString(k, 64) ?? "(champ)",
      value: safeString(asStr, 500) ?? "",
    });
    if (fields.length >= 40) break;
  }
  return { fields, raw: obj };
}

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

// ─────────────────────────────────────────────────────────────────────────────
// getTicketDetails
// Full context for the user-actions drawer: ticket + contact + recent messages
// from the same conversation + parsed flow submission (if any).
//
// All untrusted JSON (flow responseJson, shared contacts, etc.) is parsed via
// safe helpers so a malformed row never crashes the dashboard.
// ─────────────────────────────────────────────────────────────────────────────
export const getTicketDetails = query({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) return null;
    await requireOrgAccess(ctx, ticket.orgId);

    const [contact, conversation, recentMessagesDesc, flowSubmission] = await Promise.all([
      ctx.db.get(ticket.contactId),
      ctx.db.get(ticket.conversationId),
      ctx.db
        .query("messages")
        .withIndex("by_conversation", (q) => q.eq("conversationId", ticket.conversationId))
        .order("desc")
        .take(20),
      ticket.flowSubmissionId ? ctx.db.get(ticket.flowSubmissionId) : Promise.resolve(null),
    ]);

    const recentMessages = recentMessagesDesc.slice().reverse().map((m) => ({
      _id: m._id,
      direction: m.direction,
      type: m.type,
      text: m.text ?? null,
      mediaCaption: m.mediaCaption ?? null,
      mediaFilename: m.mediaFilename ?? null,
      mediaMimeType: m.mediaMimeType ?? null,
      callbackTitle: m.callbackTitle ?? null,
      flowResponseJson: m.flowResponseJson ?? null,
      sentByAgent: m.sentByAgent ?? false,
      waTimestamp: m.waTimestamp ?? m._creationTime,
    }));

    const flow = flowSubmission
      ? safeParseFlowResponse(flowSubmission.responseJson)
      : { fields: [], raw: null };

    return {
      ticket: {
        _id: ticket._id,
        subject: ticket.subject,
        status: ticket.status,
        priority: ticket.priority,
        source: ticket.source,
        tags: ticket.tags,
        notes: ticket.notes ?? null,
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
        resolvedAt: ticket.resolvedAt ?? null,
      },
      contact: contact
        ? {
            _id: contact._id,
            name: contact.name ?? null,
            waId: contact.waId,
            displayPhone: contact.displayPhone ?? null,
          }
        : null,
      conversation: conversation
        ? {
            _id: conversation._id,
            status: conversation.status,
            aiPaused: conversation.aiPaused ?? false,
          }
        : null,
      recentMessages,
      flowSubmission: flowSubmission
        ? {
            _id: flowSubmission._id,
            fields: flow.fields,
            createdAt: flowSubmission.createdAt,
          }
        : null,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// createManualTicket
// Robust ingest entry point for manual / API-driven ticket creation. Every
// field is coerced + clamped via the safe* helpers — unknown enum values fall
// back to "normal" / "manual", unknown extra fields are dropped silently, and
// a missing subject still produces a usable ticket. The only hard requirement
// is a valid conversationId (which fixes the org + contact).
// ─────────────────────────────────────────────────────────────────────────────
export const createManualTicket = mutation({
  args: {
    conversationId: v.id("conversations"),
    subject: v.optional(v.string()),
    notes: v.optional(v.string()),
    priority: v.optional(v.string()),
    source: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const conv = await ctx.db.get(args.conversationId);
    if (!conv) throw new Error("Conversation introuvable");
    await requireRole(ctx, conv.orgId, ["owner", "manager", "agent"]);

    const now = Date.now();
    const subject = safeString(args.subject, MAX_SUBJECT) ?? "Demande sans sujet";
    const notes = safeString(args.notes, MAX_NOTES);
    const priority = safePriority(args.priority);
    const source = safeSource(args.source);
    const tags = safeTags(args.tags);

    const ticketId = await ctx.db.insert("tickets", {
      orgId: conv.orgId,
      conversationId: args.conversationId,
      contactId: conv.contactId,
      subject,
      status: "open",
      priority,
      source,
      tags,
      notes,
      createdAt: now,
      updatedAt: now,
    });
    return ticketId;
  },
});
