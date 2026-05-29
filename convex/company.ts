import { mutation, query, internalAction, internalMutation, internalQuery, action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { requireRole, requireOrgAccess } from "./rbac";

const META_GRAPH_VERSION = "v22.0";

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
      plan: v.optional(v.union(v.literal("gratuit"), v.literal("independant"), v.literal("organisation"))),
      planActivatedAt: v.optional(v.number()),
      planExpiresAt: v.optional(v.number()),
      trialStartedAt: v.optional(v.number()),
      trialUsed: v.optional(v.boolean()),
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
        setupMethod: v.optional(
          v.union(v.literal("manual"), v.literal("embedded_signup"))
        ),
        tokenExpiresAt: v.optional(v.number()),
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
        agentPersona: v.optional(v.string()),
        customInstructions: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
      }),
      v.null()
    ),
  }),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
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
            setupMethod: whatsappConfig.setupMethod,
            tokenExpiresAt: whatsappConfig.tokenExpiresAt,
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
    await requireRole(ctx, args.orgId, ["owner"]);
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
    await requireRole(ctx, args.orgId, ["owner"]);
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

// updateAgentConfig was superseded by agent.upsertAgentConfig
// (agent_configs no longer has agentName / defaultLanguage / threshold fields)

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

    // Check if profile already exists (account owner)
    const existing = await ctx.db
      .query("org_profiles")
      .withIndex("by_better_auth_user_id", (q) =>
        q.eq("betterAuthUserId", authUser._id)
      )
      .first();

    if (existing) return existing._id;

    // If the user is already an active team member of another org, do NOT
    // create a new individual org for them — return that org's id instead.
    const email = ((authUser as any).email as string | undefined)?.toLowerCase();
    if (email) {
      const activeMembership = await ctx.db
        .query("team_members")
        .withIndex("by_email", (q) => q.eq("email", email))
        .filter((q) => q.eq(q.field("status"), "active"))
        .first();

      if (activeMembership) return activeMembership.orgId;
    }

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

// ─────────────────────────────────────────────────────────────────────────────
// Embedded Signup — Backend onboarding steps
// After the frontend exchanges the code for a business token, these actions
// subscribe to webhooks, register the phone number, and save the config.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Internal action that performs the server-to-server Meta Graph API calls
 * required after Embedded Signup completes:
 * 1. Subscribe to webhooks on the customer's WABA
 * 2. Register the customer's phone number for Cloud API
 * 3. Fetch the phone display number + verified name
 * 4. Upsert whatsapp_configs with all data
 */
