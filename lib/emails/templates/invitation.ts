import { baseEmailLayout } from "../layout";

const roleLabels: Record<string, string> = {
  owner: "Propriétaire",
  admin: "Administrateur",
  manager: "Responsable",
  member: "Membre",
  agent: "Agent",
  viewer: "Lecteur",
};

export interface InvitationEmailData {
  /** Name of the organisation the user is being invited to */
  orgName: string;
  /** Display name of the person who sent the invite (optional) */
  inviterName?: string;
  /** Full URL the recipient clicks to accept the invitation */
  invitationUrl: string;
  /** Role key (owner | manager | agent | viewer …) */
  role: string;
  /** How many days the link is valid. Defaults to 7. */
  expiresInDays?: number;
  siteUrl?: string;
}

export function invitationEmailHtml(data: InvitationEmailData): {
  subject: string;
  html: string;
} {
  const roleLabel = roleLabels[data.role] ?? data.role;
  const inviterDisplay = data.inviterName
    ? `<strong>${escapeHtml(data.inviterName)}</strong>`
    : "Un administrateur";
  const expires = data.expiresInDays ?? 7;
  const orgNameEscaped = escapeHtml(data.orgName);

  const subject = `Invitation à rejoindre ${data.orgName} sur Xoli`;

  const content = `
    <h1>Vous avez été invité(e)</h1>
    <p>
      ${inviterDisplay} vous invite à rejoindre
      <strong>${orgNameEscaped}</strong> sur <strong>Xoli</strong>.
    </p>

    <div class="info-box">
      <p style="font-size:13px; color:#dce7e7; margin-bottom:6px !important;">Votre rôle dans l'organisation</p>
      <span class="badge" style="background-color:#ffffff; color:#216d73;">${escapeHtml(roleLabel)}</span>
      <p style="font-size:13px; color:#ffffff; margin-top:8px !important; margin-bottom:0 !important;">
        ${roleDescription(data.role)}
      </p>
    </div>

    <div class="btn-wrapper">
      <a href="${data.invitationUrl}" class="btn">Accepter l'invitation</a>
    </div>

    <hr class="divider" />

    <p style="font-size:13px; margin-bottom:10px;">
      Ce lien est valable <strong>${expires} jours</strong>.
    </p>

    <p class="link-fallback">
      Lien direct&nbsp;:<br />
      <a href="${data.invitationUrl}">${data.invitationUrl}</a>
    </p>
  `;

  return {
    subject,
    html: baseEmailLayout(content, {
      previewText: `${data.inviterName ?? "Quelqu'un"} vous invite à rejoindre ${data.orgName} sur Xoli`,
      siteUrl: data.siteUrl,
    }),
  };
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function roleDescription(role: string): string {
  const descriptions: Record<string, string> = {
    owner: "Accès complet, facturation et gestion du compte.",
    admin: "Accès complet à toutes les fonctionnalités.",
    manager: "Gestion des contacts, messages, flux et base de connaissances.",
    member: "Accès standard aux fonctionnalités principales.",
    agent: "Traitement des tickets et messages entrants.",
    viewer: "Consultation uniquement — aucune modification.",
  };
  return descriptions[role] ?? "";
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
