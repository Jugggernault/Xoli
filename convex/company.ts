import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

export const getCompanySettings = query({
  args: { orgId: v.id("org_profiles") },
  returns: v.object({
    profile: v.object({
      _id: v.id("org_profiles"),
      _creationTime: v.number(),
      betterAuthOrgId: v.string(),
      betterAuthUserId: v.optional(v.string()),
      accountType: v.union(v.literal("individual"), v.literal("organization")),
      name: v.string(),
      description: v.optional(v.string()),
      industry: v.optional(v.string()),
      country: v.optional(v.string()),
      language: v.string(),
      timezone: v.optional(v.string()),
      supportHours: v.optional(v.string()),
      escalationThresholdMinutes: v.optional(v.number()),
      googleFileSearchStoreId: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),
    whatsappConfig: v.union(
      v.object({
        _id: v.id("whatsapp_configs"),
        _creationTime: v.number(),
        orgId: v.id("org_profiles"),
        phoneId: v.string(),
        phoneNumber: v.string(),
        displayName: v.optional(v.string()),
        wabaId: v.string(),
        businessAccountId: v.optional(v.string()),
        accessTokenMasked: v.string(), // masked — only last 4 chars visible
        hasAccessToken: v.boolean(),
        status: v.union(
          v.literal("connected"),
          v.literal("disconnected"),
          v.literal("pending")
        ),
        connectedAt: v.optional(v.number()),
        createdAt: v.number(),
        updatedAt: v.number(),
      }),
      v.null()
    ),
    agentConfig: v.union(
      v.object({
        _id: v.id("agent_configs"),
        _creationTime: v.number(),
        orgId: v.id("org_profiles"),
        agentEnabled: v.boolean(),
        agentName: v.string(),
        agentPersona: v.optional(v.string()),
        escalationConfidenceThreshold: v.number(),
        maxTurnsBeforeEscalation: v.number(),
        defaultLanguage: v.string(),
        customInstructions: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
      }),
      v.null()
    ),
  }),
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.orgId);
    if (!profile) {
      throw new Error("Organization profile not found");
    }

    const [whatsappConfig, agentConfig] = await Promise.all([
      ctx.db
        .query("whatsapp_configs")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .first(),
      ctx.db
        .query("agent_configs")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .first(),
    ]);

    return {
      profile,
      whatsappConfig: whatsappConfig
        ? {
            _id: whatsappConfig._id,
            _creationTime: whatsappConfig._creationTime,
            orgId: whatsappConfig.orgId,
            phoneId: whatsappConfig.phoneId,
            phoneNumber: whatsappConfig.phoneNumber,
            displayName: whatsappConfig.displayName,
            wabaId: whatsappConfig.wabaId,
            businessAccountId: whatsappConfig.businessAccountId,
            accessTokenMasked: whatsappConfig.accessToken
              ? "••••" + whatsappConfig.accessToken.slice(-4)
              : "",
            hasAccessToken: !!whatsappConfig.accessToken,
            status: whatsappConfig.status,
            connectedAt: whatsappConfig.connectedAt,
            createdAt: whatsappConfig.createdAt,
            updatedAt: whatsappConfig.updatedAt,
          }
        : null,
      agentConfig,
    };
  },
});