export const _completeEmbeddedSignup = internalAction({
  args: {
    orgId: v.id("org_profiles"),
    businessToken: v.string(),
    phoneNumberId: v.string(),
    wabaId: v.string(),
    businessId: v.optional(v.string()),
  },
  returns: v.object({
    success: v.boolean(),
    error: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    displayName: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const { businessToken, phoneNumberId, wabaId, businessId } = args;

    // Validate required IDs early — empty strings cause cryptic Graph API errors
    if (!phoneNumberId || !wabaId) {
      console.error("[embedded-signup] Missing phoneNumberId or wabaId", { phoneNumberId, wabaId });
      return { success: false, error: "Identifiants WhatsApp manquants (phone_number_id ou waba_id)" };
    }

    const headers = {
      Authorization: `Bearer ${businessToken}`,
      "Content-Type": "application/json",
    };

    // ── Step 1: Subscribe to webhooks on the WABA ─────────────────────────
    // Non-fatal — can be configured manually in Meta App Dashboard if this fails.
    try {
      const subRes = await fetch(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${wabaId}/subscribed_apps`,
        { method: "POST", headers }
      );
      if (!subRes.ok) {
        const err = await subRes.text();
        console.warn("[embedded-signup] Webhook subscription failed (non-fatal):", err);
      } else {
        console.info("[embedded-signup] Webhook subscription succeeded");
      }
    } catch (e) {
      console.warn("[embedded-signup] Webhook subscription network error (non-fatal):", e);
    }

    // ── Step 2: Register the phone number ─────────────────────────────────
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    try {
      const regRes = await fetch(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${phoneNumberId}/register`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            messaging_product: "whatsapp",
            pin,
          }),
        }
      );
      if (!regRes.ok) {
        const err = await regRes.text();
        // Phone may already be registered — log but don't fail
        console.warn("[embedded-signup] Phone registration response:", err);
      }
    } catch (e) {
      console.warn("[embedded-signup] Phone registration error:", e);
    }

    // ── Step 3: Fetch phone display info ──────────────────────────────────
    let phoneNumber = "";
    let displayName = "";
    try {
      const infoRes = await fetch(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${phoneNumberId}?fields=display_phone_number,verified_name`,
        { method: "GET", headers: { Authorization: `Bearer ${businessToken}` } }
      );
      if (infoRes.ok) {
        const info = (await infoRes.json()) as {
          display_phone_number?: string;
          verified_name?: string;
        };
        phoneNumber = info.display_phone_number ?? "";
        displayName = info.verified_name ?? "";
      }
    } catch (e) {
      console.warn("[embedded-signup] Phone info fetch error:", e);
    }

    // ── Step 4: Upsert whatsapp_configs ───────────────────────────────────
    const now = Date.now();
    // Token from "60 Expiration Token" template expires in 60 days
    const tokenExpiresAt = now + 60 * 24 * 60 * 60 * 1000;

    const existing = await ctx.runQuery(
      internal.company._getWhatsAppConfigByOrg,
      { orgId: args.orgId }
    );

    if (!existing) {
      await ctx.runMutation(internal.company._insertWhatsAppConfig, {
        orgId: args.orgId,
        phoneId: phoneNumberId,
        phoneNumber,
        displayName: displayName || undefined,
        wabaId,
        businessAccountId: businessId,
        accessToken: businessToken,
        status: "connected",
        connectedAt: now,
        setupMethod: "embedded_signup",
        embeddedSignupBusinessId: businessId,
        tokenExpiresAt,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      await ctx.runMutation(internal.company._patchWhatsAppConfig, {
        configId: existing._id,
        phoneId: phoneNumberId,
        phoneNumber,
        displayName: displayName || undefined,
        wabaId,
        businessAccountId: businessId,
        accessToken: businessToken,
        status: "connected",
        connectedAt: now,
        setupMethod: "embedded_signup",
        embeddedSignupBusinessId: businessId,
        tokenExpiresAt,
        updatedAt: now,
      });
    }

    return { success: true, phoneNumber, displayName };
  },
});

/** Internal query to fetch whatsapp config by org (used by _completeEmbeddedSignup). */
export const _getWhatsAppConfigByOrg = internalQuery({
  args: { orgId: v.id("org_profiles") },
  returns: v.union(
    v.object({
      _id: v.id("whatsapp_configs"),
      _creationTime: v.number(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const config = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .first();
    if (!config) return null;
    return { _id: config._id, _creationTime: config._creationTime };
  },
});

/** Internal mutation to insert a new whatsapp_configs record. */
export const _insertWhatsAppConfig = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    phoneId: v.string(),
    phoneNumber: v.string(),
    displayName: v.optional(v.string()),
    wabaId: v.string(),
    businessAccountId: v.optional(v.string()),
    accessToken: v.string(),
    status: v.union(
      v.literal("connected"),
      v.literal("disconnected"),
      v.literal("pending")
    ),
    connectedAt: v.optional(v.number()),
    setupMethod: v.optional(
      v.union(v.literal("manual"), v.literal("embedded_signup"))
    ),
    embeddedSignupBusinessId: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  },
  returns: v.id("whatsapp_configs"),
  handler: async (ctx, args) => {
    return ctx.db.insert("whatsapp_configs", {
      orgId: args.orgId,
      phoneId: args.phoneId,
      phoneNumber: args.phoneNumber,
      displayName: args.displayName,
      wabaId: args.wabaId,
      businessAccountId: args.businessAccountId,
      accessToken: args.accessToken,
      status: args.status,
      connectedAt: args.connectedAt,
      setupMethod: args.setupMethod,
      embeddedSignupBusinessId: args.embeddedSignupBusinessId,
      tokenExpiresAt: args.tokenExpiresAt,
      createdAt: args.createdAt,
      updatedAt: args.updatedAt,
    });
  },
});

/** Internal mutation to patch an existing whatsapp_configs record. */
export const _patchWhatsAppConfig = internalMutation({
  args: {
    configId: v.id("whatsapp_configs"),
    phoneId: v.string(),
    phoneNumber: v.string(),
    displayName: v.optional(v.string()),
    wabaId: v.string(),
    businessAccountId: v.optional(v.string()),
    accessToken: v.string(),
    status: v.union(
      v.literal("connected"),
      v.literal("disconnected"),
      v.literal("pending")
    ),
    connectedAt: v.optional(v.number()),
    setupMethod: v.optional(
      v.union(v.literal("manual"), v.literal("embedded_signup"))
    ),
    embeddedSignupBusinessId: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    updatedAt: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { configId, ...patch } = args;
    await ctx.db.patch(configId, patch);
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Public action — called from the frontend to complete embedded signup
// ─────────────────────────────────────────────────────────────────────────────
export const completeWhatsAppSetup = action({
  args: {
    orgId: v.id("org_profiles"),
    businessToken: v.string(),
    phoneNumberId: v.string(),
    wabaId: v.string(),
    businessId: v.optional(v.string()),
  },
  returns: v.object({
    success: v.boolean(),
    error: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    displayName: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    // Authorization: only an owner of THIS org may connect/overwrite its
    // WhatsApp credentials. Public actions are callable by anyone, so the
    // org-scoped check must be explicit (auth is NOT implicit).
    await ctx.runQuery(internal.authz.ensureOrgRole, {
      orgId: args.orgId,
      roles: ["owner"],
    });

    // Call the internal action to do the actual work.
    const result: { success: boolean; error?: string; phoneNumber?: string; displayName?: string } = await ctx.runAction(
      internal.company._completeEmbeddedSignup,
      {
        orgId: args.orgId,
        businessToken: args.businessToken,
        phoneNumberId: args.phoneNumberId,
        wabaId: args.wabaId,
        businessId: args.businessId,
      }
    );
    return result;
  },
});