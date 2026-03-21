import { NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import type {
  MetaWebhookPayload,
  MetaInboundMessage,
  MetaDeliveryStatus,
  MetaTextMessage,
  MetaImageMessage,
  MetaVideoMessage,
  MetaAudioMessage,
  MetaDocumentMessage,
  MetaStickerMessage,
  MetaReactionMessage,
  MetaLocationMessage,
  MetaContactsMessage,
  MetaInteractiveMessage,
  MetaButtonMessage,
} from "@/lib/whatsapp-webhook-types";

// Single shared Convex HTTP client (safe to reuse across requests)
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

// ─────────────────────────────────────────────────────────────────────────────
// GET — Meta webhook verification challenge
// Meta sends: ?hub.mode=subscribe&hub.verify_token=...&hub.challenge=...
// ─────────────────────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (
    mode === "subscribe" &&
    token !== null &&
    token === process.env.WHATSAPP_VERIFY_TOKEN
  ) {
    return new Response(challenge, { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

// ─────────────────────────────────────────────────────────────────────────────
// POST — incoming WhatsApp events
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  // ── 1. Read raw body (needed for HMAC before parsing JSON) ───────────────
  const rawBody = Buffer.from(await request.arrayBuffer());

  // ── 2. Verify X-Hub-Signature-256 ────────────────────────────────────────
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) {
    console.error("[whatsapp-webhook] WHATSAPP_APP_SECRET is not configured");
    return new Response("Internal Server Error", { status: 500 });
  }

  const signature = request.headers.get("x-hub-signature-256") ?? "";
  if (!verifySignature(rawBody, signature, appSecret)) {
    return new Response("Unauthorized", { status: 401 });
  }

  // ── 3. Parse payload ──────────────────────────────────────────────────────
  let payload: MetaWebhookPayload;
  try {
    payload = JSON.parse(rawBody.toString("utf-8")) as MetaWebhookPayload;
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  // Only handle WhatsApp Business Account events
  if (payload.object !== "whatsapp_business_account") {
    return new Response("OK", { status: 200 });
  }

  // ── 4. Process each change in parallel ───────────────────────────────────
  const tasks: Promise<unknown>[] = [];

  for (const entry of payload.entry) {
    for (const change of entry.changes) {
      if (change.field !== "messages") continue;

      const { value } = change;
      const phoneId = value.metadata.phone_number_id;

      // Build a wa_id → display name map from the contacts array
      const contactNameMap = new Map(
        (value.contacts ?? []).map((c) => [c.wa_id, c.profile.name])
      );

      for (const msg of value.messages ?? []) {
        tasks.push(handleInboundMessage(phoneId, msg, contactNameMap));
      }

      for (const status of value.statuses ?? []) {
        tasks.push(handleDeliveryStatus(phoneId, status));
      }
    }
  }

  // Acknowledge immediately — process all tasks concurrently
  await Promise.allSettled(tasks);

  return new Response("OK", { status: 200 });
}

// ─────────────────────────────────────────────────────────────────────────────
// handleInboundMessage
// Extracts type-specific fields and calls the Convex mutation.
// ─────────────────────────────────────────────────────────────────────────────
async function handleInboundMessage(
  phoneId: string,
  msg: MetaInboundMessage,
  contactNameMap: Map<string, string>
) {
  const base = {
    phoneId,
    fromWaId: msg.from,
    contactName: contactNameMap.get(msg.from),
    waMessageId: msg.id,
    waTimestamp: parseInt(msg.timestamp, 10),
    messageType: normalizeMessageType(msg),
    replyToWaMessageId: msg.context?.id,
    isForwarded: msg.context?.forwarded,
  };

  switch (msg.type) {
    case "text": {
      const m = msg as MetaTextMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        text: m.text.body,
      });
    }

    case "image": {
      const m = msg as MetaImageMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.image.id,
        mediaMimeType: m.image.mime_type,
        mediaSha256: m.image.sha256,
        mediaCaption: m.image.caption,
      });
    }

    case "video": {
      const m = msg as MetaVideoMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.video.id,
        mediaMimeType: m.video.mime_type,
        mediaSha256: m.video.sha256,
        mediaCaption: m.video.caption,
      });
    }

    case "audio": {
      const m = msg as MetaAudioMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        messageType: m.audio.voice ? "voice" : "audio",
        mediaWaId: m.audio.id,
        mediaMimeType: m.audio.mime_type,
        mediaSha256: m.audio.sha256,
        mediaIsVoice: m.audio.voice,
      });
    }

    case "document": {
      const m = msg as MetaDocumentMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.document.id,
        mediaMimeType: m.document.mime_type,
        mediaSha256: m.document.sha256,
        mediaFilename: m.document.filename,
        mediaCaption: m.document.caption,
      });
    }

    case "sticker": {
      const m = msg as MetaStickerMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.sticker.id,
        mediaMimeType: m.sticker.mime_type,
        mediaSha256: m.sticker.sha256,
        mediaIsAnimated: m.sticker.animated,
      });
    }

    case "reaction": {
      const m = msg as MetaReactionMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        reactionEmoji: m.reaction.emoji,
        reactionToWaMessageId: m.reaction.message_id,
      });
    }

    case "location": {
      const m = msg as MetaLocationMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        locationLatitude: m.location.latitude,
        locationLongitude: m.location.longitude,
        locationName: m.location.name,
        locationAddress: m.location.address,
        locationUrl: m.location.url,
      });
    }

    case "contacts": {
      const m = msg as MetaContactsMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        sharedContactsJson: JSON.stringify(m.contacts),
      });
    }

    case "interactive": {
      const m = msg as MetaInteractiveMessage;
      const isButton = m.interactive.type === "button_reply";
      const callbackData =
        m.interactive.type === "button_reply"
          ? m.interactive.button_reply.id
          : m.interactive.list_reply.id;
      const callbackTitle =
        m.interactive.type === "button_reply"
          ? m.interactive.button_reply.title
          : m.interactive.list_reply.title;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        messageType: isButton ? "callback_button" : "callback_selection",
        callbackData,
        callbackTitle,
      });
    }

    case "button": {
      // Legacy quick-reply format
      const m = msg as MetaButtonMessage;
      return convex.mutation(api.webhook.processInboundMessage, {
        ...base,
        messageType: "callback_button",
        callbackData: m.button.payload,
        callbackTitle: m.button.text,
      });
    }

    default:
      // order, system, unsupported — persist as-is for audit
      return convex.mutation(api.webhook.processInboundMessage, { ...base });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// handleDeliveryStatus
