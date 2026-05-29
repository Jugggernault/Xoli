import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { requireRole, requireOrgAccess, MAX_TEAM_MEMBERS } from "./rbac";
import type { Id } from "./_generated/dataModel";

const roleValidator = v.union(
  v.literal("owner"),
  v.literal("manager"),
  v.literal("agent"),
  v.literal("viewer")
);

type Role = "owner" | "manager" | "agent" | "viewer";

export const listTeamMembers = query({
  args: {
    orgId: v.id("org_profiles"),
    search: v.optional(v.string()),
  },
  returns: v.array(
    v.object({
      _id: v.id("team_members"),
      _creationTime: v.number(),
      orgId: v.id("org_profiles"),
      name: v.string(),
      email: v.string(),
      role: roleValidator,
      status: v.union(v.literal("active"), v.literal("pending")),
      invitedByBetterAuthUserId: v.optional(v.string()),
      lastActiveAt: v.optional(v.number()),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const rows = await ctx.db
      .query("team_members")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .collect();

    const normalizedSearch = args.search?.trim().toLowerCase();
    if (!normalizedSearch) return rows;

    return rows.filter(
      (member) =>
        member.name.toLowerCase().includes(normalizedSearch) ||
        member.email.toLowerCase().includes(normalizedSearch)
    );
  },
});

export const inviteTeamMember = mutation({
  args: {
    orgId: v.id("org_profiles"),
    email: v.string(),
    role: roleValidator,
    invitedByBetterAuthUserId: v.string(),
    /** Display name of the inviter — shown in the email */
    inviterName: v.optional(v.string()),
  },
  returns: v.id("team_members"),
  handler: async (ctx, args) => {
    // Require owner or manager to invite
    await requireRole(ctx, args.orgId, ["owner", "manager"]);

    // Derive the inviter server-side — never trust the client-supplied id.
    const authUser = await authComponent.getAuthUser(ctx);
    const inviterId = authUser?._id ?? args.invitedByBetterAuthUserId;

    const now = Date.now();

    // Resolve org name for the invitation email
    const org = await ctx.db.get(args.orgId);
    const orgName = org?.name ?? "votre organisation";

    // Enforce max team member limit (active + pending)
    const allMembers = await ctx.db
      .query("team_members")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const existing = allMembers.find(
      (m) => m.email === args.email.toLowerCase()
    );

    // If re-inviting an existing member, don't count them again
    if (!existing && allMembers.length >= MAX_TEAM_MEMBERS) {
      throw new Error(
        `Limite de ${MAX_TEAM_MEMBERS} membres atteinte. Retirez un membre avant d'en inviter un nouveau.`
      );
    }

    let memberId;
    if (existing) {
      await ctx.db.patch(existing._id, {
        role: args.role,
        status: "pending",
        invitedByBetterAuthUserId: inviterId,
        updatedAt: now,
      });
      memberId = existing._id;
    } else {
      memberId = await ctx.db.insert("team_members", {
        orgId: args.orgId,
        name: "Invitation en attente",
        email: args.email.toLowerCase(),
        role: args.role,
        status: "pending",
        invitedByBetterAuthUserId: inviterId,
        lastActiveAt: undefined,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Fire-and-forget: send the invitation email via Resend
    await ctx.scheduler.runAfter(0, internal.emails.sendTeamInvitationEmail, {
      toEmail: args.email.toLowerCase(),
      orgName,
      role: args.role,
      inviterName: args.inviterName,
    });

    return memberId;
  },
});

export const updateTeamMemberRole = mutation({
  args: {
    memberId: v.id("team_members"),
    role: roleValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const target = await ctx.db.get(args.memberId);
    if (!target) throw new Error("Membre introuvable");

    // Only owners can change roles
    await requireRole(ctx, target.orgId, ["owner"]);

    // Cannot demote the only owner
    if (target.role === "owner" && args.role !== "owner") {
      const owners = await ctx.db
        .query("team_members")
        .withIndex("by_org", (q) => q.eq("orgId", target.orgId))
        .filter((q) => q.and(
          q.eq(q.field("role"), "owner"),
          q.eq(q.field("status"), "active")
        ))
        .collect();
      if (owners.length <= 1) {
        throw new Error("Impossible de modifier le rôle : il doit rester au moins un propriétaire");
      }
    }

    await ctx.db.patch(args.memberId, {
      role: args.role,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const removeTeamMember = mutation({
  args: { memberId: v.id("team_members") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const target = await ctx.db.get(args.memberId);
    if (!target) throw new Error("Membre introuvable");

    // Owners and managers can remove members, but owner accounts cannot be removed
    await requireRole(ctx, target.orgId, ["owner", "manager"]);

    if (target.role === "owner") {
      throw new Error("Impossible de retirer le propriétaire de l'organisation");
    }

    await ctx.db.delete(args.memberId);
    return null;
  },
});

/**
 * Called from the signup page after a user completes registration via an
 * invitation link (/signup?email=...&org=...&invited=1).
 * Finds the pending team_members record matching the email + org name and
 * marks it active.
 */
export const acceptInvitation = mutation({
  args: {
    email: v.string(),
    orgName: v.string(),
    userName: v.string(),
  },
  returns: v.union(v.id("team_members"), v.null()),
  handler: async (ctx, args) => {
    const email = args.email.toLowerCase();

    // Require an authenticated caller whose email matches the invited email.
    // Without this, an anonymous caller could flip any pending invitation to
    // active and overwrite the member's display name.
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) throw new Error("Non authentifié");
    const authEmail = ((authUser as any).email as string | undefined)?.toLowerCase();
    if (!authEmail || authEmail !== email) {
      throw new Error("Email mismatch: authenticated user is not the invited user");
    }

    // Scan org_profiles to find the organisation by name (case-insensitive).
    // A by_name index can be added later if orgs grow large.
    const orgs = await ctx.db.query("org_profiles").collect();
    const org = orgs.find(
      (o) => o.name.toLowerCase() === args.orgName.toLowerCase()
    );
    if (!org) return null;

    const member = await ctx.db
      .query("team_members")
      .withIndex("by_org_email", (q) => q.eq("orgId", org._id).eq("email", email))
      .first();

    if (!member || member.status !== "pending") return null;

    const now = Date.now();
    await ctx.db.patch(member._id, {
      status: "active",
      name: args.userName,
      lastActiveAt: now,
      updatedAt: now,
    });

    return member._id;
  },
});

/**
 * Auto-accept all pending invitations for the authenticated user.
 * Called on every dashboard load (AppSidebar) so invitations are accepted
 * regardless of how the user signed up / logged in (email, Google, etc.).
 */
export const autoAcceptPendingInvitations = mutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) return 0;

    const email = ((authUser as any).email as string | undefined)?.toLowerCase();
    if (!email) return 0;

    const pendingMembers = await ctx.db
      .query("team_members")
      .withIndex("by_email", (q) => q.eq("email", email))
      .collect();

    const now = Date.now();
    let accepted = 0;
    for (const member of pendingMembers) {
      if (member.status !== "pending") continue;
      await ctx.db.patch(member._id, {
        status: "active",
        name: (authUser as any).name ?? email,
        lastActiveAt: now,
        updatedAt: now,
      });
      accepted++;
    }
    return accepted;
  },
});

export const bootstrapOwnerMember = mutation({
  args: {
    orgId: v.id("org_profiles"),
    ownerName: v.string(),
    ownerEmail: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Authorization: only the org's actual owner may bootstrap their own owner
    // membership. The email is derived from the authenticated session — the
    // client-supplied ownerEmail is NOT trusted (it would be spoofable).
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) throw new Error("Non authentifié");

    const org = await ctx.db.get(args.orgId);
    if (!org) throw new Error("Organisation introuvable");
    if (org.betterAuthUserId !== authUser._id) {
      throw new Error("Accès refusé");
    }

    const email = ((authUser as any).email as string | undefined)?.toLowerCase();
    if (!email) throw new Error("Impossible de vérifier l'identité");

    const existing = await ctx.db
      .query("team_members")
      .withIndex("by_org_email", (q) => q.eq("orgId", args.orgId).eq("email", email))
      .first();

    if (!existing) {
      const now = Date.now();
      await ctx.db.insert("team_members", {
        orgId: args.orgId,
        name: args.ownerName,
        email,
        role: "owner",
        status: "active",
        invitedByBetterAuthUserId: undefined,
        lastActiveAt: now,
        createdAt: now,
        updatedAt: now,
      });
    }

    return null;
  },
});

export const getBillingOverview = query({
  args: { orgId: v.id("org_profiles") },
  returns: v.object({
    plan: v.string(),
    monthlyPriceCents: v.number(),
    renewalAt: v.number(),
    trialUsed: v.boolean(),
    trialExpiresAt: v.optional(v.number()),
    methods: v.array(
      v.object({
        _id: v.id("payment_methods"),
        _creationTime: v.number(),
        orgId: v.id("org_profiles"),
        brand: v.string(),
        last4: v.string(),
        expMonth: v.number(),
        expYear: v.number(),
        isDefault: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
      })
    ),
    invoices: v.array(
      v.object({
        _id: v.id("invoices"),
        _creationTime: v.number(),
        orgId: v.id("org_profiles"),
        invoiceNumber: v.string(),
        amountCents: v.number(),
        currency: v.string(),
        status: v.union(v.literal("paid"), v.literal("open"), v.literal("failed")),
        methodLabel: v.string(),
        plan: v.optional(v.union(v.literal("independant"), v.literal("organisation"), v.literal("gratuit"))),
        planActivatedAt: v.optional(v.number()),
        planExpiresAt: v.optional(v.number()),
        issuedAt: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),
      })
    ),
  }),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const org = await ctx.db.get(args.orgId);
    const plan = org?.plan ?? null;
    const monthlyPriceCents = plan === "independant" ? 2900 : plan === "organisation" ? 9900 : 0;
    const trialUsed = org?.trialUsed ?? false;
    const trialExpiresAt =
      plan === "gratuit" && org?.trialStartedAt
        ? org.trialStartedAt + 1000 * 60 * 60 * 24 * 7
        : undefined;

    const methods = await ctx.db
      .query("payment_methods")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .collect();

    const invoices = await ctx.db
      .query("invoices")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .take(30);

    return {
      plan: plan ?? "",
      monthlyPriceCents,
      renewalAt: trialExpiresAt ?? Date.now() + 1000 * 60 * 60 * 24 * 30,
      trialUsed,
      trialExpiresAt,
      methods,
      invoices,
    };
  },
});

export const selectPlan = mutation({
  args: {
    orgId: v.id("org_profiles"),
    plan: v.union(v.literal("gratuit"), v.literal("independant"), v.literal("organisation")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner"]);
    const now = Date.now();

    if (args.plan !== "gratuit") {
      // Les plans payants NE PEUVENT PAS être activés directement ici : cela
      // contournerait le paiement. L'activation payante passe exclusivement par
      // le flux MoneyFusion (payments.initiatePlanPayment → confirmPayment).
      throw new Error(
        "Les plans payants doivent être activés via le paiement. Utilisez le bouton de paiement."
      );
    }

    const org = await ctx.db.get(args.orgId);
    if (org?.trialUsed) {
      throw new Error("L'essai gratuit a déjà été utilisé pour cette organisation.");
    }
    await ctx.db.patch(args.orgId, {
      plan: "gratuit",
      trialStartedAt: now,
      trialUsed: true,
      updatedAt: now,
    });
    return null;
  },
});

export const addPaymentMethod = mutation({
  args: {
    orgId: v.id("org_profiles"),
    brand: v.string(),
    last4: v.string(),
    expMonth: v.number(),
    expYear: v.number(),
    isDefault: v.boolean(),
  },
  returns: v.id("payment_methods"),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner"]);
    const now = Date.now();

    if (args.isDefault) {
      const methods = await ctx.db
        .query("payment_methods")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .collect();
      await Promise.all(methods.map((method) => ctx.db.patch(method._id, { isDefault: false, updatedAt: now })));
    }

    return ctx.db.insert("payment_methods", {
      orgId: args.orgId,
      brand: args.brand,
      last4: args.last4,
      expMonth: args.expMonth,
      expYear: args.expYear,
      isDefault: args.isDefault,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const removePaymentMethod = mutation({
  args: { methodId: v.id("payment_methods") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const method = await ctx.db.get(args.methodId);
    if (!method) throw new Error("Moyen de paiement introuvable");
    await requireRole(ctx, method.orgId, ["owner"]);
    await ctx.db.delete(args.methodId);
    return null;
  },
});

export const addInvoice = mutation({
  args: {
    orgId: v.id("org_profiles"),
    invoiceNumber: v.string(),
    amountCents: v.number(),
    currency: v.string(),
    status: v.union(v.literal("paid"), v.literal("open"), v.literal("failed")),
    methodLabel: v.string(),
    issuedAt: v.number(),
  },
  returns: v.id("invoices"),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner"]);
    const now = Date.now();
    return ctx.db.insert("invoices", {
      orgId: args.orgId,
      invoiceNumber: args.invoiceNumber,
      amountCents: args.amountCents,
      currency: args.currency,
      status: args.status,
      methodLabel: args.methodLabel,
      issuedAt: args.issuedAt,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// ─── MoneyFusion payment sessions (internal) ────────────────────────────────

export const createPaymentSession = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    plan: v.union(v.literal("independant"), v.literal("organisation")),
    token: v.string(),
    moneyfusionUrl: v.string(),
    amountCents: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.insert("payment_sessions", {
      orgId: args.orgId,
      plan: args.plan,
      token: args.token,
      moneyfusionUrl: args.moneyfusionUrl,
      amountCents: args.amountCents,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });
    return null;
  },
});

export const confirmPayment = internalMutation({
  args: {
    token: v.string(),
    status: v.union(v.literal("completed"), v.literal("failed"), v.literal("cancelled")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    console.log("[MF] confirmPayment → reçu", { token: args.token, status: args.status });

    const session = await ctx.db
      .query("payment_sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!session) {
      console.error("[MF] confirmPayment → session introuvable pour token:", args.token);
      throw new Error(`Session introuvable: ${args.token}`);
    }

    console.log("[MF] session trouvée:", { sessionId: session._id, orgId: session.orgId, plan: session.plan, currentStatus: session.status });

    if (session.status !== "pending") {
      console.warn("[MF] confirmPayment → session déjà traitée (status:", session.status, "), ignoré");
      return null;
    }

    const now = Date.now();
    await ctx.db.patch(session._id, { status: args.status, updatedAt: now });
    console.log("[MF] session mise à jour → status:", args.status);

    if (args.status !== "completed") {
      console.log("[MF] paiement non complété (", args.status, "), plan non activé");
      return null;
    }

    // Activer le plan (30 jours à partir de maintenant)
    const planExpiresAt = now + 30 * 24 * 60 * 60 * 1000;
    await ctx.db.patch(session.orgId, { plan: session.plan, planActivatedAt: now, planExpiresAt, updatedAt: now });
    console.log("[MF] plan activé →", session.plan, "expire le:", new Date(planExpiresAt).toISOString());

    // Générer la facture automatiquement
    const existingInvoices = await ctx.db
      .query("invoices")
      .withIndex("by_org", (q) => q.eq("orgId", session.orgId))
      .collect();
    const invoiceNumber = `INV-${String(existingInvoices.length + 1).padStart(3, "0")}`;
    const defaultMethod = await ctx.db
      .query("payment_methods")
      .withIndex("by_org", (q) => q.eq("orgId", session.orgId))
      .filter((q) => q.eq(q.field("isDefault"), true))
      .unique();
    const methodLabel = defaultMethod
      ? `${defaultMethod.brand} •••• ${defaultMethod.last4}`
      : "MoneyFusion Mobile Money";

    await ctx.db.insert("invoices", {
      orgId: session.orgId,
      invoiceNumber,
      amountCents: session.amountCents,
      currency: "EUR",
      status: "paid",
      methodLabel,
      plan: session.plan,
      planActivatedAt: now,
      planExpiresAt,
      issuedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    console.log("[MF] facture générée →", invoiceNumber, "montant:", session.amountCents, "méthode:", methodLabel);
    console.log("[MF] confirmPayment → terminé avec succès");
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// expireOutdatedPlans — internal mutation, run daily by cron
// Finds all org_profiles where planExpiresAt is in the past and plan is a
// paid plan, and resets them to "gratuit".
// ─────────────────────────────────────────────────────────────────────────────
export const expireOutdatedPlans = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();

    const expiredOrgs = await ctx.db
      .query("org_profiles")
      .filter((q) =>
        q.and(
          q.neq(q.field("plan"), "gratuit"),
          q.neq(q.field("plan"), undefined),
          q.neq(q.field("planExpiresAt"), undefined),
          q.lt(q.field("planExpiresAt"), now)
        )
      )
      .collect();

    console.log(`[expireOutdatedPlans] ${expiredOrgs.length} org(s) à expirer`);

    for (const org of expiredOrgs) {
      await ctx.db.patch(org._id, {
        plan: undefined,
        planActivatedAt: undefined,
        planExpiresAt: undefined,
        updatedAt: now,
      });
      console.log(`[expireOutdatedPlans] org ${org._id} rétrogradée → gratuit`);
    }

    return null;
  },
});