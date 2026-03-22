import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

const roleValidator = v.union(
  v.literal("owner"),
  v.literal("manager"),
  v.literal("agent"),
  v.literal("viewer")
);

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
    const now = Date.now();

    // Resolve org name for the invitation email
    const org = await ctx.db.get(args.orgId);
    const orgName = org?.name ?? "votre organisation";

    const existing = await ctx.db
      .query("team_members")
      .withIndex("by_org_email", (q) => q.eq("orgId", args.orgId).eq("email", args.email))
      .first();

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
    await ctx.db.delete(args.memberId);
    return null;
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