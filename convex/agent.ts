import { internalAction, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { generateText, tool, stepCountIs } from "ai";
import type { ModelMessage, AssistantContent, ToolContent } from "@ai-sdk/provider-utils";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { buildSystemPrompt } from "../lib/system-prompt";
import { getPersona, DEFAULT_PERSONA_KEY } from "../lib/agent-personas";
import { requireRole, requireOrgAccess } from "./rbac";

// ─────────────────────────────────────────────────────────────────────────────
// Platform defaults
// Applied when no agent_configs row or no platform_agent_settings row exists.
// ─────────────────────────────────────────────────────────────────────────────
const DEFAULT_AGENT_CONFIG = {
  agentEnabled: true,
  agentPersona: DEFAULT_PERSONA_KEY as string,
  customInstructions: undefined as string | undefined,
};

const DEFAULT_PLATFORM_SETTINGS = {
  maxTurnsBeforeEscalation: 10,
  escalationConfidenceThreshold: 0.3,
};

const WINDOW = 15;
const MAX_AGENT_SUMMARY_LENGTH = 1000;

// ─────────────────────────────────────────────────────────────────────────────
// getAgentContext — load everything the agent needs in one query
// ─────────────────────────────────────────────────────────────────────────────
export const getAgentContext = internalQuery({
  args: {
    conversationId: v.id("conversations"),
    orgId: v.id("org_profiles"),
  },
  handler: async (ctx, args) => {
    const [org, conversation] = await Promise.all([
      ctx.db.get(args.orgId),
      ctx.db.get(args.conversationId),
    ]);
    if (!org || !conversation) return null;

    const [agentConfig, waConfig, contact, platformSettings] = await Promise.all([
      ctx.db
        .query("agent_configs")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .first(),
      ctx.db
        .query("whatsapp_configs")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .first(),
      ctx.db.get(conversation.contactId),
      ctx.db.query("platform_agent_settings").first(),
    ]);

    // Last WINDOW context messages (chronological)
    const recentRows = await ctx.db
      .query("agent_context_messages")
      .withIndex("by_conversation_turn", (q) =>
        q.eq("conversationId", args.conversationId),
      )
      .order("desc")
      .take(WINDOW);
    recentRows.reverse();

    const lastTurnIndex = recentRows[recentRows.length - 1]?.turnIndex ?? -1;

    // Enabled flows for this org (org_config.enabled + flow.isPublished + flow.agentEnabled)
    const flowConfigs = await ctx.db
      .query("org_flow_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .filter((q) => q.eq(q.field("enabled"), true))
      .collect();

    const enabledFlows: {
      id: string;
      name: string;
      description?: string;
      whenToUse?: string;
      wabaFlowId?: string;
    }[] = [];
    for (const fc of flowConfigs) {
      const flow = await ctx.db.get(fc.flowId);
      if (flow && flow.isPublished && flow.agentEnabled) {
        const wabaFlowId = fc.wabaFlowId ?? flow.wabaFlowId;
        if (!wabaFlowId) {
          // Drop flows with no wabaFlowId — they cannot be sent. Log so operators can diagnose.
          console.warn(
            `[agent:flows] Flow "${flow.name}" (${fc.flowId}) is enabled + published + agentEnabled=true ` +
            `but has no wabaFlowId. It will NOT be shown to the agent. ` +
            `Go to Admin > Flows and activate it (submit to Meta) to assign a wabaFlowId.`
          );
          continue;
        }
        enabledFlows.push({
          id: fc.flowId,
          name: flow.name,
          description: flow.description,
          whenToUse: flow.whenToUse,
          wabaFlowId,
        });
      }
    }
    console.info(
      `[agent:flows] enabledFlows for org=${args.orgId}: [${
        enabledFlows.map((f) => `${f.name}(wabaId=${f.wabaFlowId})`).join(", ") || "none"
      }]`
    );

    return {
      org,
      agentConfig,
      platformSettings,
      conversation,
      contact,
      waConfig,
      recentRows,
      enabledFlows,
      nextTurnIndex: lastTurnIndex + 1,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// appendMessages — persist a batch of new agent context messages
// ─────────────────────────────────────────────────────────────────────────────
export const appendMessages = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    messages: v.array(
      v.object({
        role: v.union(
          v.literal("user"),
          v.literal("assistant"),
          v.literal("tool"),
        ),
        turnIndex: v.number(),
        textContent: v.optional(v.string()),
        assistantTextContent: v.optional(v.string()),
        toolCallsJson: v.optional(v.string()),
        toolCallId: v.optional(v.string()),
        toolName: v.optional(v.string()),
        toolResultJson: v.optional(v.string()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    for (const msg of args.messages) {
      await ctx.db.insert("agent_context_messages", {
        orgId: args.orgId,
        conversationId: args.conversationId,
        turnIndex: msg.turnIndex,
        role: msg.role,
        textContent: msg.textContent,
        assistantTextContent: msg.assistantTextContent,
        toolCallsJson: msg.toolCallsJson,
        toolCallId: msg.toolCallId,
        toolName: msg.toolName,
        toolResultJson: msg.toolResultJson,
        createdAt: now,
      });
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// pruneOldMessages — delete rows beyond the sliding window
// ─────────────────────────────────────────────────────────────────────────────
export const pruneOldMessages = internalMutation({
  args: {
    conversationId: v.id("conversations"),
    keepBelowTurnIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const old = await ctx.db
      .query("agent_context_messages")
      .withIndex("by_conversation_turn", (q) =>
        q.eq("conversationId", args.conversationId),
      )
      .filter((q) => q.lt(q.field("turnIndex"), args.keepBelowTurnIndex))
      .collect();
    for (const row of old) {
      await ctx.db.delete(row._id);
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// insertTicket — shared helper: insert a ticket row (used by markEscalated + createTicket)
//
// Defensive: subject/notes/priority/source go through tickets.ts safe helpers
// so unknown enum values, oversized strings, or stray nulls can never cause the
// insert to throw. A ticket must always land in the DB.
// ─────────────────────────────────────────────────────────────────────────────
import { safeString, safePriority, safeSource } from "./tickets";

export const insertTicket = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    subject: v.string(),
    notes: v.optional(v.string()),
    priority: v.union(v.literal("low"), v.literal("normal"), v.literal("high"), v.literal("urgent")),
    source: v.union(v.literal("agent_escalation"), v.literal("agent_request"), v.literal("flow_completion"), v.literal("manual")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.insert("tickets", {
      orgId: args.orgId,
      conversationId: args.conversationId,
      contactId: args.contactId,
      subject: safeString(args.subject, 200) ?? "Demande sans sujet",
      status: "open",
      priority: safePriority(args.priority),
      source: safeSource(args.source),
      tags: [],
      notes: safeString(args.notes, 4000),
      createdAt: now,
      updatedAt: now,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// markEscalated — patch conversation + create support ticket
// ─────────────────────────────────────────────────────────────────────────────
export const markEscalated = internalMutation({
  args: {
    conversationId: v.id("conversations"),
    orgId: v.id("org_profiles"),
    contactId: v.id("contacts"),
    reason: v.string(),
    subject: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.conversationId, {
      aiPaused: true,
      status: "human",
      updatedAt: now,
    });
    await ctx.db.insert("tickets", {
      orgId: args.orgId,
      conversationId: args.conversationId,
      contactId: args.contactId,
      subject:
        safeString(args.subject, 200) ??
        safeString(`Escalade: ${args.reason}`, 200) ??
        "Escalade",
      status: "open",
      priority: "normal",
      source: "agent_escalation",
      tags: [],
      notes: safeString(args.reason, 4000),
      createdAt: now,
      updatedAt: now,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// resolveCitations
// Map a set of Gemini grounding chunk URIs (each is a Document resource name
// "fileSearchStores/{store}/documents/{doc}") back to our kb_documents rows.
// Scoped to the org so a malformed payload can never leak another org's docs.
// ─────────────────────────────────────────────────────────────────────────────
export const resolveCitations = internalQuery({
  args: {
    orgId: v.id("org_profiles"),
    uris: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.uris.length === 0) return [];
    const wanted = new Set(args.uris);
    const docs = await ctx.db
      .query("kb_documents")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();
    const out: Id<"kb_documents">[] = [];
    for (const d of docs) {
      if (d.googleFileId && wanted.has(d.googleFileId)) out.push(d._id);
    }
    return out;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// recordOutboundMessage — persist agent's outbound message to the messages table
// Also updates the conversation preview so the dashboard stays in sync.
// ─────────────────────────────────────────────────────────────────────────────
export const recordOutboundMessage = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    waMessageId: v.string(),
    type: v.string(),
    text: v.optional(v.string()),
    locationLatitude: v.optional(v.number()),
    locationLongitude: v.optional(v.number()),
    locationName: v.optional(v.string()),
    locationAddress: v.optional(v.string()),
    sharedContactsJson: v.optional(v.string()),
    citedDocIds: v.optional(v.array(v.id("kb_documents"))),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    await ctx.db.insert("messages", {
      orgId: args.orgId,
      conversationId: args.conversationId,
      contactId: args.contactId,
      waMessageId: args.waMessageId,
      direction: "outbound",
      type: args.type,
      text: args.text,
      locationLatitude: args.locationLatitude,
      locationLongitude: args.locationLongitude,
      locationName: args.locationName,
      locationAddress: args.locationAddress,
      sharedContactsJson: args.sharedContactsJson,
      citedDocIds: args.citedDocIds && args.citedDocIds.length > 0 ? args.citedDocIds : undefined,
      status: "sent",
      sentByAgent: true,
      waTimestamp: now,
      sentAt: now,
      createdAt: now,
    });

    // Build a short preview for the conversation list
    let preview = args.text?.slice(0, 100);
    if (!preview) {
      const labels: Record<string, string> = {
        location: "📍 Position envoyée",
        contact: "👤 Contact envoyé",
      };
      preview = labels[args.type] ?? `[${args.type}]`;
    }

    await ctx.db.patch(args.conversationId, {
      lastMessageAt: now,
      lastMessagePreview: preview,
      unreadCount: 0,
      updatedAt: now,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// summarizeAndPersistMemory — deferred action: asks Gemini to produce an updated
// customer fact summary and persists it. Scheduled fire-and-forget AFTER the
// agent reply is already sent to the customer, so it never delays responses.
// ─────────────────────────────────────────────────────────────────────────────
export const summarizeAndPersistMemory = internalAction({
  args: {
    conversationId: v.id("conversations"),
    orgId: v.id("org_profiles"),
    lastUserText: v.string(),
    previousSummary: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) return;
    const google = createGoogleGenerativeAI({ apiKey });
    const model = google("gemini-2.0-flash-lite");
    const existing = args.previousSummary ?? "";
    const prompt = [
      existing
        ? `Current customer fact summary:\n${existing}\n\n`
        : "",
      `New message from customer: "${args.lastUserText.slice(0, 500)}"\n\n`,
      `Update the bullet-point fact summary to reflect any new important facts (name, preferences, past issues, product interests). `,
      `Remove outdated or irrelevant bullets. Keep total under ${MAX_AGENT_SUMMARY_LENGTH} characters. `,
      `If nothing new is worth recording, return the string UNCHANGED exactly. `,
      `Return ONLY the updated summary text, no preamble.`,
    ].join("");
    let updated: string;
    try {
      const r = await generateText({ model, prompt, maxOutputTokens: 256 });
      updated = r.text.trim();
    } catch (e) {
      console.warn("[agent:memory] summarizeAndPersistMemory failed:", e);
      return;
    }
    if (updated === "UNCHANGED" || updated === existing) return;
    await ctx.runMutation(internal.agent.updateAgentMemory, {
      conversationId: args.conversationId,
      facts: updated,
    });
    console.info(`[agent:memory] Persisted updated memory for conversation=${args.conversationId}`);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// updateAgentMemory — persist long-term facts to conversation.agentSummary
// ─────────────────────────────────────────────────────────────────────────────
export const updateAgentMemory = internalMutation({
  args: {
    conversationId: v.id("conversations"),
    facts: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.conversationId, {
      agentSummary: args.facts.slice(0, MAX_AGENT_SUMMARY_LENGTH),
      agentSummaryUpdatedAt: now,
      updatedAt: now,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// saveAgentTrace — persist a selective observability record for runAgentTurn
// Only called when a trigger condition is met (error, slow, max-steps, etc.)
// ─────────────────────────────────────────────────────────────────────────────
export const saveAgentTrace = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    conversationId: v.id("conversations"),
    contactId: v.id("contacts"),
    model: v.string(),
    personaKey: v.string(),
    triggerReason: v.string(),
    status: v.union(v.literal("success"), v.literal("error")),
    inputTokens: v.optional(v.number()),
    outputTokens: v.optional(v.number()),
    totalTokens: v.optional(v.number()),
    durationMs: v.number(),
    stepCount: v.optional(v.number()),
    finishReason: v.optional(v.string()),
    lastUserMessage: v.string(),
    outputText: v.optional(v.string()),
    stepsJson: v.optional(v.string()),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("agent_traces", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// MessageItem — one element of the structured reply array (max 2 items)
// ─────────────────────────────────────────────────────────────────────────────
const MessageItem = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text"),
    body: z.string().describe("Message text (use WhatsApp formatting: *bold*, _italic_, ~strike~, ```code```, > quote, - bullets, 1. numbered)"),
    header: z.string().optional().describe("Bold line above body"),
    footer: z.string().optional().describe("Small line below body"),
    buttons: z
      .array(z.object({ title: z.string(), url: z.string() }))
      .max(3)
      .optional()
      .describe("URL buttons"),
  }),
  z.object({
    type: z.literal("location"),
    latitude: z.number(),
    longitude: z.number(),
    name: z.string().optional(),
    address: z.string().optional(),
  }),
  z.object({
    type: z.literal("contact"),
    displayName: z.string(),
    phone: z.string(),
    email: z.string().optional(),
    company: z.string().optional(),
  }),
  z.object({
    type: z.literal("flow"),
    flowId: z.string(),
    body: z.string().optional(),
    buttonTitle: z.string().optional(),
  }),
]);

type StoredRow = {
  role: "user" | "assistant" | "tool";
  textContent?: string;
  assistantTextContent?: string;
  toolCallsJson?: string;
  toolCallId?: string;
  toolName?: string;
  toolResultJson?: string;
};

function rowsToMessages(rows: StoredRow[]): ModelMessage[] {
  return rows.map((row): ModelMessage => {
    if (row.role === "user") {
      return { role: "user", content: row.textContent ?? "" };
    }
    if (row.role === "assistant") {
      if (row.toolCallsJson) {
        const calls: { id: string; name: string; args: unknown }[] = JSON.parse(
          row.toolCallsJson,
        );
        const content: AssistantContent = [];
        if (row.assistantTextContent) {
          content.push({ type: "text", text: row.assistantTextContent });
        }
        for (const c of calls) {
          content.push({
            type: "tool-call",
            toolCallId: c.id,
            toolName: c.name,
            input: c.args,
          });
        }
        return { role: "assistant", content };
      }
      return { role: "assistant", content: row.assistantTextContent ?? "" };
    }
    // role === "tool"
    const content: ToolContent = [
      {
        type: "tool-result",
        toolCallId: row.toolCallId!,
        toolName: row.toolName!,
        output: JSON.parse(row.toolResultJson ?? "null"),
      },
    ];
    return { role: "tool", content };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// runAgentTurn — main AI agent action
// ─────────────────────────────────────────────────────────────────────────────
export const runAgentTurn = internalAction({
  args: {
    conversationId: v.id("conversations"),
    orgId: v.id("org_profiles"),
    /** Text content of the new user message (from the inbound webhook). */
    userText: v.string(),
    /** WhatsApp message ID of the inbound message — used for typing indicator. */
    waMessageId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.info(`[agent] runAgentTurn started: conversation=${args.conversationId}, org=${args.orgId}`);
    console.info(`[agent] User message: "${args.userText.slice(0, 200)}"`);

    // ── 1. Load context ───────────────────────────────────────────────
    const context = await ctx.runQuery(internal.agent.getAgentContext, {
      conversationId: args.conversationId,
      orgId: args.orgId,
    });

    if (!context) {
      console.error(`[agent] getAgentContext returned null — org or conversation not found. org=${args.orgId}, conversation=${args.conversationId}`);
      return;
    }

    const { org, agentConfig, platformSettings, conversation, contact, waConfig, recentRows, enabledFlows, nextTurnIndex } =
      context;

    // Effective config: fall back to defaults when no DB record exists
    const effectiveEnabled = agentConfig?.agentEnabled ?? DEFAULT_AGENT_CONFIG.agentEnabled;
    const effectivePersonaKey = agentConfig?.agentPersona ?? DEFAULT_AGENT_CONFIG.agentPersona;
    const effectiveCustomInstructions = agentConfig?.customInstructions ?? DEFAULT_AGENT_CONFIG.customInstructions;
    const maxTurns = platformSettings?.maxTurnsBeforeEscalation ?? DEFAULT_PLATFORM_SETTINGS.maxTurnsBeforeEscalation;

    // ── 2. Guard conditions ──────────────────────────────────────────────────
    if (!effectiveEnabled) {
      console.warn(`[agent] Agent is disabled for org=${args.orgId} (agentConfig ${agentConfig ? "has agentEnabled=false" : "not found — using defaults was enabled but overridden"}). Aborting.`);
      return;
    }
    if (conversation.aiPaused) {
      console.info(`[agent] AI is paused for conversation=${args.conversationId}. Aborting.`);
      return;
    }
    if (!waConfig) {
      console.error(`[agent] No whatsapp_configs found for org=${args.orgId}. Cannot send replies. Aborting.`);
      return;
    }

    const microserviceUrl = process.env.WABA_MICROSERVICE_URL;
    const internalSecret = process.env.WABA_INTERNAL_SECRET;
    if (!microserviceUrl || !internalSecret) {
      console.error(`[agent] Missing env vars: WABA_MICROSERVICE_URL=${microserviceUrl ? "set" : "MISSING"}, WABA_INTERNAL_SECRET=${internalSecret ? "set" : "MISSING"}. Aborting.`);
      return;
    }

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      console.error("[agent] GOOGLE_GENERATIVE_AI_API_KEY env var is not set. Cannot run AI. Aborting.");
      return;
    }

    const persona = getPersona(effectivePersonaKey);
    console.info(`[agent] All guard checks passed. org=${args.orgId}, persona=${persona.key}, maxTurns=${maxTurns}, model=gemini-3.1-flash-lite-preview, historyRows=${recentRows.length}, flows=${enabledFlows.length}, usingDefaults=${!agentConfig}`);

    // ── 2b. Typing indicator (fire-and-forget — auto-expires after 25 s or on reply) ──
    if (args.waMessageId) {
      fetch(`${microserviceUrl}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Internal-Secret": internalSecret },
        body: JSON.stringify({
          phone_id: waConfig.phoneId,
          access_token: waConfig.accessToken,
          message: { type: "indicate_typing", message_id: args.waMessageId },
        }),
      }).catch((e) => console.warn("[agent] Failed to send typing indicator:", e));
    }

    // ── 3. Build message history ─────────────────────────────────────────────
    const rawHistory = rowsToMessages(recentRows);

    // Gemini requires the history to start on a user turn (or be empty).
    // The WINDOW=15 slice can land in the middle of a tool-call/tool-result pair,
    // leaving an orphaned assistant(tool-call) or tool-result at position 0.
    // Strip everything before the first user message to guarantee a valid sequence.
    const firstUserIdx = rawHistory.findIndex((m) => m.role === "user");
    const history = firstUserIdx > 0
      ? rawHistory.slice(firstUserIdx)
      : rawHistory;
    if (firstUserIdx > 0) {
      console.warn(
        `[agent] Trimmed ${firstUserIdx} leading non-user message(s) from history ` +
        `to avoid Gemini turn-order error (window sliced mid-sequence).`
      );
    }

    // Append the new inbound user message
    const allMessages: ModelMessage[] = [
      ...history,
      { role: "user", content: args.userText },
    ];

    // ── 4. Build system prompt ───────────────────────────────────────────────
    const system = buildSystemPrompt({
      org: {
        name: org.name,
        description: org.description,
        industry: org.industry,
        language: org.language,
        supportHours: org.supportHours,
      },
      agentConfig: {
        agentPersona: effectivePersonaKey,
        customInstructions: effectiveCustomInstructions,
      },
      maxTurnsBeforeEscalation: maxTurns,
      enabledFlows,
      agentSummary: conversation.agentSummary,
      contactName: contact?.name ?? undefined,
      hasKnowledgeBase: !!org.googleFileSearchStoreId,
    });

    // ── 5. Define tools ──────────────────────────────────────────────────────
    const customerTo = contact?.waId ?? "";
    let agentEscalationTriggered = false;
    let agentTicketCreated = false;

    const sendToMicroservice = async (payload: object) => {
      console.info(`[agent:send] Sending to microservice: type=${(payload as any).type}, to=${(payload as any).to}`);
      const res = await fetch(`${microserviceUrl}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Secret": internalSecret,
        },
        body: JSON.stringify({
          phone_id: waConfig.phoneId,
          access_token: waConfig.accessToken,
          message: payload,
        }),
      });
      if (!res.ok) {
        const err = await res.text();
        console.error(`[agent:send] Microservice error ${res.status}: ${err}`);
        return { success: false, error: err };
      }
      const data = await res.json();
      console.info(`[agent:send] Message sent successfully: wa_message_id=${data.message_id}`);
      return { success: true, message_id: data.message_id };
    };

    const tools = {
      escalate_to_human: tool({
        description:
          "Escalate the conversation to a human support agent. Use when the issue is too complex, the customer requests a human, or after reaching the max turn limit.",
        inputSchema: z.object({
          reason: z.string().describe("Brief explanation of why escalating"),
          subject: z.string().optional().describe("Ticket subject line"),
        }),
        execute: async ({ reason, subject }) => {
          await ctx.runMutation(internal.agent.markEscalated, {
            conversationId: args.conversationId,
            orgId: args.orgId,
            contactId: conversation.contactId,
            reason,
            subject,
          });
          agentEscalationTriggered = true;
          return { success: true, escalated: true };
        },
      }),

      create_ticket: tool({
        description:
          "Create a support ticket that a human agent will review later. Use this when the customer reports a problem, requests a callback, asks for a refund, or describes an issue that needs follow-up — while you CONTINUE to assist the customer. This does NOT pause the conversation or hand off to a human. IMPORTANT: Only tell the customer a ticket has been created AFTER calling this tool in the same turn.",
        inputSchema: z.object({
          subject: z.string().describe("Short descriptive ticket subject (max 120 chars)"),
          summary: z.string().optional().describe("Brief description of the issue or request"),
          priority: z.enum(["low", "normal", "high", "urgent"]).default("normal").describe("Ticket priority"),
        }),
        execute: async ({ subject, summary, priority }) => {
          await ctx.runMutation(internal.agent.insertTicket, {
            orgId: args.orgId,
            conversationId: args.conversationId,
            contactId: conversation.contactId,
            subject: subject.slice(0, 120),
            notes: summary,
            priority,
            source: "agent_request",
          });
          agentTicketCreated = true;
          console.info(`[agent:ticket] Ticket created: subject="${subject}", priority=${priority}`);
          return { success: true, ticketCreated: true };
        },
      }),
    };

    // ── 6. Build model + tools (file_search included when org has KB) ────────
    const google = createGoogleGenerativeAI({ apiKey });
    const model = google("gemini-3.1-flash-lite-preview");

    // Build a metadataFilter (AIP-160 syntax) that excludes any docs the user
    // has soft-disabled from the dashboard. Disabled docs stay in the store,
    // and the filter only kicks in on retrieval. We use an exclusion list
    // because that's a one-time read; the alternative (inclusion list) would
    // grow unbounded with the doc count and exceed Google's filter length.
    let kbMetadataFilter: string | undefined;
    if (org.googleFileSearchStoreId) {
      const { disabled } = await ctx.runQuery(api.kb.getActiveDocIds, {
        orgId: args.orgId,
      });
      if (disabled.length > 0) {
        // `key != "value"` joined with AND — every disabled docId must NOT match
        kbMetadataFilter = disabled
          .map((id) => `docId != "${id}"`)
          .join(" AND ");
      }
    }

    const allTools =
      org.googleFileSearchStoreId
        ? {
            ...tools,
            file_search: google.tools.fileSearch({
              fileSearchStoreNames: [org.googleFileSearchStoreId],
              ...(kbMetadataFilter ? { metadataFilter: kbMetadataFilter } : {}),
            }),
          }
        : tools;

    // ── 7. Run the agent loop ────────────────────────────────────────────────
    const agentStartTime = Date.now();
    let agentParseFailed = false;
    console.info(`[agent] Calling Gemini with ${allMessages.length} message(s)...`);
    let result;
    try {
      result = await generateText({
        model,
        system,
        messages: allMessages,
        tools: allTools,
        stopWhen: stepCountIs(5),
        maxOutputTokens: 1024,
      });
      console.info(`[agent] Gemini responded: ${result.response.messages.length} response message(s), finishReason=${result.finishReason}`);
    } catch (e) {
      console.error("[agent] Gemini generateText failed:", e);
      try {
        await ctx.runMutation(internal.agent.saveAgentTrace, {
          orgId: args.orgId,
          conversationId: args.conversationId,
          contactId: conversation.contactId,
          model: "gemini-3.1-flash-lite-preview",
          personaKey: effectivePersonaKey,
          triggerReason: "error",
          status: "error",
          durationMs: Date.now() - agentStartTime,
          lastUserMessage: args.userText.slice(0, 500),
          errorMessage: e instanceof Error ? e.message : String(e),
        });
      } catch (traceErr) {
        console.warn("[agent] Failed to save error trace:", traceErr);
      }
      return;
    }

    // ── 7a. Log tool call summary for observability ───────────────────────────
    {
      const allToolCalls = (result.steps ?? []).flatMap((s: any) =>
        (s.toolCalls ?? []).map((tc: any) => tc.toolName ?? tc.name)
      );
      if (allToolCalls.length > 0) {
        console.info(`[agent] Tool calls this turn: ${allToolCalls.join(", ")}`);
      }
      console.info(`[agent] finishReason=${result.finishReason}, steps=${result.steps?.length ?? 0}, escalated=${agentEscalationTriggered}, ticketCreated=${agentTicketCreated}`);
    }

    // ── 7b. Parse text output as JSON array and send messages (max 2) ────────
    let messages: z.infer<typeof MessageItem>[] | null = null;
    try {
      // Gemini may wrap JSON in markdown code fences — strip them
      const raw = result.text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      messages = arr.map((item: unknown) => MessageItem.parse(item));
    } catch (e) {
      console.error("[agent] Failed to parse structured reply from model text:", result.text, e);
    }
    // ── 7b-bis. Resolve file_search citations to our kb_documents IDs ────────
    // The Gemini grounding payload lives at
    //   result.providerMetadata.google.groundingMetadata.groundingChunks[].retrievedContext.uri
    // and each uri matches the Document resource name we persisted as
    // kb_documents.googleFileId on import. We dedupe across steps and map
    // through a single internal query so the text-message inserts below can
    // store them on the row without an extra round-trip per message.
    let citedDocIds: Id<"kb_documents">[] = [];
    try {
      const uris = new Set<string>();
      const collectFromMeta = (meta: unknown) => {
        const chunks = (meta as { groundingMetadata?: { groundingChunks?: Array<{ retrievedContext?: { uri?: string | null } | null }> } })
          ?.groundingMetadata?.groundingChunks;
        if (!Array.isArray(chunks)) return;
        for (const c of chunks) {
          const u = c?.retrievedContext?.uri;
          if (u && typeof u === "string") uris.add(u);
        }
      };
      // The provider attaches metadata both on the top-level result and per step.
      collectFromMeta((result.providerMetadata as Record<string, unknown> | undefined)?.google);
      for (const step of result.steps ?? []) {
        collectFromMeta((step.providerMetadata as Record<string, unknown> | undefined)?.google);
      }
      if (uris.size > 0) {
        citedDocIds = await ctx.runQuery(internal.agent.resolveCitations, {
          orgId: args.orgId,
          uris: Array.from(uris),
        });
        if (citedDocIds.length > 0) {
          console.info(`[agent] file_search citations resolved: ${citedDocIds.length} doc(s) from ${uris.size} chunk uri(s)`);
        }
      }
    } catch (e) {
      console.warn("[agent] Failed to resolve file_search citations:", e);
    }

    if (!messages || messages.length === 0) {
      console.error(`[agent] Structured output empty — no reply sent.`);
      agentParseFailed = true;
    } else {
      // Safety cap: never send more than 2 messages
      const toSend = messages.slice(0, 2);
      console.info(`[agent] Sending ${toSend.length} message(s) to customer.`);

      for (const msg of toSend) {
        if (msg.type === "text") {
          const btn =
            msg.buttons && msg.buttons.length > 0
              ? { type: "url" as const, title: msg.buttons[0].title, url: msg.buttons[0].url }
              : undefined;
          const sr = await sendToMicroservice({
            type: "text", to: customerTo, text: msg.body,
            header: msg.header, footer: msg.footer, buttons: btn,
          });
          if (sr.success && sr.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId, conversationId: args.conversationId,
              contactId: conversation.contactId, waMessageId: sr.message_id,
              type: "text", text: msg.body,
              citedDocIds: citedDocIds.length > 0 ? citedDocIds : undefined,
            });
          } else { console.error(`[agent] text send failed: ${sr.error}`); }

        } else if (msg.type === "location") {
          const sr = await sendToMicroservice({
            type: "location", to: customerTo,
            latitude: msg.latitude, longitude: msg.longitude,
            name: msg.name, address: msg.address,
          });
          if (sr.success && sr.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId, conversationId: args.conversationId,
              contactId: conversation.contactId, waMessageId: sr.message_id,
              type: "location",
              locationLatitude: msg.latitude, locationLongitude: msg.longitude,
              locationName: msg.name, locationAddress: msg.address,
            });
          } else { console.error(`[agent] location send failed: ${sr.error}`); }

        } else if (msg.type === "contact") {
          const card = {
            name: {
              formatted_name: msg.displayName,
              first_name: msg.displayName.split(" ")[0],
              last_name: msg.displayName.split(" ").slice(1).join(" ") || undefined,
            },
            phones: [{ phone: msg.phone }],
            emails: msg.email ? [{ email: msg.email }] : [],
            urls: msg.company ? [{ url: msg.company, type: "WORK" }] : [],
          };
          const sr = await sendToMicroservice({ type: "contact", to: customerTo, contact: card });
          if (sr.success && sr.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId, conversationId: args.conversationId,
              contactId: conversation.contactId, waMessageId: sr.message_id,
              type: "contact", sharedContactsJson: JSON.stringify([card]),
            });
          } else { console.error(`[agent] contact send failed: ${sr.error}`); }

        } else if (msg.type === "flow") {
          const flow = enabledFlows.find((f: { id: string; wabaFlowId?: string; description?: string; name: string }) => f.id === msg.flowId);
          if (!flow) {
            console.error(`[agent] Flow ${msg.flowId} not found in enabledFlows. Available: ${enabledFlows.map((f: { id: string; name: string }) => f.id).join(", ")}`);
            continue;
          }
          if (!flow.wabaFlowId) {
            console.error(`[agent] Flow "${flow.name}" (${msg.flowId}) is enabled but has no wabaFlowId — it was not yet submitted to Meta. Cannot send flow button.`);
            // Fall back to escalation so the customer isn't left hanging
            await ctx.runMutation(internal.agent.markEscalated, {
              conversationId: args.conversationId,
              orgId: args.orgId,
              contactId: conversation.contactId,
              reason: `Flow "${flow.name}" is not yet submitted to Meta (missing wabaFlowId). A human agent will assist.`,
              subject: `Flow not configured: ${flow.name}`,
            });
            agentEscalationTriggered = true;
            continue;
          }
          const flowBody = msg.body ?? flow.description ?? flow.name;
          const sr = await sendToMicroservice({
            type: "text", to: customerTo, text: flowBody,
            // flow_token is set to the Convex flow _id so we can match the
            // nfm_reply completion webhook back to this exact flow record.
            buttons: { type: "flow", title: msg.buttonTitle ?? "Open", flow_id: flow.wabaFlowId, flow_token: flow.id },
          });
          if (sr.success && sr.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId, conversationId: args.conversationId,
              contactId: conversation.contactId, waMessageId: sr.message_id,
              type: "text", text: flowBody,
            });
          } else { console.error(`[agent] flow send failed: ${sr.error}`); }
        }
      }
    }

    // ── 7c. Save trace if triggered ─────────────────────────────────────────
    {
      const agentDurationMs = Date.now() - agentStartTime;
      const agentTriggerReasons: string[] = [];
      if (agentDurationMs > 15000) agentTriggerReasons.push("slow");
      if (result.finishReason === "tool-calls") agentTriggerReasons.push("max-steps");
      if (agentEscalationTriggered) agentTriggerReasons.push("escalation");
      if (agentTicketCreated) agentTriggerReasons.push("ticket-created");
      if (agentParseFailed) agentTriggerReasons.push("parse-failure");

      if (agentTriggerReasons.length > 0) {
        try {
          const agentStepsJson = JSON.stringify(
            (result.steps ?? []).map((step: any, i: number) => ({
              index: i,
              finishReason: step.finishReason,
              usage: step.usage,
              toolCalls: (step.toolCalls ?? []).map((tc: any) => ({
                name: tc.toolName ?? tc.name,
                args: tc.args ?? tc.input,
              })),
              toolResults: (step.toolResults ?? []).map((tr: any) => ({
                name: tr.toolName ?? tr.name,
                result: JSON.stringify(tr.result ?? tr.output).slice(0, 300),
              })),
            }))
          );
          await ctx.runMutation(internal.agent.saveAgentTrace, {
            orgId: args.orgId,
            conversationId: args.conversationId,
            contactId: conversation.contactId,
            model: "gemini-3.1-flash-lite-preview",
            personaKey: effectivePersonaKey,
            triggerReason: agentTriggerReasons.join(","),
            status: "success",
            inputTokens: result.usage?.inputTokens,
            outputTokens: result.usage?.outputTokens,
            totalTokens: (result.usage?.inputTokens ?? 0) + (result.usage?.outputTokens ?? 0),
            durationMs: agentDurationMs,
            stepCount: result.steps?.length,
            finishReason: result.finishReason,
            lastUserMessage: args.userText.slice(0, 500),
            outputText: result.text.slice(0, 2000),
            stepsJson: agentStepsJson,
          });
        } catch (traceErr) {
          console.warn("[agent] Failed to save agent trace:", traceErr);
        }
      }
    }

    // ── 8. Persist messages ──────────────────────────────────────────────────
    const newMessages: {
      role: "user" | "assistant" | "tool";
      turnIndex: number;
      textContent?: string;
      assistantTextContent?: string;
      toolCallsJson?: string;
      toolCallId?: string;
      toolName?: string;
      toolResultJson?: string;
    }[] = [];

    let turnIdx = nextTurnIndex;

    // Save the user message
    newMessages.push({
      role: "user",
      turnIndex: turnIdx++,
      textContent: args.userText,
    });

    // Save generated messages (assistant turns + tool results)
    for (const msg of result.response.messages) {
      if (msg.role === "assistant") {
        const content = msg.content;
        const textStr =
          typeof content === "string"
            ? content
            : content
                .filter((p): p is { type: "text"; text: string } => p.type === "text")
                .map((p) => p.text)
                .join("");
        const toolCalls =
          typeof content === "string"
            ? []
            : content.filter(
                (p): p is { type: "tool-call"; toolCallId: string; toolName: string; input: unknown } =>
                  p.type === "tool-call",
              );
        newMessages.push({
          role: "assistant",
          turnIndex: turnIdx++,
          assistantTextContent: textStr || undefined,
          toolCallsJson:
            toolCalls.length > 0
              ? JSON.stringify(
                  toolCalls.map((c) => ({ id: c.toolCallId, name: c.toolName, args: c.input })),
                )
              : undefined,
        });
      } else if (msg.role === "tool") {
        for (const part of msg.content) {
          if (part.type === "tool-result") {
            newMessages.push({
              role: "tool",
              turnIndex: turnIdx++,
              toolCallId: part.toolCallId,
              toolName: part.toolName,
              toolResultJson: JSON.stringify(part.output),
            });
          }
        }
      }
    }

    await ctx.runMutation(internal.agent.appendMessages, {
      orgId: args.orgId,
      conversationId: args.conversationId,
      messages: newMessages,
    });

    console.info(`[agent] Persisted ${newMessages.length} context message(s) for conversation=${args.conversationId}`);

    // ── 9. Prune window ──────────────────────────────────────────────────────
    const keepFrom = turnIdx - WINDOW;
    if (keepFrom > 0) {
      await ctx.runMutation(internal.agent.pruneOldMessages, {
        conversationId: args.conversationId,
        keepBelowTurnIndex: keepFrom,
      });
      console.info(`[agent] Pruned context messages below turnIndex=${keepFrom}`);
    }

    // ── 10. Schedule deferred memory update (fire-and-forget, never delays reply) ──
    await ctx.scheduler.runAfter(0, internal.agent.summarizeAndPersistMemory, {
      conversationId: args.conversationId,
      orgId: args.orgId,
      lastUserText: args.userText,
      previousSummary: conversation.agentSummary ?? undefined,
    });

    console.info(`[agent] runAgentTurn completed successfully for conversation=${args.conversationId}`);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getAgentConfig — public query for the dashboard settings page
// ─────────────────────────────────────────────────────────────────────────────
export const getAgentConfig = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    return await ctx.db
      .query("agent_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first() ?? null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// upsertAgentConfig — create or update the org's agent configuration
// ─────────────────────────────────────────────────────────────────────────────
export const upsertAgentConfig = mutation({
  args: {
    orgId: v.id("org_profiles"),
    agentEnabled: v.boolean(),
    agentPersona: v.string(),
    customInstructions: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    const now = Date.now();
    const existing = await ctx.db
      .query("agent_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        agentEnabled: args.agentEnabled,
        agentPersona: args.agentPersona,
        customInstructions: args.customInstructions,
        updatedAt: now,
      });
      console.info(`[agent:config] Updated agent config for orgId=${args.orgId}: enabled=${args.agentEnabled}, persona=${args.agentPersona}`);
    } else {
      await ctx.db.insert("agent_configs", {
        orgId: args.orgId,
        agentEnabled: args.agentEnabled,
        agentPersona: args.agentPersona,
        customInstructions: args.customInstructions,
        createdAt: now,
        updatedAt: now,
      });
      console.info(`[agent:config] Created agent config for orgId=${args.orgId}: enabled=${args.agentEnabled}, persona=${args.agentPersona}`);
    }
  },
});