// ─────────────────────────────────────────────────────────────────────────────
async function handleDeliveryStatus(
  phoneId: string,
  status: MetaDeliveryStatus
) {
  const errorCode = status.errors?.[0]?.code?.toString();
  const errorDetails = status.errors?.[0]?.error_data?.details;

  return convex.mutation(api.webhook.updateDeliveryStatus, {
    phoneId,
    waMessageId: status.id,
    status: status.status as "sent" | "delivered" | "read" | "failed",
    timestamp: parseInt(status.timestamp, 10),
    errorCode,
    errorDetails,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// verifySignature
// Timing-safe comparison of expected vs received X-Hub-Signature-256.
// ─────────────────────────────────────────────────────────────────────────────
function verifySignature(
  payload: Buffer,
  signature: string,
  appSecret: string
): boolean {
  const expected = `sha256=${createHmac("sha256", appSecret)
    .update(payload)
    .digest("hex")}`;

  // Pad to equal length to prevent length-based side-channel attacks
  if (expected.length !== signature.length) {
    // Use dummy comparison to still take constant time
    timingSafeEqual(Buffer.from(expected), Buffer.from(expected));
    return false;
  }

  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// normalizeMessageType
// Maps Meta's message type strings to our internal message type vocabulary.
// ─────────────────────────────────────────────────────────────────────────────
function normalizeMessageType(msg: MetaInboundMessage): string {
  if (msg.type === "audio" && "audio" in msg && msg.audio.voice) return "voice";
  return msg.type;
}
