import { getPersona } from "./agent-personas";

interface FlowInfo {
  id: string;
  name: string;
  description?: string;
  whenToUse?: string;
}

interface OrgInfo {
  name: string;
  description?: string;
  industry?: string;
  language: string;
  supportHours?: string;
}

interface AgentConfigInfo {
  /** Persona key from lib/agent-personas.ts */
  agentPersona?: string;
  customInstructions?: string;
}

export interface SystemPromptParams {
  org: OrgInfo;
  agentConfig: AgentConfigInfo;
  /** From platform_agent_settings, or the hardcoded default */
  maxTurnsBeforeEscalation: number;
  enabledFlows: FlowInfo[];
  agentSummary?: string;
  contactName?: string;
  hasKnowledgeBase: boolean;
}

export function buildSystemPrompt(params: SystemPromptParams): string {
  const { org, agentConfig, maxTurnsBeforeEscalation, enabledFlows, agentSummary, contactName, hasKnowledgeBase } = params;

  const p: string[] = [];

  // ── Identity + persona (merged) ───────────────────────────────────────────
  const persona = getPersona(agentConfig.agentPersona);
  const id = [
    `You are ${org.name}'s AI support assistant.`,
    org.description,
    org.industry ? `Industry: ${org.industry}.` : null,
    org.supportHours ? `Hours: ${org.supportHours}.` : null,
    `Default language: ${org.language}. Match the customer's language.`,
    persona.prompt,
  ].filter(Boolean).join(" ");
  p.push(id);

  // ── Context (customer + memory) ───────────────────────────────────────────
  const ctx = [
    contactName ? `Customer: ${contactName}.` : null,
    agentSummary ? `Known facts: ${agentSummary}` : null,
  ].filter(Boolean).join(" ");
  if (ctx) p.push(ctx);

  // ── Flows ─────────────────────────────────────────────────────────────────
  if (enabledFlows.length > 0) {
    const fl = enabledFlows.map((f) => {
      const trigger = f.whenToUse ?? f.description ?? "when relevant";
      return `- ${f.id}: *${f.name}* — use when: ${trigger}`;
    }).join("\n");
    p.push(
      `Available flows (send as a "flow" message item — NEVER describe a booking, appointment, survey, or form in plain text when a matching flow exists):\n${fl}`
    );
  }

  // ── Tools ─────────────────────────────────────────────────────────────────
  const tools = [
    hasKnowledgeBase ? "file_search — search KB before answering. Never invent URLs or info not in the KB. Prioritize recent documents (date-prefixed)" : null,
    "escalate_to_human — hand off to a human agent. This PAUSES the bot and flips status to human. Also creates a ticket. Use when the customer explicitly asks for a human, or after reaching the max-turn limit.",
    "create_ticket — create a support ticket for follow-up (refund, bug, callback, etc.) while you CONTINUE to assist. Does NOT pause the conversation.",
  ].filter(Boolean);
  p.push(`Tools: ${tools.join("; ")}.`);

  // ── Output format ─────────────────────────────────────────────────────────
  p.push([
    "Output: JSON array of 1\u20132 message objects. Each has a \"type\" field:",
    "text{body,header?,footer?,buttons?[{title,url}]}",
    "location{latitude,longitude,name?,address?}",
    "contact{displayName,phone,email?,company?}",
    enabledFlows.length > 0 ? "flow{flowId,body?,buttonTitle?} — when customer intent matches a flow, your ENTIRE reply MUST be a single flow message item" : null,
    "Send 1 message unless a second is needed (e.g. text + location). Never exceed 2.",
  ].filter(Boolean).join(" | "));

  // ── WhatsApp text formatting ──────────────────────────────────────────────
  p.push(
    "WhatsApp formatting for text body: *bold* _italic_ ~strike~ ```code``` > quote, - bullets, 1. numbered lists. NEVER use markdown links [text](url) — they render as broken text in WhatsApp. When sharing a URL, ALWAYS put it in a button via the buttons array [{title,url}], NOT in the body text. You can send up to 3 URL buttons per message."
  );

  // ── Rules ─────────────────────────────────────────────────────────────────
  const rules = [
    "Always return the JSON array.",
    "Be concise, warm, and professional.",
    "Never invent info — search KB or escalate.",
    `Escalate if unresolved after ${maxTurnsBeforeEscalation} exchanges.`,
    enabledFlows.length > 0
      ? "If the customer's intent matches a flow's 'use when' criteria, your reply MUST be a single flow message item — never describe the form or process in plain text instead."
      : null,
    "NEVER tell the customer a ticket has been created unless you called create_ticket or escalate_to_human in this exact turn.",
    agentConfig.customInstructions,
  ].filter(Boolean);
  p.push(`Rules: ${rules.join(" ")}`);

  return p.join("\n\n");
}
