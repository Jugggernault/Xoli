// ─────────────────────────────────────────────────────────────────────────────
// convex/emails.ts
//
// Email-sending utilities for the Convex backend.
// Uses the Resend SDK.
//
// Required environment variables (set in Convex dashboard):
//   RESEND_API_KEY   — your Resend API key (re_xxxxx)
//   RESEND_FROM_EMAIL — sender, e.g. "Xoli <noreply@xoli.co>"  (optional)
//   SITE_URL         — base URL of the app, e.g. https://app.xoli.co
// ─────────────────────────────────────────────────────────────────────────────

import { internalAction } from "./_generated/server";
import { v } from "convex/values";
import { Resend } from "resend";
import { invitationEmailHtml } from "../lib/emails";

// ─────────────────────────────────────────────────────────────────────────────
// sendEmail — low-level helper (not exported as a Convex function)
// Call this from inside any internalAction.
// ─────────────────────────────────────────────────────────────────────────────
export async function sendEmail(payload: {
  to: string;
  subject: string;
  html: string;
  /** Overrides RESEND_FROM_EMAIL env var */
  from?: string;
  replyTo?: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error(
      "[emails] RESEND_API_KEY is not configured — email NOT sent to",
      payload.to,
    );
    return;
  }

  const resend = new Resend(apiKey);
  const from =
    payload.from ??
    process.env.RESEND_FROM_EMAIL ??
    "Xoli <noreply@xoli.co>";

  const { error } = await resend.emails.send({
    from,
    to: [payload.to],
    subject: payload.subject,
    html: payload.html,
    ...(payload.replyTo ? { replyTo: payload.replyTo } : {}),
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// sendTeamInvitationEmail — internal action scheduled from enterprise.ts
// ─────────────────────────────────────────────────────────────────────────────
export const sendTeamInvitationEmail = internalAction({
  args: {
    toEmail: v.string(),
    orgName: v.string(),
    role: v.string(),
    /** Display name of the person who sent the invite */
    inviterName: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const siteUrl = process.env.SITE_URL ?? "https://xoli.co";

    // The invitation URL lands on the signup/login page with a hint so the
    // invited user knows which organisation they're joining.
    // Replace this with a proper token-based accept page when you add one.
    const invitationUrl =
      `${siteUrl}/signup` +
      `?email=${encodeURIComponent(args.toEmail)}` +
      `&org=${encodeURIComponent(args.orgName)}` +
      `&invited=1`;

    const { subject, html } = invitationEmailHtml({
      orgName: args.orgName,
      inviterName: args.inviterName,
      invitationUrl,
      role: args.role,
      siteUrl,
    });

    await sendEmail({ to: args.toEmail, subject, html });
  },
});
