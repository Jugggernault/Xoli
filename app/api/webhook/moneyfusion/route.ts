import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { internal } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

type MoneyFusionWebhookBody = {
  event?: string;
  token?: string;
  statut?: string;
};

export async function POST(req: NextRequest) {
  let body: MoneyFusionWebhookBody;

  try {
    body = (await req.json()) as MoneyFusionWebhookBody;
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { event, token } = body;

  if (!token) {
    return NextResponse.json({ error: "Token manquant" }, { status: 400 });
  }

  // Vérifier le statut réel via l'API MoneyFusion (source de vérité)
  const verifyUrl = `https://www.pay.moneyfusion.net/paiementNotif/${token}`;
  let verified: { statut?: boolean | string; message?: string } = {};

  try {
    const checkRes = await fetch(verifyUrl);
    verified = (await checkRes.json()) as typeof verified;
  } catch {
    // Si la vérification échoue, on se fie à l'event reçu
  }

  // Mapping statut MoneyFusion → statut interne
  let status: "completed" | "failed" | "cancelled" = "failed";

  const eventLower = (event ?? "").toLowerCase();
  const statutOk =
    verified.statut === true ||
    verified.statut === "true" ||
    verified.statut === "success";

  if (eventLower.includes("completed") || statutOk) {
    status = "completed";
  } else if (eventLower.includes("cancelled")) {
    status = "cancelled";
  }

  try {
    // Appel direct via fetch à l'API Convex interne
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL!;
    const internalSecret = process.env.INTERNAL_SECRET;

    const res = await fetch(`${convexUrl}/api/mutation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(internalSecret ? { Authorization: `Bearer ${internalSecret}` } : {}),
      },
      body: JSON.stringify({
        path: "enterprise:confirmPayment",
        args: { token, status },
        format: "json",
      }),
    });

    if (!res.ok) {
      console.error("Convex confirmPayment error:", await res.text());
    }
  } catch (err) {
    console.error("Erreur appel Convex:", err);
  }

  return NextResponse.json({ received: true });
}
