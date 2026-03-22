import { internalAction, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { generateText, tool, stepCountIs } from "ai";
import type { ModelMessage, AssistantContent, ToolContent } from "@ai-sdk/provider-utils";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { buildSystemPrompt } from "../lib/system-prompt";
import { getPersona, DEFAULT_PERSONA_KEY } from "../lib/agent-personas";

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
        enabledFlows.push({
          id: fc.flowId,
          name: flow.name,
          description: flow.description,
          whenToUse: flow.whenToUse,
          wabaFlowId: flow.wabaFlowId,
        });
      }
    }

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
      subject: args.subject ?? `Escalation: ${args.reason}`,
      status: "open",
      priority: "normal",
      source: "agent_escalation",
      tags: [],
      notes: args.reason,
      createdAt: now,
      updatedAt: now,
    });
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
      agentSummary: args.facts,
      agentSummaryUpdatedAt: now,
      updatedAt: now,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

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
    console.info(`[agent] All guard checks passed. org=${args.orgId}, persona=${persona.key}, maxTurns=${maxTurns}, model=gemini-2.5-flash, historyRows=${recentRows.length}, flows=${enabledFlows.length}, usingDefaults=${!agentConfig}`);

    // ── 3. Build message history ─────────────────────────────────────────────
    const history = rowsToMessages(recentRows);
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
      send_message: tool({
        description:
          "Send a WhatsApp text message to the customer. Supports optional header, footer, and URL button links.",
        inputSchema: z.object({
          body: z.string().describe("Main message body text"),
          header: z.string().optional().describe("Optional header line (short, bold text)"),
          footer: z.string().optional().describe("Optional footer line (small text below body)"),
          buttons: z
            .array(
              z.object({
                title: z.string().describe("Button label (max 20 chars)"),
                url: z.string().url().describe("URL to open when button is tapped"),
              }),
            )
            .max(3)
            .optional()
            .describe("Up to 3 URL buttons"),
        }),
        execute: async ({ body, header, footer, buttons }) => {
          const btnPayload =
            buttons && buttons.length > 0
              ? { type: "url" as const, title: buttons[0].title, url: buttons[0].url }
              : undefined;
          const result = await sendToMicroservice({
            type: "text",
            to: customerTo,
            text: body,
            header,
            footer,
            buttons: btnPayload,
          });
          if (result.success && result.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId,
              conversationId: args.conversationId,
              contactId: conversation.contactId,
              waMessageId: result.message_id,
              type: "text",
              text: body,
            });
          }
          return result;
        },
      }),

      send_location: tool({
        description: "Send a geographic location pin to the customer.",
        inputSchema: z.object({
          latitude: z.number(),
          longitude: z.number(),
          name: z.string().optional().describe("Location name (e.g. store name)"),
          address: z.string().optional().describe("Street address"),
        }),
        execute: async ({ latitude, longitude, name, address }) => {
          const result = await sendToMicroservice({
            type: "location",
            to: customerTo,
            latitude,
            longitude,
            name,
            address,
          });
          if (result.success && result.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId,
              conversationId: args.conversationId,
              contactId: conversation.contactId,
              waMessageId: result.message_id,
              type: "location",
              locationLatitude: latitude,
              locationLongitude: longitude,
              locationName: name,
              locationAddress: address,
            });
          }
          return result;
        },
      }),

      send_contact: tool({
        description: "Send a contact card (vCard) to the customer.",
        inputSchema: z.object({
          name: z.string().describe("Full display name"),
          phone: z.string().describe("Phone number with country code"),
          email: z.string().optional(),
          company: z.string().optional(),
        }),
        execute: async ({ name, phone, email, company }) => {
          const contactCard = {
            name: {
              formatted_name: name,
              first_name: name.split(" ")[0],
              last_name: name.split(" ").slice(1).join(" ") || undefined,
            },
            phones: [{ phone }],
            emails: email ? [{ email }] : [],
            urls: company ? [{ url: company, type: "WORK" }] : [],
          };
          const result = await sendToMicroservice({
            type: "contact",
            to: customerTo,
            contact: contactCard,
          });
          if (result.success && result.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId,
              conversationId: args.conversationId,
              contactId: conversation.contactId,
              waMessageId: result.message_id,
              type: "contact",
              sharedContactsJson: JSON.stringify([contactCard]),
            });
          }
          return result;
        },
      }),

      send_flow: tool({
        description:
          "Send an interactive WhatsApp Flow to the customer. Only use flowIds from [AVAILABLE FLOWS] in the system prompt.",
        inputSchema: z.object({
          flowId: z
            .string()
            .describe("The Convex flowId from [AVAILABLE FLOWS] (e.g. \"jx7abc123...\")"),
          buttonTitle: z
            .string()
            .optional()
            .default("Open")
            .describe("CTA button label shown to the customer (max 20 chars)"),
          body: z.string().optional().describe("Message body shown above the flow button"),
        }),
        execute: async ({ flowId, buttonTitle, body }) => {
          const flow = enabledFlows.find((f) => f.id === flowId);
          if (!flow?.wabaFlowId) {
            return { success: false, error: "Flow not found or missing WhatsApp flow ID" };
          }
          const flowBody = body ?? flow.description ?? flow.name;
          const result = await sendToMicroservice({
            type: "text",
            to: customerTo,
            text: flowBody,
            buttons: {
              type: "flow",
              title: buttonTitle ?? "Open",
              flow_id: flow.wabaFlowId,
            },
          });
          if (result.success && result.message_id) {
            await ctx.runMutation(internal.agent.recordOutboundMessage, {
              orgId: args.orgId,
              conversationId: args.conversationId,
              contactId: conversation.contactId,
              waMessageId: result.message_id,
              type: "text",
              text: flowBody,
            });
          }
          return result;
        },
      }),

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
          return { success: true, escalated: true };
        },
      }),

      update_memory: tool({
        description:
          "Persist important facts about the customer to long-term memory. Call this when you learn something meaningful (name, language preference, past issues, product interests).",
        inputSchema: z.object({
          facts: z.string().describe("Concise summary of key customer facts to remember"),
        }),
        execute: async ({ facts }) => {
          await ctx.runMutation(internal.agent.updateAgentMemory, {
            conversationId: args.conversationId,
            facts,
          });
          return { success: true };
        },
      }),
    };

    // ── 6. Add file_search if org has a KB store ─────────────────────────────
    const google = createGoogleGenerativeAI({ apiKey });
    const model = google("gemini-2.5-flash");

    const allTools =
      org.googleFileSearchStoreId
        ? {
            ...tools,
            file_search: google.tools.fileSearch({
              fileSearchStoreNames: [org.googleFileSearchStoreId],
            }),
          }
        : tools;

    // ── 7. Run the agent loop ────────────────────────────────────────────────
    console.info(`[agent] Calling Gemini with ${allMessages.length} message(s)...`);
    let result;
    try {
      result = await generateText({
        model,
        system,
        messages: allMessages,
        tools: allTools,
        stopWhen: stepCountIs(5),
      });
      console.info(`[agent] Gemini responded: ${result.response.messages.length} response message(s), finishReason=${result.finishReason}`);
    } catch (e) {
      console.error("[agent] Gemini generateText failed:", e);
      return;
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

    console.info(`[agent] runAgentTurn completed successfully for conversation=${args.conversationId}`);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getAgentConfig — public query for the dashboard settings page
// ─────────────────────────────────────────────────────────────────────────────
export const getAgentConfig = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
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
