/**
 * TypeScript type definitions for Meta WhatsApp Business API webhook payloads.
 * Covers: text, image, video, audio, document, sticker, reaction, location,
 * contacts, interactive (button_reply / list_reply), button (quick reply),
 * order, system, and delivery-status events.
 *
 * Reference: https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks/payload-examples
 */

// ─────────────────────────────────────────────────────────────────────────────
// Top-level envelope
// ─────────────────────────────────────────────────────────────────────────────

export interface MetaWebhookPayload {
  object: "whatsapp_business_account";
  entry: MetaWebhookEntry[];
}

export interface MetaWebhookEntry {
  /** WhatsApp Business Account (WABA) ID */
  id: string;
  changes: MetaWebhookChange[];
}

export interface MetaWebhookChange {
  value: MetaWebhookValue;
  /** Always "messages" for the messages webhook subscription */
  field: "messages" | string;
}

export interface MetaWebhookValue {
  messaging_product: "whatsapp";
  metadata: {
    display_phone_number: string;
    phone_number_id: string;
  };
  /** Contact profile info for senders */
  contacts?: MetaWebhookContact[];
  /** Inbound message events */
  messages?: MetaInboundMessage[];
  /** Outbound delivery-status events */
  statuses?: MetaDeliveryStatus[];
  /** Business-initiated conversation events */
  errors?: MetaWebhookError[];
}

export interface MetaWebhookContact {
  profile: { name: string };
  wa_id: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Inbound message union
// ─────────────────────────────────────────────────────────────────────────────

export type MetaInboundMessage =
  | MetaTextMessage
  | MetaImageMessage
  | MetaVideoMessage
  | MetaAudioMessage
  | MetaDocumentMessage
  | MetaStickerMessage
  | MetaReactionMessage
  | MetaLocationMessage
  | MetaContactsMessage
  | MetaInteractiveMessage
  | MetaButtonMessage
  | MetaOrderMessage
  | MetaSystemMessage
  | MetaUnknownMessage;

/** Common fields on every inbound message */
interface MetaMessageBase {
  /** Sender's WhatsApp phone number with country code (no +) */
  from: string;
  /** Unique WhatsApp message ID (wamid.*) */
  id: string;
  /** Unix timestamp (seconds) */
  timestamp: string;
  /** In-reply-to context */
  context?: {
    /** Message being replied to */
    id: string;
    /** Forwarded message flag */
    forwarded?: boolean;
    frequently_forwarded?: boolean;
    from?: string;
  };
}

export interface MetaTextMessage extends MetaMessageBase {
  type: "text";
  text: { body: string; preview_url?: boolean };
}

export interface MetaImageMessage extends MetaMessageBase {
  type: "image";
  image: MetaMedia & { caption?: string };
}

export interface MetaVideoMessage extends MetaMessageBase {
  type: "video";
  video: MetaMedia & { caption?: string };
}

export interface MetaAudioMessage extends MetaMessageBase {
  type: "audio";
  audio: MetaMedia & { voice?: boolean };
}

export interface MetaDocumentMessage extends MetaMessageBase {
  type: "document";
  document: MetaMedia & { filename?: string; caption?: string };
}

export interface MetaStickerMessage extends MetaMessageBase {
  type: "sticker";
  sticker: MetaMedia & { animated?: boolean };
}

export interface MetaReactionMessage extends MetaMessageBase {
  type: "reaction";
  reaction: {
    /** wamid of the message being reacted to */
    message_id: string;
    /** Emoji character; empty string = reaction removed */
    emoji: string;
  };
}

export interface MetaLocationMessage extends MetaMessageBase {
  type: "location";
  location: {
    latitude: number;
    longitude: number;
    name?: string;
    address?: string;
    url?: string;
  };
}

export interface MetaContactsMessage extends MetaMessageBase {
  type: "contacts";
  contacts: MetaSharedContact[];
}

export interface MetaInteractiveMessage extends MetaMessageBase {
  type: "interactive";
  interactive:
    | { type: "button_reply"; button_reply: { id: string; title: string } }
    | {
        type: "list_reply";
        list_reply: { id: string; title: string; description?: string };
      }
    | {
        type: "nfm_reply";
        /** Sent when a user completes and submits a WhatsApp Flow */
        nfm_reply: {
          /** Always "flow" for WhatsApp Flows */
          name: string;
          /** Human-readable body, typically "Sent" */
          body: string;
          /** JSON-encoded object with all flow screen field values.
           *  Includes `flow_token` if one was set when the flow was sent. */
          response_json: string;
        };
      };
}

/** Older quick-reply format */
export interface MetaButtonMessage extends MetaMessageBase {
  type: "button";
  button: { text: string; payload: string };
}

export interface MetaOrderMessage extends MetaMessageBase {
  type: "order";
  order: {
    catalog_id: string;
    text?: string;
    product_items: Array<{
      product_retailer_id: string;
      quantity: number;
      item_price: number;
      currency: string;
    }>;
  };
}

export interface MetaSystemMessage extends MetaMessageBase {
  type: "system";
  system: {
    body: string;
    type: "customer_changed_number" | "customer_identity_changed" | string;
  };
}

export interface MetaUnknownMessage extends MetaMessageBase {
  type: "unsupported" | string;
  errors?: MetaWebhookError[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Delivery status
// ─────────────────────────────────────────────────────────────────────────────

export interface MetaDeliveryStatus {
  id: string;
  recipient_id: string;
  status: "sent" | "delivered" | "read" | "failed";
  /** Unix timestamp (seconds) */
  timestamp: string;
  conversation?: {
    id: string;
    origin?: { type: string };
    expiration_timestamp?: string;
  };
  pricing?: {
    billable: boolean;
    pricing_model: string;
    category: string;
  };
  errors?: MetaWebhookError[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared sub-types
// ─────────────────────────────────────────────────────────────────────────────

export interface MetaMedia {
  /** Media ID — use GET /media/{id} to get a download URL */
  id: string;
  mime_type: string;
  sha256: string;
}

export interface MetaSharedContact {
  name: { formatted_name: string; first_name?: string; last_name?: string };
  phones?: Array<{ phone?: string; type?: string; wa_id?: string }>;
  emails?: Array<{ email?: string; type?: string }>;
  org?: { company?: string; title?: string };
  birthday?: string;
  urls?: Array<{ url?: string; type?: string }>;
}

export interface MetaWebhookError {
  code: number;
  title: string;
  message?: string;
  error_data?: { details?: string };
}
