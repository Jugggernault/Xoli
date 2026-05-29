import { httpActionGeneric as httpAction, httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import { authComponent, createAuth } from "./auth";
import type {
  MetaWebhookPayload,
  MetaInboundMessage,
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
} from "./whatsapp_webhook_types";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhook/whatsapp
// Receives Meta WhatsApp webhook events forwarded by the Python microservice.
// The microservice has already verified the HMAC signature; we verify the
// shared X-Internal-Secret to ensure only our own service can call this.
// ─────────────────────────────────────────────────────────────────────────────
http.route({
  path: "/webhook/whatsapp",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    console.info("[webhook:http] POST /webhook/whatsapp received");

    // ── 1. Verify shared internal secret ─────────────────────────────────
    const internalSecret = process.env.INTERNAL_SECRET;
    if (!internalSecret) {
      console.error("[webhook:http] INTERNAL_SECRET env var is not configured");
      return new Response("Internal Server Error", { status: 500 });
    }

    const receivedSecret = request.headers.get("x-internal-secret") ?? "";
    if (!timingSafeEqual(receivedSecret, internalSecret)) {
      console.warn("[webhook:http] Unauthorized — X-Internal-Secret mismatch");
      return new Response("Unauthorized", { status: 401 });
    }

    // ── 2. Parse Meta payload ─────────────────────────────────────────────
    let payload: MetaWebhookPayload;
    try {
      payload = (await request.json()) as MetaWebhookPayload;
    } catch (e) {
      console.error("[webhook:http] Failed to parse JSON body", e);
      return new Response("Bad Request", { status: 400 });
    }

    if (payload.object !== "whatsapp_business_account") {
      console.warn(`[webhook:http] Ignoring non-WhatsApp payload object: ${payload.object}`);
      return new Response("OK", { status: 200 });
    }

    // ── 3. Process each change ────────────────────────────────────────────
    const tasks: Promise<unknown>[] = [];

    for (const entry of payload.entry) {
      for (const change of entry.changes) {
        if (change.field !== "messages") continue;

        const { value } = change;
        const phoneId = value.metadata.phone_number_id;

        // Build wa_id → display name map from the contacts array.
        // `profile` can be absent on flow completion and some system events.
        const contactNameMap = new Map(
          (value.contacts ?? []).map((c) => [c.wa_id, c.profile?.name])
        );

        const inboundMessages = value.messages ?? [];
        const statuses = value.statuses ?? [];
        console.info(`[webhook:http] phoneId=${phoneId} — ${inboundMessages.length} message(s), ${statuses.length} status update(s)`);

        for (const msg of inboundMessages) {
          console.info(`[webhook:http] Processing inbound message: type=${msg.type}, from=${msg.from}, waId=${msg.id}`);
          tasks.push(
            handleInboundMessage(ctx, phoneId, msg, contactNameMap)
          );
        }

        for (const status of statuses) {
          const errorCode = status.errors?.[0]?.code?.toString();
          const errorDetails = status.errors?.[0]?.error_data?.details;
          tasks.push(
            ctx.runMutation(internal.webhook.updateDeliveryStatus, {
              phoneId,
              waMessageId: status.id,
              status: status.status as "sent" | "delivered" | "read" | "failed",
              timestamp: parseInt(status.timestamp, 10),
              errorCode,
              errorDetails,
            })
          );
        }
      }
    }

    const results = await Promise.allSettled(tasks);
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (r.status === "rejected") {
        console.error(`[webhook:http] Task ${i} failed:`, r.reason);
      }
    }
    console.info(`[webhook:http] Completed ${tasks.length} task(s): ${results.filter(r => r.status === "fulfilled").length} succeeded, ${results.filter(r => r.status === "rejected").length} failed`);

    return new Response("OK", { status: 200 });
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// handleInboundMessage
// Extracts type-specific fields and calls the internal Convex mutation.
// ─────────────────────────────────────────────────────────────────────────────
async function handleInboundMessage(
  ctx: { runMutation: (...args: any[]) => Promise<any> },
  phoneId: string,
  msg: MetaInboundMessage,
  contactNameMap: Map<string, string | undefined>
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
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        text: m.text.body,
      });
    }

    case "image": {
      const m = msg as MetaImageMessage;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.image.id,
        mediaMimeType: m.image.mime_type,
        mediaSha256: m.image.sha256,
        mediaCaption: m.image.caption,
      });
    }

    case "video": {
      const m = msg as MetaVideoMessage;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.video.id,
        mediaMimeType: m.video.mime_type,
        mediaSha256: m.video.sha256,
        mediaCaption: m.video.caption,
      });
    }

    case "audio": {
      const m = msg as MetaAudioMessage;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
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
      return ctx.runMutation(internal.webhook.processInboundMessage, {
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
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        mediaWaId: m.sticker.id,
        mediaMimeType: m.sticker.mime_type,
        mediaSha256: m.sticker.sha256,
        mediaIsAnimated: m.sticker.animated,
      });
    }

    case "reaction": {
      const m = msg as MetaReactionMessage;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        reactionEmoji: m.reaction.emoji,
        reactionToWaMessageId: m.reaction.message_id,
      });
    }

    case "location": {
      const m = msg as MetaLocationMessage;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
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
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        sharedContactsJson: JSON.stringify(m.contacts),
      });
    }

    case "interactive": {
      const m = msg as MetaInteractiveMessage;

      // Flow completion (user submitted a WhatsApp Flow)
      if (m.interactive.type === "nfm_reply") {
        const nfm = (m.interactive as Extract<typeof m.interactive, { type: "nfm_reply" }>).nfm_reply;
        let flowToken: string | undefined;
        try {
          const parsed = JSON.parse(nfm.response_json) as Record<string, unknown>;
          if (typeof parsed.flow_token === "string") flowToken = parsed.flow_token;
        } catch {}
        // Only pass fields declared in processFlowCompletion args.
        // Do NOT spread `base` — it contains `messageType` and `isForwarded`
        // which are unknown to that mutation and cause a Convex validator error.
        return ctx.runMutation(internal.webhook.processFlowCompletion, {
          phoneId: base.phoneId,
          fromWaId: base.fromWaId,
          contactName: base.contactName,
          waMessageId: base.waMessageId,
          waTimestamp: base.waTimestamp,
          replyToWaMessageId: base.replyToWaMessageId,
          responseJson: nfm.response_json,
          flowToken,
        });
      }

      // Button reply or list selection
      const isButton = m.interactive.type === "button_reply";
      const callbackData =
        m.interactive.type === "button_reply"
          ? m.interactive.button_reply.id
          : m.interactive.list_reply.id;
      const callbackTitle =
        m.interactive.type === "button_reply"
          ? m.interactive.button_reply.title
          : m.interactive.list_reply.title;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        messageType: isButton ? "callback_button" : "callback_selection",
        callbackData,
        callbackTitle,
      });
    }

    case "button": {
      // Legacy quick-reply format
      const m = msg as MetaButtonMessage;
      return ctx.runMutation(internal.webhook.processInboundMessage, {
        ...base,
        messageType: "callback_button",
        callbackData: m.button.payload,
        callbackTitle: m.button.text,
      });
    }

    default:
      // order, system, unsupported — persist as-is for audit
      return ctx.runMutation(internal.webhook.processInboundMessage, { ...base });
  }
}

