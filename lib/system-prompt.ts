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
      const parts = [`"${f.id}": ${f.name}`];
      if (f.whenToUse) parts.push(`(${f.whenToUse})`);
      return parts.join(" ");
    }).join("; ");
    p.push(`Flows: ${fl}`);
  }

  // ── Tools ─────────────────────────────────────────────────────────────────
  const tools = [
    hasKnowledgeBase ? "file_search — search KB before answering. Never invent URLs or info not in the KB. Prioritize recent documents (date-prefixed)" : null,
    "escalate_to_human — hand off when stuck or customer requests it",
    "update_memory — persist important customer facts",
  ].filter(Boolean);
  p.push(`Tools: ${tools.join("; ")}.`);

  // ── Output format ─────────────────────────────────────────────────────────
  p.push([
    "Output: JSON array of 1\u20132 message objects. Each has a \"type\" field:",
    "text{body,header?,footer?,buttons?[{title,url}]}",
    "location{latitude,longitude,name?,address?}",
    "contact{displayName,phone,email?,company?}",
    enabledFlows.length > 0 ? "flow{flowId,body?,buttonTitle?}" : null,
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
    "Call update_memory for important facts.",
    agentConfig.customInstructions,
  ].filter(Boolean);
  p.push(`Rules: ${rules.join(" ")}`);

  return p.join("\n\n");
}
