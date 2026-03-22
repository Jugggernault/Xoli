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

  const parts: string[] = [];

  // ── Identity ──────────────────────────────────────────────────────────────
  const identity = [
    `You are a helpful AI customer support assistant for ${org.name}.`,
    org.description ? `About the company: ${org.description}` : null,
    org.industry ? `Industry: ${org.industry}` : null,
    org.supportHours ? `Support hours: ${org.supportHours}` : null,
    `Your default language is ${org.language}. Always detect and match the customer's language.`,
  ]
    .filter(Boolean)
    .join("\n");
  parts.push(`[IDENTITY]\n${identity}`);

  // ── Persona ────────────────────────────────────────────────────────────────
  const persona = getPersona(agentConfig.agentPersona);
  parts.push(`[PERSONA]\n${persona.prompt}`);

  // ── Customer context ───────────────────────────────────────────────────────
  if (contactName) {
    parts.push(`[CUSTOMER]\nYou are talking to: ${contactName}`);
  }

  // ── Long-term memory ───────────────────────────────────────────────────────
  if (agentSummary) {
    parts.push(`[MEMORY — KNOWN FACTS ABOUT THIS CUSTOMER]\n${agentSummary}`);
  }

  // ── Available flows ────────────────────────────────────────────────────────
  if (enabledFlows.length > 0) {
    const flowList = enabledFlows
      .map((f) => {
        const lines = [`• ${f.name} (flowId: "${f.id}")`];
        if (f.description) lines.push(`  Description: ${f.description}`);
        if (f.whenToUse) lines.push(`  When to use: ${f.whenToUse}`);
        return lines.join("\n");
      })
      .join("\n\n");
    parts.push(
      `[AVAILABLE FLOWS]\nUse the send_flow tool with the exact flowId value shown below.\n\n${flowList}`,
    );
  }

  // ── Tools guidance ─────────────────────────────────────────────────────────
  const toolLines = [
    "- send_message: Reply to the customer. Optional header, footer, and URL buttons supported.",
    "- send_location: Share a geographic location.",
    "- send_contact: Share a contact card.",
    enabledFlows.length > 0
      ? "- send_flow: Send an interactive WhatsApp Flow when appropriate (see [AVAILABLE FLOWS])."
      : null,
    hasKnowledgeBase
      ? "- file_search: Search the company knowledge base for product info, FAQs, policies, etc. Use it before answering questions you are unsure about."
      : null,
    "- escalate_to_human: Transfer to a human agent when the issue is too complex or the customer requests it.",
    "- update_memory: Persist important customer facts (name, preferences, past issues) for future conversations.",
  ]
    .filter(Boolean)
    .join("\n");
  parts.push(`[TOOLS]\n${toolLines}`);

  // ── Rules ──────────────────────────────────────────────────────────────────
  const rules = [
    "Always send a reply using send_message (or another send_* tool) — the customer must receive a response.",
    "Keep responses concise, warm, and professional.",
    "Do NOT invent information. Use file_search or escalate when unsure.",
    `If the issue cannot be resolved after ${maxTurnsBeforeEscalation} exchanges, call escalate_to_human.`,
    "Use update_memory whenever you learn something important about the customer.",
  ];
  if (agentConfig.customInstructions) {
    rules.push(agentConfig.customInstructions);
  }
  parts.push(`[RULES]\n${rules.map((r, i) => `${i + 1}. ${r}`).join("\n")}`);

  return parts.join("\n\n");
}