// Normalize Meta's message type strings to our internal vocabulary.
function normalizeMessageType(msg: MetaInboundMessage): string {
  if (msg.type === "audio" && "audio" in msg && msg.audio.voice) return "voice";
  return msg.type;
}

// Constant-time string comparison to prevent timing attacks on the secret header.
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // Still iterate over 'a' to avoid length-based timing leak
    let dummy = 0;
    for (let i = 0; i < a.length; i++) dummy |= a.charCodeAt(i);
    void dummy;
    return false;
  }
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhook/moneyfusion
// Receives MoneyFusion payment webhook events directly inside Convex so that
// internal mutations can be called without going through ConvexHttpClient.
// ─────────────────────────────────────────────────────────────────────────────
http.route({
  path: "/webhook/moneyfusion",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Optional shared-secret check. When MONEYFUSION_WEBHOOK_SECRET is set, the
    // webhook URL we register carries a ?secret=… we compare in constant time.
    // (Backward compatible: if unset, the check is skipped.)
    const expectedSecret = process.env.MONEYFUSION_WEBHOOK_SECRET;
    if (expectedSecret) {
      const provided = new URL(request.url).searchParams.get("secret") ?? "";
      if (!timingSafeEqual(provided, expectedSecret)) {
        return new Response("Unauthorized", { status: 401 });
      }
    }

    type MFWebhookBody = {
      event?: string;
      tokenPay?: string;
      numeroSend?: string;
      nomclient?: string;
      Montant?: number;
    };

    type MFVerifyResponse = {
      statut: boolean;
      data: { tokenPay: string; statut: "paid" | "pending" | "failure" | "no paid"; Montant: number };
      message: string;
    };

    let body: MFWebhookBody;
    try {
      body = (await request.json()) as MFWebhookBody;
    } catch {
      return new Response("Bad Request", { status: 400 });
    }

    const { event, tokenPay } = body;
    console.log("[MF Webhook] event:", event, "tokenPay:", tokenPay);

    if (!tokenPay) {
      return new Response(JSON.stringify({ error: "tokenPay manquant" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Ignorer les événements non-terminaux
    if (event === "payin.session.pending") {
      return new Response(JSON.stringify({ received: true, skipped: "pending" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Vérifier le statut réel via l'API MoneyFusion (source de vérité)
    let innerStatut: string | undefined;
    try {
      const verifyUrl = `https://www.pay.moneyfusion.net/paiementNotif/${tokenPay}`;
      const verifyRes = await fetch(verifyUrl);
      const verified = (await verifyRes.json()) as MFVerifyResponse;
      innerStatut = verified?.data?.statut;
      console.log("[MF Webhook] vérification API → data.statut:", innerStatut);
    } catch (err) {
      console.error("[MF Webhook] échec vérification MoneyFusion:", err);
    }

    let status: "completed" | "failed" | "cancelled" = "failed";
    if (innerStatut === "paid") {
      status = "completed";
    } else if (event === "payin.session.cancelled") {
      status = "cancelled";
    }

    try {
      await ctx.runMutation(internal.enterprise.confirmPayment, { token: tokenPay, status });
      console.log("[MF Webhook] confirmPayment → token:", tokenPay, "status:", status);
    } catch (err) {
      console.error("[MF Webhook] erreur confirmPayment:", err);
      // Renvoyer 200 pour éviter les re-tentatives MoneyFusion sur sessions inconnues
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

export default http;