export const updateCompanyProfile = mutation({
  args: {
    orgId: v.id("org_profiles"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    industry: v.optional(v.string()),
    country: v.optional(v.string()),
    language: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orgId, {
      name: args.name,
      description: args.description,
      industry: args.industry,
      country: args.country,
      language: args.language,
      timezone: args.timezone,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const upsertWhatsAppConfig = mutation({
  args: {
    orgId: v.id("org_profiles"),
    phoneId: v.string(),
    phoneNumber: v.string(),
    displayName: v.optional(v.string()),
    wabaId: v.string(),
    businessAccountId: v.optional(v.string()),
    accessToken: v.optional(v.string()), // omit or empty to keep existing value
  },
  returns: v.id("whatsapp_configs"),
  handler: async (ctx, args) => {
    const now = Date.now();
    const existing = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first();

    // Resolve the actual access token: use new value if provided, else keep existing
    const resolvedAccessToken =
      args.accessToken && args.accessToken.length > 0
        ? args.accessToken
        : existing?.accessToken ?? "";

    // Auto-calculate status: connected when all required secrets are filled
    const allFilled = !!(
      args.phoneId &&
      args.phoneNumber &&
      args.wabaId &&
      resolvedAccessToken
    );
    const status = allFilled ? "connected" : "pending";

    if (!existing) {
      return ctx.db.insert("whatsapp_configs", {
        orgId: args.orgId,
        phoneId: args.phoneId,
        phoneNumber: args.phoneNumber,
        displayName: args.displayName,
        wabaId: args.wabaId,
        businessAccountId: args.businessAccountId,
        accessToken: resolvedAccessToken,
        status,
        connectedAt: status === "connected" ? now : undefined,
        createdAt: now,
        updatedAt: now,
      });
    }

    await ctx.db.patch(existing._id, {
      phoneId: args.phoneId,
      phoneNumber: args.phoneNumber,
      displayName: args.displayName,
      wabaId: args.wabaId,
      businessAccountId: args.businessAccountId,
      accessToken: resolvedAccessToken,
      status,
      connectedAt: status === "connected" ? now : existing.connectedAt,
      updatedAt: now,
    });
    return existing._id;
  },
});

export const updateAgentConfig = mutation({
  args: {
    orgId: v.id("org_profiles"),
    agentEnabled: v.optional(v.boolean()),
    escalationConfidenceThreshold: v.optional(v.number()),
    maxTurnsBeforeEscalation: v.optional(v.number()),
    defaultLanguage: v.optional(v.string()),
    customInstructions: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("agent_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first();

    const now = Date.now();
    if (!existing) {
      await ctx.db.insert("agent_configs", {
        orgId: args.orgId,
        agentEnabled: args.agentEnabled ?? true,
        agentName: "Xoli Assistant",
        agentPersona: undefined,
        escalationConfidenceThreshold: args.escalationConfidenceThreshold ?? 0.6,
        maxTurnsBeforeEscalation: args.maxTurnsBeforeEscalation ?? 6,
        defaultLanguage: args.defaultLanguage ?? "fr",
        customInstructions: args.customInstructions,
        createdAt: now,
        updatedAt: now,
      });
      return null;
    }

    await ctx.db.patch(existing._id, {
      agentEnabled: args.agentEnabled,
      escalationConfidenceThreshold: args.escalationConfidenceThreshold,
      maxTurnsBeforeEscalation: args.maxTurnsBeforeEscalation,
      defaultLanguage: args.defaultLanguage,
      customInstructions: args.customInstructions,
      updatedAt: now,
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// bootstrapOrgProfile
// Creates an org_profile for the current authenticated user if one doesn't
// exist yet. Called on first dashboard load after signup.
// ─────────────────────────────────────────────────────────────────────────────
export const bootstrapOrgProfile = mutation({
  args: {},
  returns: v.id("org_profiles"),
  handler: async (ctx) => {
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) throw new Error("Not authenticated");

    // Check if profile already exists
    const existing = await ctx.db
      .query("org_profiles")
      .withIndex("by_better_auth_user_id", (q) =>
        q.eq("betterAuthUserId", authUser._id)
      )
      .first();

    if (existing) return existing._id;

    const now = Date.now();
    return ctx.db.insert("org_profiles", {
      betterAuthOrgId: authUser._id, // use user ID as pseudo-org ID for individual accounts
      betterAuthUserId: authUser._id,
      accountType: "individual",
      name: (authUser as any).name ?? "Mon Entreprise",
      language: "fr",
      createdAt: now,
      updatedAt: now,
    });
  },
});