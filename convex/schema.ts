import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ─────────────────────────────────────────────────────────────────────────
  // org_profiles
  // App-level tenant record. Every user (individual or org) always has one.
  // Better Auth's organization/user/session tables are managed by the
  // betterAuth component — do NOT redefine them here.
  // ─────────────────────────────────────────────────────────────────────────
  org_profiles: defineTable({
    // Bridge to Better Auth — always populated (individuals get a personal org auto-created on signup)
    betterAuthOrgId: v.string(),
    // Direct user link for individual accounts (convenience index)
    betterAuthUserId: v.optional(v.string()),
    // "individual" = single-member, no team UI; "organization" = full team + roles
    accountType: v.union(v.literal("individual"), v.literal("organization")),

    name: v.string(),
    description: v.optional(v.string()), // injected into agent system prompt
    industry: v.optional(v.string()),
    country: v.optional(v.string()), // e.g. "BJ"
    language: v.string(), // default "fr"
    timezone: v.optional(v.string()),
    supportHours: v.optional(v.string()), // JSON {mon:{open,close}, ...}
    escalationThresholdMinutes: v.optional(v.number()),

    // Google File Search Store resource name for this org's KB
    // Format: "projects/{project}/locations/{location}/fileSearchStores/{store}"
    googleFileSearchStoreId: v.optional(v.string()),

    // Billing plan chosen by the org
    plan: v.optional(v.union(v.literal("gratuit"), v.literal("independant"), v.literal("organisation"))),
    // Timestamp when the current paid plan was activated (null if gratuit)
    planActivatedAt: v.optional(v.number()),
    // Timestamp when the current paid plan expires (null if gratuit, 30 days after activation)
    planExpiresAt: v.optional(v.number()),
    // Timestamp when the free trial was started (set once on activation)
    trialStartedAt: v.optional(v.number()),
    // Prevents re-activating the free trial a second time
    trialUsed: v.optional(v.boolean()),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_better_auth_org_id", ["betterAuthOrgId"])
    .index("by_better_auth_user_id", ["betterAuthUserId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // whatsapp_configs
  // One record per WABA phone number per org.
  // by_phone_id index enables single-webhook routing:
  //   webhook payload.metadata.phone_number_id → lookup here → resolve orgId
  // ─────────────────────────────────────────────────────────────────────────
  whatsapp_configs: defineTable({
    orgId: v.id("org_profiles"),
    phoneId: v.string(), // WABA Phone Number ID (used for webhook routing)
    phoneNumber: v.string(), // human-readable display number
    displayName: v.optional(v.string()),
    wabaId: v.string(), // WhatsApp Business Account ID
    businessAccountId: v.optional(v.string()),
    accessToken: v.string(), // server-side only — masked when returned to client
    verifyToken: v.optional(v.string()), // webhook verification token (managed via env vars)
    webhookUrl: v.optional(v.string()),
    status: v.union(
      v.literal("connected"),
      v.literal("disconnected"),
      v.literal("pending")
    ),
    connectedAt: v.optional(v.number()),
    // Embedded Signup metadata
    setupMethod: v.optional(
      v.union(v.literal("manual"), v.literal("embedded_signup"))
    ),
    embeddedSignupBusinessId: v.optional(v.string()), // Meta Business Portfolio ID
    tokenExpiresAt: v.optional(v.number()), // token expiration timestamp (60-day tokens)
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId"])
    .index("by_phone_id", ["phoneId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // contacts
  // WhatsApp end-users (customers) scoped to an org.
  // ─────────────────────────────────────────────────────────────────────────
  contacts: defineTable({
    orgId: v.id("org_profiles"),
    waId: v.string(), // WhatsApp phone number with country code
    name: v.optional(v.string()), // from pywa User.name (can be null)
    displayPhone: v.optional(v.string()),
    tags: v.array(v.string()), // ["VIP", "Lead", "Client", ...]
    segment: v.optional(v.string()),
    optedIn: v.boolean(),
    optedInAt: v.optional(v.number()),
    lastMessageAt: v.optional(v.number()),
    messageCount: v.number(),
    notes: v.optional(v.string()),
    metadata: v.optional(v.string()), // JSON extra data
    isBlocked: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId", "lastMessageAt"])
    .index("by_org_wa_id", ["orgId", "waId"])
    .index("by_org_tag", ["orgId", "tags"]),

  // ─────────────────────────────────────────────────────────────────────────
  // conversations
  // One thread per contact. Reactive via useQuery for live updates.
  // Agent memory is stored here: agentSummary (long-term key facts).
  // ─────────────────────────────────────────────────────────────────────────
  conversations: defineTable({
    orgId: v.id("org_profiles"),
    contactId: v.id("contacts"),
    status: v.union(
      v.literal("open"),
      v.literal("pending"),
      v.literal("resolved"),
      v.literal("bot"),
      v.literal("human")
    ),
    channel: v.literal("whatsapp"),
    lastMessageAt: v.number(),
    lastMessagePreview: v.optional(v.string()),
    unreadCount: v.number(),
    assignedAgentId: v.optional(v.string()), // Better Auth userId
    aiPaused: v.boolean(), // true when escalated to human agent

    activeFlowId: v.optional(v.string()), // in-progress Flow wabaFlowId

    // ── Agent memory (long-term) ──────────────────────────────────────────
    // Key facts written by the agent's update_memory tool call.
    // Injected into the system prompt header on each invocation.
    agentSummary: v.optional(v.string()),
    agentSummaryUpdatedAt: v.optional(v.number()),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org_status", ["orgId", "status", "lastMessageAt"])
    .index("by_org_last_message", ["orgId", "lastMessageAt"])
    .index("by_contact", ["contactId"])
    .index("by_org_agent", ["orgId", "assignedAgentId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // messages
  // All inbound (pywa) and outbound (agent / human) WhatsApp messages.
  // Flat schema with nullable field groups per type avoids table-per-type.
  // ─────────────────────────────────────────────────────────────────────────
  messages: defineTable({
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    waMessageId: v.string(), // WhatsApp message ID
    direction: v.union(v.literal("inbound"), v.literal("outbound")),

    // text | image | video | audio | voice | document | sticker | reaction |
    // location | contacts | callback_button | callback_selection |
    // flow_completion | template | interactive | system
    type: v.string(),

    // ── Text ──────────────────────────────────────────────────────────────
    text: v.optional(v.string()),

    // ── Media (image / video / audio / voice / document / sticker) ────────
    mediaWaId: v.optional(v.string()), // WhatsApp media ID — re-download via pywa
    mediaMimeType: v.optional(v.string()),
    mediaFilename: v.optional(v.string()), // document only
    mediaCaption: v.optional(v.string()),
    mediaIsVoice: v.optional(v.boolean()),
    mediaSha256: v.optional(v.string()),
    mediaIsAnimated: v.optional(v.boolean()), // sticker only

    // ── Location ──────────────────────────────────────────────────────────
    locationLatitude: v.optional(v.number()),
    locationLongitude: v.optional(v.number()),
    locationName: v.optional(v.string()),
    locationAddress: v.optional(v.string()),
    locationUrl: v.optional(v.string()),

    // ── Reaction ──────────────────────────────────────────────────────────
    reactionEmoji: v.optional(v.string()),
    reactionToWaMessageId: v.optional(v.string()),

    // ── Shared contacts (WhatsApp contact cards) ──────────────────────────
    sharedContactsJson: v.optional(v.string()), // JSON array of Contact objects

    // ── CallbackButton / CallbackSelection ────────────────────────────────
    callbackData: v.optional(v.string()),
    callbackTitle: v.optional(v.string()),

    // ── Flow completion ───────────────────────────────────────────────────
    flowToken: v.optional(v.string()),
    flowResponseJson: v.optional(v.string()), // JSON of FlowCompletion.response

    // ── Template ──────────────────────────────────────────────────────────
    templateName: v.optional(v.string()),
    templateLanguage: v.optional(v.string()),

    // ── Reply context ─────────────────────────────────────────────────────
    replyToWaMessageId: v.optional(v.string()),
    isForwarded: v.optional(v.boolean()),

    // ── Delivery ──────────────────────────────────────────────────────────
    status: v.union(
      v.literal("pending"),
      v.literal("sent"),
      v.literal("delivered"),
      v.literal("read"),
      v.literal("played"),
      v.literal("failed")
    ),
    errorCode: v.optional(v.string()),
    errorDetails: v.optional(v.string()),

    // ── Outbound sender ───────────────────────────────────────────────────
    sentByBetterAuthUserId: v.optional(v.string()), // null = sent by bot
    sentByAgent: v.optional(v.boolean()),

    // ── RAG citations (agent messages only) ───────────────────────────────
    // kb_documents._id values whose chunks were grounded by file_search for
    // this reply. Extracted from providerMetadata.google.groundingMetadata at
    // recordOutboundMessage time and surfaced in the messages thread UI.
    citedDocIds: v.optional(v.array(v.id("kb_documents"))),

    // ── Timestamps ────────────────────────────────────────────────────────
    waTimestamp: v.number(), // from WhatsApp servers (UTC unix ms)
    sentAt: v.optional(v.number()),
    deliveredAt: v.optional(v.number()),
    readAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_conversation", ["conversationId", "waTimestamp"])
    .index("by_wa_message_id", ["orgId", "waMessageId"])
    .index("by_contact_direction", ["contactId", "direction", "waTimestamp"])
    .index("by_org_status", ["orgId", "status", "createdAt"]),

  // ─────────────────────────────────────────────────────────────────────────
  // agent_context_messages
  // Stores Vercel AI SDK CoreMessage[] history per conversation thread.
  // NOT the same as `messages` — this is the agent's internal loop state
  // (user turns, assistant turns, tool calls, tool results).
  //
  // Sliding window: last 15 turns loaded before each invocation.
  //   1. Fetch last 15 rows by_conversation_turn DESC
  //   2. Build CoreMessage[] from rows
  //   3. Pass to generate({ messages, system: buildSystemPrompt(agentSummary) })
  //   4. Append new rows with incremented turnIndex
  //   5. Agent calls update_memory tool → writes agentSummary to conversations
  //   6. Purge rows where turnIndex < latestTurnIndex - 15
  // ─────────────────────────────────────────────────────────────────────────
  agent_context_messages: defineTable({
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    turnIndex: v.number(), // monotonic counter per conversation; used for windowing

    role: v.union(
      v.literal("user"),
      v.literal("assistant"),
      v.literal("tool")
    ),

    // ── User messages ─────────────────────────────────────────────────────
    textContent: v.optional(v.string()),

    // ── Assistant messages ────────────────────────────────────────────────
    assistantTextContent: v.optional(v.string()),
    toolCallsJson: v.optional(v.string()), // JSON [{id, name, args}]

    // ── Tool result messages ──────────────────────────────────────────────
    toolCallId: v.optional(v.string()),
    toolName: v.optional(v.string()),
    toolResultJson: v.optional(v.string()),

    createdAt: v.number(),
  })
    .index("by_conversation_turn", ["conversationId", "turnIndex"])
    .index("by_org", ["orgId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // kb_documents
  // Knowledge base files uploaded by the org. Documents are indexed in
  // Google File Search Stores (no manual chunking/embedding).
  // The agent uses google.tools.fileSearch() with googleFileSearchStoreId.
  // ─────────────────────────────────────────────────────────────────────────
  kb_documents: defineTable({
    orgId: v.id("org_profiles"),
    name: v.string(),
    mimeType: v.string(),
    sizeBytes: v.number(),
    storageId: v.optional(v.id("_storage")), // Convex file storage (source copy)
    googleFileId: v.optional(v.string()), // Store document: "fileSearchStores/.../documents/..."
    googleFilesApiName: v.optional(v.string()), // Files API resource: "files/..."

    // simplified lifecycle: no manual chunking step
    status: v.union(
      v.literal("uploading"),
      v.literal("processing"),
      v.literal("indexed"),
      v.literal("failed")
    ),
    processingError: v.optional(v.string()),
    uploadedByBetterAuthUserId: v.string(),
    resourceType: v.union(v.literal("guide"), v.literal("resource")), // kb/guides vs kb/resources
    // Soft-disable: the doc stays in the store, but the agent filters it out
    // at retrieval time via a metadataFilter on the file_search tool. Google
    // has no Document.patch, so this is the official-pattern way to "disable
    // without deleting". Default false / missing = enabled.
    disabled: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId", "createdAt"])
    .index("by_org_status", ["orgId", "status"]),

  // ─────────────────────────────────────────────────────────────────────────
  // flows
  // Platform-level catalog of WhatsApp Business Flows.
  // Not org-scoped — any org can activate a flow via org_flow_configs.
  // ─────────────────────────────────────────────────────────────────────────
  flows: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    categories: v.array(v.string()), // FlowCategory enum values
    wabaFlowId: v.optional(v.string()), // WhatsApp flow ID after creation
    isPublished: v.boolean(), // visible/available for org activation
    agentEnabled: v.boolean(), // platform admin can disable from agent use
    whenToUse: v.optional(v.string()), // natural language hint injected into agent system prompt
    flowJson: v.string(), // serialized pywa FlowJSON
    triggerConditions: v.optional(v.string()), // JSON rule for agent auto-trigger
    createdByBetterAuthUserId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_published", ["isPublished"])
    .index("by_waba_flow_id", ["wabaFlowId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // org_flow_configs
  // Junction table: each org individually activates flows from the catalog.
  // ─────────────────────────────────────────────────────────────────────────
  org_flow_configs: defineTable({
    orgId: v.id("org_profiles"),
    flowId: v.id("flows"),
    enabled: v.boolean(),
    enabledAt: v.optional(v.number()),
    // Per-org WhatsApp Flow ID — set automatically when the org activates the flow
    wabaFlowId: v.optional(v.string()),
    // Error message from the last WABA flow creation attempt (if it failed)
    wabaFlowError: v.optional(v.string()),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId"])
    .index("by_org_flow", ["orgId", "flowId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // agent_configs
  // Per-org AI agent settings: persona key + custom instructions.
  // Agent name and language come from org_profiles.
  // Escalation knobs live in platform_agent_settings (admin-configured).
  // If no record exists for an org, code defaults in convex/agent.ts apply.
  // ─────────────────────────────────────────────────────────────────────────
  agent_configs: defineTable({
    orgId: v.id("org_profiles"),
    agentEnabled: v.boolean(),
    /** Persona key — must match one of the keys in lib/agent-personas.ts */
    agentPersona: v.optional(v.string()),
    customInstructions: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_org", ["orgId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // platform_agent_settings
  // Singleton table — admin-only global knobs for the AI agent.
  // Read via .first(); if empty, code defaults in convex/agent.ts apply.
  // ─────────────────────────────────────────────────────────────────────────
  platform_agent_settings: defineTable({
    maxTurnsBeforeEscalation: v.number(),
    escalationConfidenceThreshold: v.number(), // 0–1
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  // ─────────────────────────────────────────────────────────────────────────
  // flow_submissions
  // Stores pywa FlowCompletion webhook payloads.
  // ─────────────────────────────────────────────────────────────────────────
  flow_submissions: defineTable({
    orgId: v.id("org_profiles"),
    flowId: v.optional(v.id("flows")), // null for external flows we don't manage
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    waMessageId: v.string(), // FlowCompletion.id
    flowToken: v.optional(v.string()), // FlowCompletion.token
    responseJson: v.string(), // JSON of FlowCompletion.response
    processedAt: v.optional(v.number()), // when related ticket was created
    createdAt: v.number(),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_org", ["orgId", "createdAt"])
    .index("by_flow", ["flowId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // tickets
  // Support tickets. Created by: AI escalation, flow submission, or manual.
  // Reactive via useQuery — live updates on tickets dashboard.
  //
  // status mapping for user-actions dashboard:
  //   "open"     = pending (awaiting action)
  //   "resolved" = validated
  //   "closed"   = cancelled
  //   "pending"  = awaiting customer reply
  // ─────────────────────────────────────────────────────────────────────────
  tickets: defineTable({
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    subject: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("pending"),
      v.literal("resolved"),
      v.literal("closed")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("normal"),
      v.literal("high"),
      v.literal("urgent")
    ),
    source: v.union(
      v.literal("agent_escalation"),
      v.literal("agent_request"),
      v.literal("flow_completion"),
      v.literal("manual")
    ),
    flowSubmissionId: v.optional(v.id("flow_submissions")),
    assignedToBetterAuthUserId: v.optional(v.string()),
    tags: v.array(v.string()),
    notes: v.optional(v.string()),
    resolvedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org_status", ["orgId", "status", "createdAt"])
    .index("by_org_assignee", ["orgId", "assignedToBetterAuthUserId"])
    .index("by_conversation", ["conversationId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // templates
  // HSM templates — mirrors WhatsApp Template approval lifecycle.
  // ─────────────────────────────────────────────────────────────────────────
  templates: defineTable({
    orgId: v.id("org_profiles"),
    waTemplateId: v.optional(v.string()), // WhatsApp template ID after WABA sync
    name: v.string(),
    language: v.string(), // TemplateLanguage (e.g. "fr", "en_US")
    category: v.string(), // MARKETING | UTILITY | AUTHENTICATION
    status: v.union(
      v.literal("draft"),
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("paused")
    ),
    componentsJson: v.string(), // JSON array of Template components
    bodyText: v.string(), // extracted body for quick preview
    qualityScore: v.optional(v.string()), // GREEN | YELLOW | RED
    rejectionReason: v.optional(v.string()),
    createdByBetterAuthUserId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org_status", ["orgId", "status"])
    .index("by_org_name", ["orgId", "name"])
    .index("by_waba_id", ["orgId", "waTemplateId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // broadcasts
  // Bulk outbound campaigns sent using approved templates.
  // ─────────────────────────────────────────────────────────────────────────
  broadcasts: defineTable({
    orgId: v.id("org_profiles"),
    name: v.string(),
    templateId: v.id("templates"),
    audienceFilterJson: v.string(), // JSON {tags: string[], optedInOnly: boolean}
    variableMappingJson: v.optional(v.string()), // JSON {"1": "contact.name", "2": "literal:value"}
    status: v.union(
      v.literal("draft"),
      v.literal("scheduled"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed")
    ),
    scheduledAt: v.optional(v.number()),
    startedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    totalRecipients: v.number(),
    sentCount: v.number(),
    deliveredCount: v.number(),
    readCount: v.number(),
    failedCount: v.number(),
    createdByBetterAuthUserId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org_status", ["orgId", "status", "createdAt"]),

  // ─────────────────────────────────────────────────────────────────────────
  // broadcast_recipients
  // Per-contact delivery tracking for broadcasts.
  // ─────────────────────────────────────────────────────────────────────────
  broadcast_recipients: defineTable({
    orgId: v.id("org_profiles"),
    broadcastId: v.id("broadcasts"),
    contactId: v.id("contacts"),
    waMessageId: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("sent"),
      v.literal("delivered"),
      v.literal("read"),
      v.literal("failed")
    ),
    errorCode: v.optional(v.string()),
    sentAt: v.optional(v.number()),
    deliveredAt: v.optional(v.number()),
    readAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_broadcast", ["broadcastId", "status"])
    .index("by_contact", ["contactId"])
    .index("by_org", ["orgId"])
    .index("by_wa_message_id", ["orgId", "waMessageId"]),

  // ─────────────────────────────────────────────────────────────────────────
  // team_members
  // Lightweight org team directory for dashboard permissions UI.
  // ─────────────────────────────────────────────────────────────────────────
  team_members: defineTable({
    orgId: v.id("org_profiles"),
    name: v.string(),
    email: v.string(),
    role: v.union(
      v.literal("owner"),
      v.literal("manager"),
      v.literal("agent"),
      v.literal("viewer")
    ),
    status: v.union(v.literal("active"), v.literal("pending")),
    invitedByBetterAuthUserId: v.optional(v.string()),
    lastActiveAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId", "createdAt"])
    .index("by_org_email", ["orgId", "email"])
    .index("by_email", ["email"]),

  // ─────────────────────────────────────────────────────────────────────────
  // payment_methods
  // Stored display metadata for billing dashboard.
  // ─────────────────────────────────────────────────────────────────────────
  payment_methods: defineTable({
    orgId: v.id("org_profiles"),
    brand: v.string(),
    last4: v.string(),
    expMonth: v.number(),
    expYear: v.number(),
    isDefault: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_org", ["orgId", "createdAt"]),

  // ─────────────────────────────────────────────────────────────────────────
  // invoices
  // Billing history displayed in the payments dashboard.
  // ─────────────────────────────────────────────────────────────────────────
  invoices: defineTable({
    orgId: v.id("org_profiles"),
    invoiceNumber: v.string(),
    amountCents: v.number(),
    currency: v.string(),
    status: v.union(v.literal("paid"), v.literal("open"), v.literal("failed")),
    methodLabel: v.string(),
    // Plan souscrit et dates d'activation/expiration (stockés pour le PDF)
    plan: v.optional(v.union(v.literal("independant"), v.literal("organisation"), v.literal("gratuit"))),
    planActivatedAt: v.optional(v.number()),
    planExpiresAt: v.optional(v.number()),
    issuedAt: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId", "issuedAt"])
    .index("by_org_status", ["orgId", "status", "issuedAt"]),

  // ─────────────────────────────────────────────────────────────────────────
  // payment_sessions
  // Tracks MoneyFusion payment sessions initiated for plan upgrades.
  // Created when user clicks "Souscrire", updated when webhook confirms.
  // ─────────────────────────────────────────────────────────────────────────
  payment_sessions: defineTable({
    orgId: v.id("org_profiles"),
    plan: v.union(v.literal("independant"), v.literal("organisation")),
    token: v.string(),           // MoneyFusion payment token
    moneyfusionUrl: v.string(),  // Redirect URL returned by MoneyFusion
    amountCents: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("cancelled")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId", "createdAt"])
    .index("by_token", ["token"]),

  // ─────────────────────────────────────────────────────────────────────────
  // user_active_org
  // Persists the user's "active" org selection in the team switcher.
  // One row per user — upserted when they switch teams in the sidebar.
  // `getMyOrgProfile` checks this first so all dashboard pages reactively
  // reflect the selection without any changes to their own query calls.
  // ─────────────────────────────────────────────────────────────────────────
  user_active_org: defineTable({
    betterAuthUserId: v.string(),
    orgId: v.id("org_profiles"),
    updatedAt: v.number(),
  }).index("by_user", ["betterAuthUserId"]),

  // ─────────────────────────────────────────────────────────────────────────  // agent_traces
  // Selective observability for runAgentTurn.
  // A trace is only written when at least one trigger condition is met:
  //   "error"         — generateText threw an exception
  //   "slow"          — durationMs > 15 000 (15 s)
  //   "max-steps"     — finishReason === "max-steps" (hit stepCountIs(5) cap)
  //   "escalation"    — escalate_to_human tool was called
  //   "parse-failure" — model output could not be parsed as a valid reply
  // Multiple reasons are comma-joined in triggerReason (e.g. "slow,escalation").
  // ─────────────────────────────────────────────────────────────────────────────
  agent_traces: defineTable({
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    model: v.string(),
    personaKey: v.string(),
    triggerReason: v.string(), // comma-joined list of trigger codes
    status: v.union(v.literal("success"), v.literal("error")),
    inputTokens: v.optional(v.number()),
    outputTokens: v.optional(v.number()),
    totalTokens: v.optional(v.number()),
    durationMs: v.number(),
    stepCount: v.optional(v.number()),
    finishReason: v.optional(v.string()),
    lastUserMessage: v.string(), // truncated at 500 chars
    outputText: v.optional(v.string()), // truncated at 2 000 chars
    stepsJson: v.optional(v.string()), // JSON array of step summaries
    errorMessage: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_org", ["orgId"])
    .index("by_status", ["status", "createdAt"]),

  // ─────────────────────────────────────────────────────────────────────────────  // platform_admins
  // Xoli super-admin accounts. Completely separate from tenant RBAC.
  // Seeded manually via the Convex dashboard; new admins added via the
  // admin UI (addPlatformAdmin mutation, requires existing admin).
  // Every admin Convex query/mutation re-validates via requirePlatformAdmin().
  // ─────────────────────────────────────────────────────────────────────────
  platform_admins: defineTable({
    betterAuthUserId: v.string(),
    email: v.string(),
    addedByBetterAuthUserId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user_id", ["betterAuthUserId"])
    .index("by_email", ["email"]),
});
