// ─────────────────────────────────────────────────────────────────────────────
// Xoli Email Base Layout
// Generates email-client-compatible HTML with Xoli branding.
// Pure string functions — no external dependencies, works in any runtime.
// ─────────────────────────────────────────────────────────────────────────────

export const xoliBrand = {
  primary: "#216d73",
  primaryDark: "#193f46",
  primaryLight: "#dce7e7",
  background: "#eaeeee",
  card: "#ffffff",
  border: "#d1ddde",
  muted: "#f3f6f6",
  mutedText: "#4e7072",
  text: "#193f46",
  white: "#ffffff",
} as const;

export interface BaseLayoutOptions {
  previewText?: string;
  siteUrl?: string;
  year?: number;
}

/**
 * Wraps content HTML in the Xoli-branded email shell.
 * Uses a `<style>` block for modern clients + inline styles for critical rules
 * to maximise compatibility across Gmail, Outlook, Apple Mail, etc.
 */
export function baseEmailLayout(
  content: string,
  options: BaseLayoutOptions = {},
): string {
  const {
    previewText = "",
    siteUrl = "https://xoli.co",
    year = new Date().getFullYear(),
  } = options;

  // Pad the preview text so email clients don't show body text as preview
  const paddedPreview = previewText
    ? previewText + "\u00A0\u200C".repeat(Math.max(0, 90 - previewText.length))
    : "";

  return `<!DOCTYPE html>
<html lang="fr" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings>
    <o:PixelsPerInch>96</o:PixelsPerInch>
  </o:OfficeDocumentSettings></xml></noscript>
  <![endif]-->
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Gluten:wght@700&family=Outfit:wght@400;500;600;700&display=swap');

    *, *::before, *::after { box-sizing: border-box; }

    body, table, td, a {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; max-width: 100%; display: block; }

    body {
      margin: 0 !important;
      padding: 0 !important;
      background-color: #eaeeee;
      font-family: 'Outfit', 'Helvetica Neue', Arial, sans-serif;
      font-size: 15px;
      line-height: 1.6;
      color: #193f46;
      -webkit-font-smoothing: antialiased;
    }

    /* ── Wrapper ── */
    .email-wrapper {
      width: 100%;
      background-color: #eaeeee;
      padding: 40px 16px;
    }

    /* ── Container card ── */
    .email-container {
      max-width: 560px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #dce7e7;
      box-shadow: 0 4px 24px rgba(25, 63, 70, 0.06);
    }

    /* ── Body ── */
    .email-body {
      padding: 40px 40px 32px;
    }

    /* ── Typography ── */
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #193f46;
      margin: 0 0 14px;
      line-height: 1.3;
    }
    h2 {
      font-size: 17px;
      font-weight: 600;
      color: #193f46;
      margin: 0 0 10px;
    }
    p {
      color: #4e7072;
      margin: 0 0 16px;
      line-height: 1.65;
    }
    p:last-child { margin-bottom: 0; }
    a { color: #216d73; text-decoration: none; }
    a:hover { text-decoration: underline; }
    strong { color: #193f46; }

    /* ── Button ── */
    .btn-wrapper {
      text-align: center;
      margin: 28px 0;
    }
    .btn {
      display: inline-block;
      background-color: #216d73;
      color: #ffffff !important;
      text-decoration: none !important;
      padding: 14px 32px;
      border-radius: 9px;
      font-size: 15px;
      font-weight: 600;
      font-family: 'Outfit', Arial, sans-serif;
      letter-spacing: 0.2px;
      line-height: 1;
      mso-padding-alt: 0;
    }

    /* ── Utilities ── */
    .divider {
      border: none;
      border-top: 1px solid #d1ddde;
      margin: 24px 0;
    }
    .badge {
      display: inline-block;
      background-color: #dce7e7;
      color: #216d73;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.3px;
    }
    .info-box {
      background-color: #216d73;
      color: #ffffff;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 20px 0;
    }
    .info-box p { 
      margin: 0; 
      color: #ffffff !important;
    }
    .info-box strong {
      color: #ffffff !important;
    }
    .warn-box {
      background-color: #fff7f0;
      border-radius: 8px;
      padding: 14px 20px;
      margin: 20px 0;
    }
    .warn-box p { margin: 0; color: #7a4f2a; font-size: 13px; }
    .link-fallback {
      font-size: 12px;
      color: #4e7072;
      word-break: break-all;
      margin-top: 8px;
    }
    .link-fallback a { color: #216d73; }

    /* ── Footer / Outside Signature ── */
    .email-signature {
      max-width: 560px;
      margin: 32px auto 0;
      text-align: left;
    }
    .logo-wordmark {
      color: #193f46;
      font-family: 'Gluten', cursive, sans-serif;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.5px;
      line-height: 1;
      display: inline-block;
      margin-bottom: 8px;
    }
    .footer-text {
      color: #8ea8a9;
      font-size: 13px;
      line-height: 1.6;
      margin: 0;
    }

    /* ── Responsive ── */
    @media (max-width: 600px) {
      .email-wrapper { padding: 24px 16px !important; }
      .email-container { border-radius: 12px !important; }
      .email-body { padding: 32px 24px 32px !important; }
      .email-signature { padding: 0 8px !important; margin-top: 24px !important; }
      .btn { padding: 13px 24px !important; }
    }
  </style>
</head>
<body>
  ${paddedPreview ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${paddedPreview}</div>` : ""}

  <div class="email-wrapper" style="background-color: #eaeeee;">
    <div class="email-container" style="background-color: #ffffff; border: 1px solid #dce7e7; border-radius: 16px; box-shadow: 0 4px 24px rgba(25, 63, 70, 0.06); padding: 40px;">

      <!-- ══ Body ══ -->
      <div class="email-body" style="background-color: #ffffff;">
        ${content}
      </div>

    </div>

    <!-- ══ Signature / Footer (Outside) ══ -->
    <div class="email-signature">
      <div class="logo-wordmark">xoli</div>
      <p class="footer-text">
        Votre plateforme de support WhatsApp IA.<br /><br />
      </p>
    </div>
  </div>
</body>
</html>`;
}
