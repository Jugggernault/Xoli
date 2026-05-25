import { internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { safeParseFlowResponse, safeString } from "./tickets";

// ─────────────────────────────────────────────────────────────────────────────
// processInboundMessage
// Called from the Convex httpAction webhook handler for every inbound message.
// Idempotent: deduplicates on waMessageId.
// ─────────────────────────────────────────────────────────────────────────────
export const processInboundMessage = internalMutation({
  args: {
    phoneId: v.string(),
    fromWaId: v.string(),
    contactName: v.optional(v.string()),
    waMessageId: v.string(),
    /** Unix seconds from Meta payload */
    waTimestamp: v.number(),
    messageType: v.string(),

    // Text
    text: v.optional(v.string()),

    // Media (image / video / audio / document / sticker)
    mediaWaId: v.optional(v.string()),
    mediaMimeType: v.optional(v.string()),
    mediaFilename: v.optional(v.string()),
    mediaCaption: v.optional(v.string()),
    mediaIsVoice: v.optional(v.boolean()),
    mediaSha256: v.optional(v.string()),
    mediaIsAnimated: v.optional(v.boolean()),

    // Location
    locationLatitude: v.optional(v.number()),
    locationLongitude: v.optional(v.number()),
    locationName: v.optional(v.string()),
    locationAddress: v.optional(v.string()),
    locationUrl: v.optional(v.string()),

    // Reaction
    reactionEmoji: v.optional(v.string()),
    reactionToWaMessageId: v.optional(v.string()),

    // Shared WhatsApp contacts (JSON array)
    sharedContactsJson: v.optional(v.string()),

    // Interactive / button callback
    callbackData: v.optional(v.string()),
    callbackTitle: v.optional(v.string()),

    // Reply-to & forward flags
    replyToWaMessageId: v.optional(v.string()),
    isForwarded: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    console.info(`[webhook:inbound] Processing message: phoneId=${args.phoneId}, from=${args.fromWaId}, type=${args.messageType}, waId=${args.waMessageId}`);

    // ── 1. Resolve org from phone number ID ────────────────────────────
    const config = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_phone_id", (q) => q.eq("phoneId", args.phoneId))
      .first();

    if (!config) {
      console.error(`[webhook:inbound] No whatsapp_configs found for phoneId=${args.phoneId}. Message dropped. You must create a whatsapp_configs record with this phoneId.`);
      return null;
    }

    const orgId = config.orgId;
    console.info(`[webhook:inbound] Resolved orgId=${orgId} for phoneId=${args.phoneId}`);

    // ── 2. Idempotency check ──────────────────────────────────────────────
    const existing = await ctx.db
      .query("messages")
      .withIndex("by_wa_message_id", (q) =>
        q.eq("orgId", orgId).eq("waMessageId", args.waMessageId)
      )
      .first();

    if (existing) {
      console.info(`[webhook:inbound] Duplicate message waId=${args.waMessageId} — skipping (idempotent)`);
      return {
        contactId: existing.contactId,
        conversationId: existing.conversationId,
        messageId: existing._id,
      };
    }

    // ── 3. Upsert contact ─────────────────────────────────────────────────
    let contact = await ctx.db
      .query("contacts")
      .withIndex("by_org_wa_id", (q) =>
        q.eq("orgId", orgId).eq("waId", args.fromWaId)
      )
      .first();

    if (!contact) {
      const contactId = await ctx.db.insert("contacts", {
        orgId,
        waId: args.fromWaId,
        name: args.contactName,
        tags: [],
        optedIn: true,
        optedInAt: now,
        lastMessageAt: now,
        messageCount: 1,
        isBlocked: false,
        createdAt: now,
        updatedAt: now,
      });
      contact = await ctx.db.get(contactId);
      console.info(`[webhook:inbound] Created new contact: id=${contactId}, waId=${args.fromWaId}, name=${args.contactName ?? "unknown"}`);
    } else {
      await ctx.db.patch(contact._id, {
        name: args.contactName ?? contact.name,
        lastMessageAt: now,
        messageCount: (contact.messageCount ?? 0) + 1,
        updatedAt: now,
      });
      contact = await ctx.db.get(contact._id);
      console.info(`[webhook:inbound] Updated existing contact: id=${contact?._id}, waId=${args.fromWaId}`);
    }

    if (!contact) return null;

    // ── 4. Upsert conversation ────────────────────────────────────────────
    const preview = buildPreview(args);

    let conversation = await ctx.db
      .query("conversations")
      .withIndex("by_contact", (q) => q.eq("contactId", contact!._id))
      .first();

    if (!conversation) {
      const conversationId = await ctx.db.insert("conversations", {
        orgId,
        contactId: contact._id,
        status: "bot",
        channel: "whatsapp",
        lastMessageAt: now,
        lastMessagePreview: preview,
        unreadCount: 1,
        aiPaused: false,
        createdAt: now,
        updatedAt: now,
      });
      conversation = await ctx.db.get(conversationId);
      console.info(`[webhook:inbound] Created new conversation: id=${conversationId}`);
    } else {
      // When a customer writes to a resolved or human-escalated conversation,
      // re-enable the AI bot so it picks up the new message automatically.
      const shouldReactivateBot =
        conversation.status === "resolved" || conversation.status === "human";
      await ctx.db.patch(conversation._id, {
        lastMessageAt: now,
        lastMessagePreview: preview,
        unreadCount: (conversation.unreadCount ?? 0) + 1,
        ...(shouldReactivateBot ? { status: "bot" as const, aiPaused: false } : {}),
        updatedAt: now,
      });
      conversation = await ctx.db.get(conversation._id);
      console.info(`[webhook:inbound] Updated existing conversation: id=${conversation?._id}, status=${conversation?.status}, aiPaused=${conversation?.aiPaused}${shouldReactivateBot ? " (bot reactivated)" : ""}`);
    }

    if (!conversation) return null;

    // ── 5. Insert message ─────────────────────────────────────────────────
    const messageId = await ctx.db.insert("messages", {
      orgId,
      conversationId: conversation._id,
      contactId: contact._id,
      waMessageId: args.waMessageId,
      direction: "inbound",
      type: args.messageType,
      // Text
      text: args.text,
      // Media
      mediaWaId: args.mediaWaId,
      mediaMimeType: args.mediaMimeType,
      mediaFilename: args.mediaFilename,
      mediaCaption: args.mediaCaption,
      mediaIsVoice: args.mediaIsVoice,
      mediaSha256: args.mediaSha256,
      mediaIsAnimated: args.mediaIsAnimated,
      // Location
      locationLatitude: args.locationLatitude,
      locationLongitude: args.locationLongitude,
      locationName: args.locationName,
      locationAddress: args.locationAddress,
      locationUrl: args.locationUrl,
      // Reaction
      reactionEmoji: args.reactionEmoji,
      reactionToWaMessageId: args.reactionToWaMessageId,
      // Shared contacts
      sharedContactsJson: args.sharedContactsJson,
      // Interactive
      callbackData: args.callbackData,
      callbackTitle: args.callbackTitle,
      // Reply context
      replyToWaMessageId: args.replyToWaMessageId,
      isForwarded: args.isForwarded,
      // Delivery
      status: "delivered",
      // Timestamp: Meta sends Unix seconds; we store Unix ms
      waTimestamp: args.waTimestamp * 1000,
      createdAt: now,
    });

    console.info(`[webhook:inbound] Saved message: id=${messageId}, type=${args.messageType}`);

    // ── 6. Schedule AI agent turn ─────────────────────────────────────
    const agentConfig = await ctx.db
      .query("agent_configs")
      .withIndex("by_org", (q) => q.eq("orgId", orgId))
      .first();

    if (!agentConfig) {
      console.info(`[webhook:inbound] No agent_configs for orgId=${orgId}. Using default config (agentEnabled=true, persona=professional).`);
    } else if (!agentConfig.agentEnabled) {
      console.warn(`[webhook:inbound] Agent disabled for orgId=${orgId}. Set agentEnabled=true in agent_configs.`);
    }

    // Default: agent is enabled when no config row exists
    const agentEnabled = agentConfig?.agentEnabled ?? true;

    if (conversation.aiPaused) {
      console.warn(`[webhook:inbound] ⛔ AI is paused for conversation=${conversation._id} (status=${conversation.status}). Agent NOT scheduled. Set aiPaused=false to re-enable.`);
    }

    if (agentEnabled && !conversation.aiPaused) {
      // For button/list callbacks, give the agent full context
      const userText =
        args.messageType === "callback_button" && args.callbackTitle
          ? `[Bouton sélectionné: "${args.callbackTitle}"${args.callbackData ? ` — données: ${args.callbackData}` : ""}]`
          : args.messageType === "callback_selection" && args.callbackTitle
          ? `[Option sélectionnée: "${args.callbackTitle}"${args.callbackData ? ` — données: ${args.callbackData}` : ""}]`
          : args.text ?? buildPreview(args) ?? `[${args.messageType}]`;
      await ctx.scheduler.runAfter(0, internal.agent.runAgentTurn, {
        conversationId: conversation._id,
        orgId,
        userText,
        waMessageId: args.waMessageId,
      });
      console.info(`[webhook:inbound] Scheduled agent turn for conversation=${conversation._id}`);
    }

    return { contactId: contact._id, conversationId: conversation._id, messageId };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// updateDeliveryStatus
// Called from the Convex httpAction webhook handler for every delivery-status event.
// Idempotent: only applied if new status has higher rank than current status.
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_RANK: Record<string, number> = {
  pending: 0,
  sent: 1,
  delivered: 2,
  read: 3,
  played: 3,
  failed: 4,
};

export const updateDeliveryStatus = internalMutation({
  args: {
    phoneId: v.string(),
    waMessageId: v.string(),
    status: v.union(
      v.literal("sent"),
      v.literal("delivered"),
      v.literal("read"),
      v.literal("failed")
    ),
    /** Unix seconds from Meta payload */
    timestamp: v.number(),
    errorCode: v.optional(v.string()),
    errorDetails: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.info(`[webhook:status] Delivery status update: phoneId=${args.phoneId}, waId=${args.waMessageId}, status=${args.status}`);
    const config = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_phone_id", (q) => q.eq("phoneId", args.phoneId))
      .first();

    if (!config) {
      console.warn(`[webhook:status] No whatsapp_configs found for phoneId=${args.phoneId}. Status update dropped.`);
      return;
    }

    const message = await ctx.db
      .query("messages")
      .withIndex("by_wa_message_id", (q) =>
        q.eq("orgId", config.orgId).eq("waMessageId", args.waMessageId)
      )
      .first();

    if (!message) return;

    // Only advance the status — never go backwards
    if (
      (STATUS_RANK[args.status] ?? 0) <= (STATUS_RANK[message.status] ?? 0)
    ) {
      return;
    }

    const ts = args.timestamp * 1000;
    const patch: Record<string, unknown> = { status: args.status };

    if (args.status === "sent") patch.sentAt = ts;
    if (args.status === "delivered") patch.deliveredAt = ts;
    if (args.status === "read") patch.readAt = ts;
    if (args.status === "failed") {
      patch.errorCode = args.errorCode;
      patch.errorDetails = args.errorDetails;
    }

    await ctx.db.patch(message._id, patch);

    // ── Broadcast recipient tracking ──────────────────────────────────────
    // If this waMessageId belongs to a broadcast recipient, update it and
    // increment the broadcast aggregate counters.
    const recipient = await ctx.db
      .query("broadcast_recipients")
      .withIndex("by_wa_message_id", (q) =>
        q.eq("orgId", config.orgId).eq("waMessageId", args.waMessageId)
      )
      .first();

    if (recipient) {
      const recipientRank = STATUS_RANK[recipient.status] ?? 0;
      const newRank = STATUS_RANK[args.status] ?? 0;
      if (newRank > recipientRank) {
        const recipientPatch: Record<string, unknown> = { status: args.status };
        if (args.status === "delivered") recipientPatch.deliveredAt = ts;
        if (args.status === "read") recipientPatch.readAt = ts;
        if (args.status === "failed") recipientPatch.errorCode = args.errorCode;
        await ctx.db.patch(recipient._id, recipientPatch);

        // Update broadcast counters
        const broadcast = await ctx.db.get(recipient.broadcastId);
        if (broadcast) {
          const countPatch: Record<string, unknown> = { updatedAt: Date.now() };
          if (args.status === "delivered") {
            countPatch.deliveredCount = broadcast.deliveredCount + 1;
          }
          if (args.status === "read") {
            // Only increment read if we hadn't already counted it
            countPatch.readCount = broadcast.readCount + 1;
            // If it wasn't already marked delivered, count both
            if (recipientRank < STATUS_RANK["delivered"]) {
              countPatch.deliveredCount = broadcast.deliveredCount + 1;
            }
          }
          if (args.status === "failed") {
            countPatch.failedCount = broadcast.failedCount + 1;
          }
          await ctx.db.patch(broadcast._id, countPatch);
        }
      }
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// processFlowCompletion
// Called when a user fills and submits a WhatsApp Flow (interactive.nfm_reply).
// Creates a flow_submission record and schedules an agent turn so the bot can
// acknowledge the submission (e.g. confirm booking, next steps).
// ─────────────────────────────────────────────────────────────────────────────
export const processFlowCompletion = internalMutation({
  args: {
    phoneId: v.string(),
    fromWaId: v.string(),
    contactName: v.optional(v.string()),
    waMessageId: v.string(),
    /** Unix seconds from Meta payload */
    waTimestamp: v.number(),
    /** Raw response_json string from nfm_reply (includes all form field values) */
    responseJson: v.string(),
    /** flow_token echoed back from Meta — we set it to the Convex flow _id when sending */
    flowToken: v.optional(v.string()),
    replyToWaMessageId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    console.info(`[webhook:flow] Flow completion: phoneId=${args.phoneId}, from=${args.fromWaId}, waId=${args.waMessageId}`);

    // ── 1. Resolve org ────────────────────────────────────────────────────
    const config = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_phone_id", (q) => q.eq("phoneId", args.phoneId))
      .first();
    if (!config) {
      console.error(`[webhook:flow] No whatsapp_configs for phoneId=${args.phoneId}. Dropped.`);
      return null;
    }
    const orgId = config.orgId;

    // ── 2. Idempotency ────────────────────────────────────────────────────
    const existing = await ctx.db
      .query("messages")
      .withIndex("by_wa_message_id", (q) =>
        q.eq("orgId", orgId).eq("waMessageId", args.waMessageId)
      )
      .first();
    if (existing) {
      console.info(`[webhook:flow] Duplicate flow_completion waId=${args.waMessageId} — skipping`);
      return { contactId: existing.contactId, conversationId: existing.conversationId, messageId: existing._id };
    }

    // ── 3. Upsert contact ─────────────────────────────────────────────────
    let contact = await ctx.db
      .query("contacts")
      .withIndex("by_org_wa_id", (q) => q.eq("orgId", orgId).eq("waId", args.fromWaId))
      .first();
    if (!contact) {
      const contactId = await ctx.db.insert("contacts", {
        orgId,
        waId: args.fromWaId,
        name: args.contactName,
        tags: [],
        optedIn: true,
        optedInAt: now,
        lastMessageAt: now,
        messageCount: 1,
        isBlocked: false,
        createdAt: now,
        updatedAt: now,
      });
      contact = await ctx.db.get(contactId);
    } else {
      await ctx.db.patch(contact._id, {
        name: args.contactName ?? contact.name,
        lastMessageAt: now,
        messageCount: (contact.messageCount ?? 0) + 1,
        updatedAt: now,
      });
      contact = await ctx.db.get(contact._id);
    }
    if (!contact) return null;

    // ── 4. Upsert conversation ────────────────────────────────────────────
    let conversation = await ctx.db
      .query("conversations")
      .withIndex("by_contact", (q) => q.eq("contactId", contact!._id))
      .first();
    const preview = "📋 Formulaire soumis";
    if (!conversation) {
      const conversationId = await ctx.db.insert("conversations", {
        orgId,
        contactId: contact._id,
        status: "bot",
        channel: "whatsapp",
        lastMessageAt: now,
        lastMessagePreview: preview,
        unreadCount: 1,
        aiPaused: false,
        createdAt: now,
        updatedAt: now,
      });
      conversation = await ctx.db.get(conversationId);
    } else {
      const shouldReactivateBot =
        conversation.status === "resolved" || conversation.status === "human";
      await ctx.db.patch(conversation._id, {
        lastMessageAt: now,
        lastMessagePreview: preview,
        unreadCount: (conversation.unreadCount ?? 0) + 1,
        ...(shouldReactivateBot ? { status: "bot" as const, aiPaused: false } : {}),
        updatedAt: now,
      });
      conversation = await ctx.db.get(conversation._id);
    }
    if (!conversation) return null;

    // ── 5. Insert message ─────────────────────────────────────────────────
    const messageId = await ctx.db.insert("messages", {
      orgId,
      conversationId: conversation._id,
      contactId: contact._id,
      waMessageId: args.waMessageId,
      direction: "inbound",
      type: "flow_completion",
      flowToken: args.flowToken,
      flowResponseJson: args.responseJson,
      replyToWaMessageId: args.replyToWaMessageId,
      status: "delivered",
      waTimestamp: args.waTimestamp * 1000,
      createdAt: now,
    });
    console.info(`[webhook:flow] Saved flow_completion message: id=${messageId}`);

    // ── 6. Match flow via flow_token (we set it to the Convex flow _id on send) ──
    let flowId: Id<"flows"> | undefined;
    if (args.flowToken) {
      try {
        const maybeFlow = await ctx.db.get(args.flowToken as Id<"flows">);
        if (maybeFlow) flowId = maybeFlow._id;
      } catch {
        // flow_token is not a valid Convex ID (e.g. external flow, default "unused") — ignore
      }
    }

    // ── 7. Insert flow_submission ─────────────────────────────────────────
    const flowSubmissionId = await ctx.db.insert("flow_submissions", {
      orgId,
      flowId,
      conversationId: conversation._id,
      contactId: contact._id,
      waMessageId: args.waMessageId,
      flowToken: args.flowToken,
      responseJson: args.responseJson,
      createdAt: now,
    });
    console.info(`[webhook:flow] Saved flow_submission, flowId=${flowId ?? "unknown"}`);

    // ── 7b. Auto-create ticket from flow submission ───────────────────────
    {
      // Resolve flow name for a meaningful ticket subject
      let flowName = "Formulaire";
      if (flowId) {
        const flowRecord = await ctx.db.get(flowId);
        if (flowRecord) flowName = flowRecord.name;
      }

      // Build human-readable notes from submitted field values. Parsing is
      // delegated to safeParseFlowResponse so a malformed/extra/missing field
      // can never block ticket creation — worst case `notes` is undefined.
      const { fields: flowFields } = safeParseFlowResponse(args.responseJson);
      const ticketNotes = flowFields.length
        ? safeString(flowFields.map((f) => `${f.key}: ${f.value}`).join("\n"), 4000)
        : undefined;

      await ctx.db.insert("tickets", {
        orgId,
        conversationId: conversation._id,
        contactId: contact._id,
        flowSubmissionId,
        subject: safeString(`${flowName} — soumission`, 200) ?? "Formulaire — soumission",
        status: "open",
        priority: "normal",
        source: "flow_completion",
        tags: [],
        notes: ticketNotes,
        createdAt: now,
        updatedAt: now,
      });
      console.info(`[webhook:flow] Created ticket for flow submission, flow="${flowName}"`);
    }

    // ── 8. Schedule agent to acknowledge the form submission ──────────────
    const agentConfig = await ctx.db
      .query("agent_configs")
      .withIndex("by_org", (q) => q.eq("orgId", orgId))
      .first();
    const agentEnabled = agentConfig?.agentEnabled ?? true;

    if (agentEnabled && !conversation.aiPaused) {
      // Build a readable summary of the submitted fields for the agent
      let userText = "[Formulaire soumis]";
      try {
        const parsed = JSON.parse(args.responseJson) as Record<string, unknown>;
        const { flow_token: _ft, ...data } = parsed;
        const entries = Object.entries(data)
          .filter(([, v]) => v != null && v !== "")
          .map(([k, v]) => `${k}: ${String(v)}`)
          .join(", ");
        if (entries) userText = `[Formulaire soumis: ${entries}]`;
      } catch {}
      await ctx.scheduler.runAfter(0, internal.agent.runAgentTurn, {
        conversationId: conversation._id,
        orgId,
        userText,
      });
      console.info(`[webhook:flow] Scheduled agent turn for conversation=${conversation._id}`);
    }

    return { contactId: contact._id, conversationId: conversation._id, messageId };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function buildPreview(args: {
  messageType: string;
  text?: string;
  mediaCaption?: string;
  reactionEmoji?: string;
  locationName?: string;
  callbackTitle?: string;
  callbackData?: string;
}): string {
  if (args.text) return args.text.slice(0, 100);
  if (args.mediaCaption) return `📎 ${args.mediaCaption}`.slice(0, 100);
  if (args.reactionEmoji) return args.reactionEmoji;
  if (args.locationName) return `📍 ${args.locationName}`.slice(0, 100);
  if (args.callbackTitle)
    return `🔘 ${args.callbackTitle}${
      args.callbackData ? ` (${args.callbackData})` : ""
    }`.slice(0, 100);

  const typeLabels: Record<string, string> = {
    image: "🖼 Photo",
    video: "🎥 Vidéo",
    audio: "🎵 Audio",
    voice: "🎤 Vocal",
    document: "📄 Document",
    sticker: "🎭 Sticker",
    location: "📍 Position",
    contacts: "👤 Contact partagé",
    interactive: "💬 Réponse interactive",
    button: "🔘 Bouton rapide",
    callback_button: "🔘 Bouton sélectionné",
    callback_selection: "📋 Option sélectionnée",
    order: "🛒 Commande",
    system: "ℹ️ Système",
  };

  return typeLabels[args.messageType] ?? `[${args.messageType}]`;
}
