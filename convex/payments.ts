import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

// ─── MoneyFusion payment action ──────────────────────────────────────────────
// Runs in Convex V8 action runtime (fetch is natively available).
// Separated from enterprise.ts because queries/mutations and actions
// cannot share runtime directives.

export const initiatePlanPayment = action({
  args: {
    orgId: v.id("org_profiles"),
    plan: v.union(v.literal("independant"), v.literal("organisation")),
    returnUrl: v.string(),
    webhookUrl: v.string(),
    nomclient: v.optional(v.string()),
    numeroSend: v.string(), // numéro mobile money à débiter (ex: 2250700000000)
  },
  returns: v.object({ url: v.string(), token: v.string(), rawResponse: v.string() }),
  handler: async (ctx, args) => {
    // Authorization: only an owner of this org may initiate a paid plan payment.
    await ctx.runQuery(internal.authz.ensureOrgRole, {
      orgId: args.orgId,
      roles: ["owner"],
    });

    console.log("[MF] initiatePlanPayment → début", { orgId: args.orgId, plan: args.plan });

    const apiUrl = process.env.MONEYFUSION_API_URL;
    if (!apiUrl) throw new Error("MONEYFUSION_API_URL non configurée");

    // Utiliser l'URL httpAction Convex pour le webhook (peut appeler des mutations internes)
    const convexSiteUrl = process.env.CONVEX_SITE_URL;
    // Append the shared secret (if configured) so the webhook can authenticate
    // the caller. Verified in convex/http.ts via timingSafeEqual.
    const webhookSecret = process.env.MONEYFUSION_WEBHOOK_SECRET;
    const secretSuffix = webhookSecret
      ? `?secret=${encodeURIComponent(webhookSecret)}`
      : "";
    const effectiveWebhookUrl = convexSiteUrl
      ? `${convexSiteUrl}/webhook/moneyfusion${secretSuffix}`
      : args.webhookUrl;
    console.log("[MF] webhook_url →", effectiveWebhookUrl);

    const amountCents = args.plan === "organisation" ? 9900 : 2900;
    // MoneyFusion opère en FCFA (1 EUR = 655.957 XOF, taux fixe zone CFA)
    const amountFCFA = args.plan === "organisation" ? 200 : 200;
    const articleLabel =
      args.plan === "organisation"
        ? "Abonnement Xoli - Plan Organisation"
        : "Abonnement Xoli - Plan Indépendant";

    const body = {
      totalPrice: amountFCFA,
      article: [{ [articleLabel]: amountFCFA }],
      nomclient: args.nomclient ?? "Client Xoli",
      numeroSend: args.numeroSend,
      return_url: args.returnUrl,
      webhook_url: effectiveWebhookUrl,
    };

    console.log("[MF] POST", apiUrl, "→ body:", JSON.stringify(body));

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const rawText = await res.text();
    console.log("[MF] réponse HTTP", res.status, "→ raw:", rawText);

    if (!res.ok) {
      throw new Error(`MoneyFusion API error: ${res.status} — ${rawText}`);
    }

    let data: { statut: boolean; token?: string; url?: string; message?: string };
    try {
      data = JSON.parse(rawText) as typeof data;
    } catch {
      throw new Error(`MoneyFusion réponse non-JSON: ${rawText}`);
    }

    console.log("[MF] réponse parsée:", data);

    if (!data.statut || !data.token || !data.url) {
      throw new Error(data.message ?? `Réponse MoneyFusion invalide: ${rawText}`);
    }

    console.log("[MF] session créée → token:", data.token, "url:", data.url);

    await ctx.runMutation(internal.enterprise.createPaymentSession, {
      orgId: args.orgId,
      plan: args.plan,
      token: data.token,
      moneyfusionUrl: data.url,
      amountCents,
    });

    console.log("[MF] initiatePlanPayment → succès", { token: data.token });
    return { url: data.url, token: data.token, rawResponse: rawText };
  },
});

// ─── Vérification du statut de paiement ──────────────────────────────────────
// Appelée quand l'utilisateur revient sur la page après paiement MoneyFusion.
// Interroge l'API MoneyFusion et confirme le plan si le paiement est complété.

export const verifyPayment = action({
  args: {
    token: v.string(),
    orgId: v.id("org_profiles"),
  },
  returns: v.boolean(), // true = confirmé, false = toujours en attente
  handler: async (ctx, args) => {
    // Authorization: only an owner of this org may verify/activate its payment.
    await ctx.runQuery(internal.authz.ensureOrgRole, {
      orgId: args.orgId,
      roles: ["owner"],
    });

    console.log("[MF] verifyPayment → vérification token:", args.token);

    const verifyUrl = `https://www.pay.moneyfusion.net/paiementNotif/${args.token}`;
    const res = await fetch(verifyUrl);
    const rawText = await res.text();

    console.log("[MF] verifyPayment → statut HTTP:", res.status, "raw:", rawText);

    type VerifyResponse = {
      statut: boolean;
      data: {
        tokenPay: string;
        statut: "paid" | "pending" | "failure" | "no paid";
        Montant: number;
        moyen?: string;
      };
      message: string;
    };

    let data: VerifyResponse | null = null;
    try {
      data = JSON.parse(rawText) as VerifyResponse;
    } catch {
      console.error("[MF] verifyPayment → réponse non-JSON:", rawText);
      return false;
    }

    // La source de vérité est data.data.statut, pas data.statut (qui indique juste que la requête a réussi)
    const isSuccess = data?.data?.statut === "paid";

    console.log("[MF] verifyPayment → isSuccess:", isSuccess, "inner statut:", data?.data?.statut);

    if (isSuccess) {
      await ctx.runMutation(internal.enterprise.confirmPayment, {
        token: args.token,
        status: "completed",
      });
    }

    return isSuccess;
  },
});
