import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { requireRole, MAX_TEAM_MEMBERS } from "./rbac";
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
        invitedByBetterAuthUserId: args.invitedByBetterAuthUserId,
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
        invitedByBetterAuthUserId: args.invitedByBetterAuthUserId,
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

    // If an auth identity is present, verify the caller's email matches the
    // invited email to prevent one user from accepting another's invite.
    const identity = await ctx.auth.getUserIdentity();
    if (identity?.email && identity.email.toLowerCase() !== email) {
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
    const existing = await ctx.db
      .query("team_members")
      .withIndex("by_org_email", (q) => q.eq("orgId", args.orgId).eq("email", args.ownerEmail.toLowerCase()))
      .first();

    if (!existing) {
      const now = Date.now();
      await ctx.db.insert("team_members", {
        orgId: args.orgId,
        name: args.ownerName,
        email: args.ownerEmail.toLowerCase(),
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
        issuedAt: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),
      })
    ),
  }),
  handler: async (ctx, args) => {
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
      plan: "Pro",
      monthlyPriceCents: 4900,
      renewalAt: Date.now() + 1000 * 60 * 60 * 24 * 30,
      methods,
      invoices,
    };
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