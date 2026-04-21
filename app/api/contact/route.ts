import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { baseEmailLayout, xoliBrand } from "@/lib/emails/layout";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/contact
//
// Accepts JSON body:
//   { firstName, lastName, email, budget?, message, source? }
//
// Sends a notification email to the support inbox via Resend.
// Required env vars:
//   RESEND_API_KEY       — Resend API key
//   RESEND_FROM_EMAIL    — sender address (optional, defaults to noreply@xoli.co)
//   CONTACT_EMAIL        — inbox to receive contact requests (optional)
// ─────────────────────────────────────────────────────────────────────────────

const BUDGET_LABELS: Record<string, string> = {
  low: "Starter (Inclusion docs/docs)",
  mid: "Pro (Flows complexes)",
  high: "Enterprise (Multi-locale)",
};

function buildContactEmailHtml(data: {
  firstName: string;
  lastName: string;
  email: string;
  budget?: string;
  message: string;
  source?: string;
}): string {
  const { primary, mutedText, border, text, card } = xoliBrand;

  const row = (label: string, value: string) =>
    value
      ? `<tr>
          <td style="padding:8px 0;color:${mutedText};font-size:13px;width:140px;vertical-align:top;font-weight:600;">${label}</td>
          <td style="padding:8px 0;color:${text};font-size:13px;vertical-align:top;">${value}</td>
        </tr>`
      : "";

  const content = `
    <div style="text-align:center;margin-bottom:32px;">
      <span style="font-size:28px;font-weight:700;color:${primary};letter-spacing:-0.5px;">xoli</span>
    </div>

    <h2 style="margin:0 0 4px;font-size:20px;font-weight:700;color:${text};">Nouvelle demande de contact</h2>
    <p style="margin:0 0 28px;font-size:14px;color:${mutedText};">Un visiteur a soumis le formulaire de contact.</p>

    <div style="background:${card};border:1px solid ${border};border-radius:12px;padding:24px;margin-bottom:24px;">
      <table style="width:100%;border-collapse:collapse;">
        <tbody>
          ${row("Prénom", data.firstName)}
          ${row("Nom", data.lastName)}
          ${row("Email", `<a href="mailto:${data.email}" style="color:${primary};">${data.email}</a>`)}
          ${data.budget ? row("Budget estimé", BUDGET_LABELS[data.budget] ?? data.budget) : ""}
          ${data.source ? row("Source", data.source) : ""}
        </tbody>
      </table>
    </div>

    <div style="background:${card};border:1px solid ${border};border-radius:12px;padding:24px;">
      <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:${mutedText};text-transform:uppercase;letter-spacing:0.5px;">Projet WhatsApp</p>
      <p style="margin:0;font-size:14px;color:${text};line-height:1.6;white-space:pre-wrap;">${data.message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
    </div>

    <div style="margin-top:24px;text-align:center;">
      <a href="mailto:${data.email}" style="display:inline-block;background:${primary};color:#fff;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;text-decoration:none;">
        Répondre à ${data.firstName}
      </a>
    </div>
  `;

  return baseEmailLayout(content, {
    previewText: `Nouvelle demande de ${data.firstName} ${data.lastName} — ${data.email}`,
  });
}

function buildAutoReplyHtml(firstName: string): string {
  const { primary, mutedText, text, card, border } = xoliBrand;

  const content = `
    <div style="text-align:center;margin-bottom:32px;">
      <span style="font-size:28px;font-weight:700;color:${primary};letter-spacing:-0.5px;">xoli</span>
    </div>

    <h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:${text};">Merci ${firstName} !</h2>
    <p style="margin:0 0 24px;font-size:14px;color:${mutedText};line-height:1.6;">
      Nous avons bien reçu votre demande. Notre équipe vous répondra dans les plus brefs délais, généralement sous <strong>24h ouvrées</strong>.
    </p>

    <div style="background:${card};border:1px solid ${border};border-radius:12px;padding:24px;margin-bottom:24px;">
      <p style="margin:0;font-size:14px;color:${text};line-height:1.6;">
        En attendant, vous pouvez explorer nos ressources ou nous joindre directement via WhatsApp au <strong>+229 01 00 00 00 00</strong>.
      </p>
    </div>

    <div style="text-align:center;">
      <a href="https://xoli.co" style="display:inline-block;background:${primary};color:#fff;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;text-decoration:none;">
        Visiter Xoli
      </a>
    </div>
  `;

  return baseEmailLayout(content, {
    previewText: `Nous avons bien reçu votre demande, ${firstName} !`,
  });
}

export async function POST(req: NextRequest) {
  let body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    budget?: string;
    message?: string;
    source?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide" }, { status: 400 });
  }

  const { firstName, lastName, email, budget, message, source } = body;

  if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !message?.trim()) {
    return NextResponse.json(
      { error: "Les champs prénom, nom, email et message sont obligatoires" },
      { status: 400 },
    );
  }

  // Basic email format check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Adresse email invalide" }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("[contact] RESEND_API_KEY is not set");
    return NextResponse.json({ error: "Service email non configuré" }, { status: 503 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL ?? "Xoli <noreply@xoli.co>";
  const inbox = process.env.CONTACT_EMAIL ?? "contact@xoli.chat";

  const notifHtml = buildContactEmailHtml({ firstName, lastName, email, budget, message, source });
  const autoReplyHtml = buildAutoReplyHtml(firstName);

  // Send both emails in parallel
  const [notif, autoReply] = await Promise.all([
    resend.emails.send({
      from,
      to: [inbox],
      replyTo: email,
      subject: `[Contact] ${firstName} ${lastName} — ${email}`,
      html: notifHtml,
    }),
    resend.emails.send({
      from,
      to: [email],
      subject: "Nous avons bien reçu votre demande — Xoli",
      html: autoReplyHtml,
    }),
  ]);

  if (notif.error) {
    console.error("[contact] Resend notification failed:", notif.error);
    return NextResponse.json({ error: "Échec de l'envoi, veuillez réessayer" }, { status: 502 });
  }

  if (autoReply.error) {
    // Non-blocking: auto-reply failure shouldn't block the user
    console.warn("[contact] Resend auto-reply failed:", autoReply.error);
  }

  return NextResponse.json({ ok: true });
}
