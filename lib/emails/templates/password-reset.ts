import { baseEmailLayout } from "../layout";

export interface PasswordResetEmailData {
  /** URL the user clicks to set a new password */
  resetUrl: string;
  /** User's display name (optional) */
  userName?: string;
  /** How many hours before the link expires. Defaults to 2. */
  expiresInHours?: number;
  siteUrl?: string;
}

export function passwordResetEmailHtml(data: PasswordResetEmailData): {
  subject: string;
  html: string;
} {
  const nameGreeting = data.userName
    ? `, ${escapeHtml(data.userName)}`
    : "";
  const expires = data.expiresInHours ?? 2;

  const content = `
    <h1>Réinitialisation de mot de passe</h1>
    <p>
      Bonjour${nameGreeting}, cliquez ci-dessous pour choisir un nouveau mot de passe.
    </p>

    <div class="btn-wrapper">
      <a href="${data.resetUrl}" class="btn">Réinitialiser</a>
    </div>

    <hr class="divider" />

    <p style="font-size:13px; margin-bottom:12px;">
      Ce lien expire dans <strong>${expires}&nbsp;heure${expires > 1 ? "s" : ""}</strong>.
      Ignorez cet email si vous n'avez rien demandé.
    </p>

    <p class="link-fallback">
      Lien direct&nbsp;:<br />
      <a href="${data.resetUrl}">${data.resetUrl}</a>
    </p>

    <div class="warn-box">
      <p>
        Si vous n'êtes pas à l'origine de cette demande, contactez
        <a href="mailto:support@xoli.chat" style="color:#7a4f2a;">support@xoli.chat</a>.
      </p>
    </div>
  `;

  return {
    subject: "Réinitialisation de votre mot de passe Xoli",
    html: baseEmailLayout(content, {
      previewText: "Vous avez demandé une réinitialisation de mot de passe Xoli.",
      siteUrl: data.siteUrl,
    }),
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
