// ─────────────────────────────────────────────────────────────────────────────
// lib/emails — public API
//
// Usage example (in a Convex action or Next.js API route):
//
//   import { invitationEmailHtml } from "@/lib/emails";
//
//   const { subject, html } = invitationEmailHtml({
//     orgName: "Acme Corp",
//     inviterName: "Jean Dupont",
//     invitationUrl: "https://xoli.co/accept-invite?token=abc123",
//     role: "agent",
//   });
// ─────────────────────────────────────────────────────────────────────────────

export { baseEmailLayout, xoliBrand } from "./layout";
export type { BaseLayoutOptions } from "./layout";

export { invitationEmailHtml } from "./templates/invitation";
export type { InvitationEmailData } from "./templates/invitation";

export { welcomeEmailHtml } from "./templates/welcome";
export type { WelcomeEmailData } from "./templates/welcome";

export { passwordResetEmailHtml } from "./templates/password-reset";
export type { PasswordResetEmailData } from "./templates/password-reset";

export { ticketUpdateEmailHtml } from "./templates/ticket-update";
export type { TicketUpdateEmailData } from "./templates/ticket-update";
