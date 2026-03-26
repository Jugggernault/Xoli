import { baseEmailLayout } from "../layout";

export interface WelcomeEmailData {
  /** User's display name */
  userName: string;
  /** Organisation name, if known at signup */
  orgName?: string;
  siteUrl?: string;
  dashboardUrl?: string;
}

export function welcomeEmailHtml(data: WelcomeEmailData): {
  subject: string;
  html: string;
} {
  const siteUrl = data.siteUrl ?? "https://xoli.co";
  const dashboardUrl = data.dashboardUrl ?? `${siteUrl}/dashboard`;
  const nameEscaped = escapeHtml(data.userName);

  const content = `
    <h1>Bienvenue sur Xoli${data.orgName ? `, ${escapeHtml(data.orgName)}` : ""}</h1>
    <p>
      Bonjour <strong>${nameEscaped}</strong>, votre compte est prêt.
    </p>

    <div class="info-box">
      <p style="font-size:14px; font-weight:600; color:#ffffff; margin-bottom:10px !important;">
        Prochaines étapes
      </p>
      <table cellpadding="0" cellspacing="0" style="width:100%;">
        ${step("1", "Connectez votre numéro WhatsApp")}
        ${step("2", "Importez vos documents")}
        ${step("3", "Personnalisez votre agent")}
        ${step("4", "Activez et répondez")}
      </table>
    </div>

    <div class="btn-wrapper">
      <a href="${dashboardUrl}" class="btn">Mon tableau de bord</a>
    </div>

    <hr class="divider" />

    <p style="font-size:13px;">
      Une question ? <a href="mailto:support@xoli.chat">support@xoli.chat</a>
    </p>
  `;

  return {
    subject: `Bienvenue sur Xoli, ${data.userName} !`,
    html: baseEmailLayout(content, {
      previewText: `Votre compte Xoli est prêt — commencez à automatiser votre support WhatsApp dès maintenant.`,
      siteUrl,
    }),
  };
}

function step(num: string, text: string): string {
  return `
    <tr>
      <td style="width:28px; vertical-align:top; padding-top:2px;">
        <span style="display:inline-block;width:20px;height:20px;border-radius:50%;background:#ffffff;color:#216d73;font-size:11px;font-weight:700;text-align:center;line-height:20px;">${num}</span>
      </td>
      <td style="padding:2px 0 8px 8px; font-size:14px; color:#ffffff;">${text}</td>
    </tr>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
