import { NextRequest, NextResponse } from "next/server";

// Ce endpoint ne fait que forwarder vers le httpAction Convex qui gère les mutations internes.
// Pour les nouvelles sessions, MoneyFusion appelle directement le site Convex
// (CONVEX_SITE_URL/webhook/moneyfusion). Ce fallback existe pour les anciennes sessions.

const CONVEX_WEBHOOK_URL = "https://descriptive-eel-297.eu-west-1.convex.site/webhook/moneyfusion";

export async function POST(req: NextRequest) {
  const body = await req.text();

  try {
    await fetch(CONVEX_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
  } catch (err) {
    console.error("[MF Webhook Proxy] forward vers Convex échoué:", err);
  }

  return NextResponse.json({ received: true });
}
