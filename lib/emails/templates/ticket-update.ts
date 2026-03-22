import { baseEmailLayout } from "../layout";

// ── Status metadata ──────────────────────────────────────────────────────────

const statusMeta: Record<string, { label: string; color: string; bg: string }> = {
  open:      { label: "Ouvert",     color: "#216d73", bg: "#dce7e7" },
  pending:   { label: "En attente", color: "#b28547", bg: "#fdf0da" },
  resolved:  { label: "Résolu",     color: "#3d8a5a", bg: "#d4eddf" },
  closed:    { label: "Fermé",      color: "#4e7072", bg: "#e2e8e8" },
  escalated: { label: "Escaladé",   color: "#b25757", bg: "#f8dada" },
};

// ── Types ────────────────────────────────────────────────────────────────────

export interface TicketUpdateEmailData {
  ticketId: string;
  ticketSubject: string;
  /** Status key: open | pending | resolved | closed | escalated */
  status: string;
  /** Optional human-readable message / update note */
  message?: string;
  /** Name of the agent the ticket is assigned to */
  assigneeName?: string;
  orgName: string;
  /** URL to the ticket detail page in the dashboard */
  ticketUrl: string;
  siteUrl?: string;
}

// ── Template ─────────────────────────────────────────────────────────────────

export function ticketUpdateEmailHtml(data: TicketUpdateEmailData): {
  subject: string;
  html: string;
} {
  const meta = statusMeta[data.status] ?? statusMeta.open;
  const subjectEsc = escapeHtml(data.ticketSubject);
  const orgEsc = escapeHtml(data.orgName);

  const statusBadge = `<span style="display:inline-block;background-color:${meta.bg};color:${meta.color};padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;">${meta.label}</span>`;

  const content = `
    <h1>Mise à jour de ticket</h1>
    <p>Le statut de votre ticket a changé.</p>

    <div class="info-box">
      <p style="font-size:12px; color:#dce7e7; margin-bottom:4px !important; text-transform:uppercase; letter-spacing:0.5px;">
        ${orgEsc} · Ticket #${escapeHtml(data.ticketId)}
      </p>
      <p style="font-size:16px; font-weight:600; color:#ffffff; margin-bottom:10px !important;">
        ${subjectEsc}
      </p>
      <div>Statut&nbsp;: ${statusBadge}</div>
      ${data.assigneeName
        ? `<p style="font-size:13px; color:#dce7e7; margin-top:8px !important; margin-bottom:0 !important;">
             Assigné à&nbsp;: <strong style="color:#ffffff;">${escapeHtml(data.assigneeName)}</strong>
           </p>`
        : ""}
    </div>

    ${data.message
      ? `<p>${escapeHtml(data.message)}</p>`
      : ""}

    <div class="btn-wrapper">
      <a href="${data.ticketUrl}" class="btn">Voir le ticket</a>
    </div>

    <hr class="divider" />

    <p style="font-size:13px;">
      Vous recevez cet email car vous suivez ce ticket sur Xoli.
    </p>
  `;

  return {
    subject: `Ticket #${data.ticketId} [${meta.label}] — ${data.ticketSubject}`,
    html: baseEmailLayout(content, {
      previewText: `Votre ticket "${data.ticketSubject}" est maintenant ${meta.label.toLowerCase()}.`,
      siteUrl: data.siteUrl,
    }),
  };
}

// ── Helper ───────────────────────────────────────────────────────────────────

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
