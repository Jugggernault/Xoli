import { mutation, query, action, internalAction, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { requireRole, requireOrgAccess } from "./rbac";
import { authComponent } from "./auth";

const broadcastStatus = v.union(
  v.literal("draft"),
  v.literal("scheduled"),
  v.literal("running"),
  v.literal("completed"),
  v.literal("failed")
);

const statuses = ["draft", "scheduled", "running", "completed", "failed"] as const;

export const listBroadcasts = query({
  args: {
    orgId: v.id("org_profiles"),
    status: v.optional(broadcastStatus),
    search: v.optional(v.string()),
  },
  returns: v.array(
    v.object({
      _id: v.id("broadcasts"),
      _creationTime: v.number(),
      orgId: v.id("org_profiles"),
      name: v.string(),
      templateId: v.id("templates"),
      audienceFilterJson: v.string(),
      variableMappingJson: v.optional(v.string()),
      status: broadcastStatus,
      scheduledAt: v.optional(v.number()),
      startedAt: v.optional(v.number()),
      completedAt: v.optional(v.number()),
      totalRecipients: v.number(),
      sentCount: v.number(),
      deliveredCount: v.number(),
      readCount: v.number(),
      failedCount: v.number(),
      createdByBetterAuthUserId: v.string(),
      createdAt: v.number(),
      updatedAt: v.number(),
      templateName: v.optional(v.string()),
    })
  ),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    let rows;
    if (args.status) {
      rows = await ctx.db
        .query("broadcasts")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", args.status!)
        )
        .order("desc")
        .collect();
    } else {
      const batches = await Promise.all(
        statuses.map((status) =>
          ctx.db
            .query("broadcasts")
            .withIndex("by_org_status", (q) =>
              q.eq("orgId", args.orgId).eq("status", status)
            )
            .order("desc")
            .collect()
        )
      );
      rows = batches.flat();
    }

    const normalizedSearch = args.search?.trim().toLowerCase();
    const withTemplate = await Promise.all(
      rows.map(async (broadcast) => {
        const template = await ctx.db.get(broadcast.templateId);
        return {
          ...broadcast,
          templateName: template?.name,
        };
      })
    );

    return withTemplate
      .filter((row) => {
        if (!normalizedSearch) return true;
        return (
          row.name.toLowerCase().includes(normalizedSearch) ||
          (row.templateName ?? "").toLowerCase().includes(normalizedSearch)
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const createBroadcast = mutation({
  args: {
    orgId: v.id("org_profiles"),
    name: v.string(),
    templateId: v.id("templates"),
    createdByBetterAuthUserId: v.string(),
    audienceFilterJson: v.string(),
    variableMappingJson: v.optional(v.string()),
    scheduleType: v.union(v.literal("now"), v.literal("later"), v.literal("draft")),
    scheduledAt: v.optional(v.number()),
  },
  returns: v.id("broadcasts"),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, ["owner", "manager"]);
    const now = Date.now();

    // Parse audience filter and count matching contacts
    let filter: { tags?: string[]; optedInOnly?: boolean } = {};
    try {
      filter = JSON.parse(args.audienceFilterJson);
    } catch { /* default: all contacts */ }

    const allContacts = await ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const matchingContacts = allContacts.filter((c) => {
      if (c.isBlocked) return false;
      if (filter.optedInOnly && !c.optedIn) return false;
      if (filter.tags && filter.tags.length > 0) {
        return filter.tags.some((tag) => c.tags.includes(tag));
      }
      return true;
    });

    const totalRecipients = matchingContacts.length;

    const status =
      args.scheduleType === "draft"
        ? "draft"
        : args.scheduleType === "later"
          ? "scheduled"
          : "running";

    const broadcastId = await ctx.db.insert("broadcasts", {
      orgId: args.orgId,
      name: args.name,
      templateId: args.templateId,
      audienceFilterJson: args.audienceFilterJson,
      variableMappingJson: args.variableMappingJson,
      status,
      scheduledAt: args.scheduleType === "later" ? args.scheduledAt : undefined,
      startedAt: args.scheduleType === "now" ? now : undefined,
      completedAt: undefined,
      totalRecipients,
      sentCount: 0,
      deliveredCount: 0,
      readCount: 0,
      failedCount: 0,
      createdByBetterAuthUserId: args.createdByBetterAuthUserId,
      createdAt: now,
      updatedAt: now,
    });

    // If sending immediately, schedule the sendBroadcast action
    if (args.scheduleType === "now") {
      await ctx.scheduler.runAfter(0, internal.broadcasts.executeBroadcast, {
        broadcastId,
      });
    }

    return broadcastId;
  },
});

export const updateBroadcastStatus = mutation({
  args: {
    broadcastId: v.id("broadcasts"),
    status: broadcastStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const broadcast = await ctx.db.get(args.broadcastId);
    if (!broadcast) throw new Error("Diffusion introuvable");
    await requireRole(ctx, broadcast.orgId, ["owner", "manager"]);
    const now = Date.now();
    await ctx.db.patch(args.broadcastId, {
      status: args.status,
      startedAt: args.status === "running" ? now : undefined,
      completedAt: args.status === "completed" ? now : undefined,
      updatedAt: now,
    });
    return null;
  },
});

export const deleteBroadcast = mutation({
  args: { broadcastId: v.id("broadcasts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const broadcast = await ctx.db.get(args.broadcastId);
    if (!broadcast) throw new Error("Diffusion introuvable");
    await requireRole(ctx, broadcast.orgId, ["owner", "manager"]);
    const recipients = await ctx.db
      .query("broadcast_recipients")
      .withIndex("by_broadcast", (q) => q.eq("broadcastId", args.broadcastId))
      .collect();

    await Promise.all(recipients.map((row) => ctx.db.delete(row._id)));
    await ctx.db.delete(args.broadcastId);
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Auth helpers — used by sendBroadcast action
// ─────────────────────────────────────────────────────────────────────────────
export const _getAuthUser = internalQuery({
  args: {},
  handler: async (ctx) => {
    try {
      const authUser = await authComponent.getAuthUser(ctx);
      if (!authUser) return null;
      const email = ((authUser as any).email as string | undefined)?.toLowerCase();
      return { _id: authUser._id, email: email ?? "" };
    } catch {
      return null;
    }
  },
});

export const _getBroadcastOrgId = internalQuery({
  args: { broadcastId: v.id("broadcasts") },
  handler: async (ctx, args) => {
    const broadcast = await ctx.db.get(args.broadcastId);
    return broadcast?.orgId ?? null;
  },
});

export const _verifyOrgAccess = internalQuery({
  args: {
    orgId: v.id("org_profiles"),
    userId: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.orgId);
    if (!org) return false;
    if (org.betterAuthUserId === args.userId) return true;
    if (!args.email) return false;
    const member = await ctx.db
      .query("team_members")
      .withIndex("by_org_email", (q) =>
        q.eq("orgId", args.orgId).eq("email", args.email)
      )
      .first();
    return !!member && member.status === "active";
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// sendBroadcast — public action to trigger sending a draft/scheduled broadcast
// ─────────────────────────────────────────────────────────────────────────────
export const sendBroadcast = action({
  args: { broadcastId: v.id("broadcasts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const authUser = await ctx.runQuery(internal.broadcasts._getAuthUser, {});
    if (!authUser) throw new Error("Non authentifié");

    const orgId = await ctx.runQuery(internal.broadcasts._getBroadcastOrgId, { broadcastId: args.broadcastId });
    if (!orgId) throw new Error("Diffusion introuvable");

    const hasAccess = await ctx.runQuery(internal.broadcasts._verifyOrgAccess, {
      orgId,
      userId: authUser._id,
      email: authUser.email,
    });
    if (!hasAccess) throw new Error("Accès refusé");

    // Mark as running
    await ctx.runMutation(internal.broadcasts._markRunning, {
      broadcastId: args.broadcastId,
    });
    // Execute
    await ctx.runAction(internal.broadcasts.executeBroadcast, {
      broadcastId: args.broadcastId,
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _markRunning — internal mutation to set broadcast status to "running"
// ─────────────────────────────────────────────────────────────────────────────
export const _markRunning = internalMutation({
  args: { broadcastId: v.id("broadcasts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.broadcastId, {
      status: "running",
      startedAt: now,
      updatedAt: now,
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _getBroadcastContext — internal query to load broadcast + template + waConfig
// ─────────────────────────────────────────────────────────────────────────────
export const _getBroadcastContext = internalQuery({
  args: { broadcastId: v.id("broadcasts") },
  handler: async (ctx, args) => {
    const broadcast = await ctx.db.get(args.broadcastId);
    if (!broadcast) return null;

    const template = await ctx.db.get(broadcast.templateId);
    if (!template) return null;

    const waConfig = await ctx.db
      .query("whatsapp_configs")
      .withIndex("by_org", (q) => q.eq("orgId", broadcast.orgId))
      .first();

    const contacts = await ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", broadcast.orgId))
      .collect();

    return { broadcast, template, waConfig, contacts };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _insertRecipient — internal mutation to create a broadcast_recipients record
// ─────────────────────────────────────────────────────────────────────────────
export const _insertRecipient = internalMutation({
  args: {
    orgId: v.id("org_profiles"),
    broadcastId: v.id("broadcasts"),
    contactId: v.id("contacts"),
    status: v.union(
      v.literal("pending"),
      v.literal("sent"),
      v.literal("failed")
    ),
    waMessageId: v.optional(v.string()),
    errorCode: v.optional(v.string()),
  },
  returns: v.id("broadcast_recipients"),
  handler: async (ctx, args) => {
    const now = Date.now();
    return ctx.db.insert("broadcast_recipients", {
      orgId: args.orgId,
      broadcastId: args.broadcastId,
      contactId: args.contactId,
      waMessageId: args.waMessageId,
      status: args.status,
      errorCode: args.errorCode,
      sentAt: args.status === "sent" ? now : undefined,
      createdAt: now,
    });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _updateBroadcastCounts — internal mutation to increment sent/failed counts
// ─────────────────────────────────────────────────────────────────────────────
export const _updateBroadcastCounts = internalMutation({
  args: {
    broadcastId: v.id("broadcasts"),
    sentDelta: v.number(),
    failedDelta: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const broadcast = await ctx.db.get(args.broadcastId);
    if (!broadcast) return null;
    await ctx.db.patch(args.broadcastId, {
      sentCount: broadcast.sentCount + args.sentDelta,
      failedCount: broadcast.failedCount + args.failedDelta,
      updatedAt: Date.now(),
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// _completeBroadcast — internal mutation to mark broadcast as completed/failed
// ─────────────────────────────────────────────────────────────────────────────
export const _completeBroadcast = internalMutation({
  args: {
    broadcastId: v.id("broadcasts"),
    status: v.union(v.literal("completed"), v.literal("failed")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.broadcastId, {
      status: args.status,
      completedAt: now,
      updatedAt: now,
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// executeBroadcast — internal action: the actual send engine
// Batches contacts in groups of 50 with 1.5s delay between batches.
// Sends template messages via the WABA microservice /send endpoint.
// ─────────────────────────────────────────────────────────────────────────────
const BATCH_SIZE = 50;
const BATCH_DELAY_MS = 1500;

export const executeBroadcast = internalAction({
  args: { broadcastId: v.id("broadcasts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const data = await ctx.runQuery(internal.broadcasts._getBroadcastContext, {
      broadcastId: args.broadcastId,
    });

    if (!data || !data.waConfig) {
      console.error(`[broadcast] Missing context for broadcast ${args.broadcastId}`);
      await ctx.runMutation(internal.broadcasts._completeBroadcast, {
        broadcastId: args.broadcastId,
        status: "failed",
      });
      return null;
    }

    const { broadcast, template, waConfig, contacts } = data;

    // Parse audience filter
    let filter: { tags?: string[]; optedInOnly?: boolean } = {};
    try {
      filter = JSON.parse(broadcast.audienceFilterJson);
    } catch { /* all contacts */ }

    // Parse variable mapping
    let varMapping: Record<string, string> = {};
    try {
      if (broadcast.variableMappingJson) {
        varMapping = JSON.parse(broadcast.variableMappingJson);
      }
    } catch { /* no mapping */ }

    // Filter contacts
    const recipients = contacts.filter((c: Doc<"contacts">) => {
      if (c.isBlocked) return false;
      if (filter.optedInOnly && !c.optedIn) return false;
      if (filter.tags && filter.tags.length > 0) {
        return filter.tags.some((tag) => c.tags.includes(tag));
      }
      return true;
    });

    const microserviceUrl = process.env.WABA_MICROSERVICE_URL;
    if (!microserviceUrl) {
      console.error("[broadcast] WABA_MICROSERVICE_URL not set");
      await ctx.runMutation(internal.broadcasts._completeBroadcast, {
        broadcastId: args.broadcastId,
        status: "failed",
      });
      return null;
    }
    const internalSecret = process.env.INTERNAL_SECRET;
    if (!internalSecret) {
      console.error("[broadcast] INTERNAL_SECRET not set");
      await ctx.runMutation(internal.broadcasts._completeBroadcast, {
        broadcastId: args.broadcastId,
        status: "failed",
      });
      return null;
    }

    let totalSent = 0;
    let totalFailed = 0;

    // Process in batches
    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      let batchSent = 0;
      let batchFailed = 0;

      for (const contact of batch) {
        try {
          // Resolve template variables for this contact
          const params = resolveVariableParams(varMapping, contact, template.componentsJson);

          const envelope = {
            phone_id: waConfig.phoneId,
            access_token: waConfig.accessToken,
            message: {
              type: "template",
              to: contact.waId,
              name: template.name,
              language: template.language,
              params: params.length > 0 ? params : undefined,
            },
          };

          const res = await fetch(`${microserviceUrl}/send`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Internal-Secret": internalSecret,
            },
            body: JSON.stringify(envelope),
          });

          if (res.ok) {
            const json = (await res.json()) as { message_id?: string };
            const waMessageId = json.message_id ?? `bc-${Date.now()}-${contact.waId}`;

            await ctx.runMutation(internal.broadcasts._insertRecipient, {
              orgId: broadcast.orgId,
              broadcastId: args.broadcastId,
              contactId: contact._id,
              status: "sent",
              waMessageId,
            });
            batchSent++;
          } else {
            const errBody = await res.text().catch(() => "");
            console.error(`[broadcast] Send failed for ${contact.waId}: ${res.status} ${errBody}`);
            await ctx.runMutation(internal.broadcasts._insertRecipient, {
              orgId: broadcast.orgId,
              broadcastId: args.broadcastId,
              contactId: contact._id,
              status: "failed",
              errorCode: String(res.status),
            });
            batchFailed++;
          }
        } catch (err) {
          console.error(`[broadcast] Error sending to ${contact.waId}:`, err);
          await ctx.runMutation(internal.broadcasts._insertRecipient, {
            orgId: broadcast.orgId,
            broadcastId: args.broadcastId,
            contactId: contact._id,
            status: "failed",
            errorCode: "EXCEPTION",
          });
          batchFailed++;
        }
      }

      // Update counts after each batch
      totalSent += batchSent;
      totalFailed += batchFailed;
      await ctx.runMutation(internal.broadcasts._updateBroadcastCounts, {
        broadcastId: args.broadcastId,
        sentDelta: batchSent,
        failedDelta: batchFailed,
      });

      // Delay between batches (except last batch)
      if (i + BATCH_SIZE < recipients.length) {
        await new Promise((resolve) => setTimeout(resolve, BATCH_DELAY_MS));
      }
    }

    // Mark completed
    await ctx.runMutation(internal.broadcasts._completeBroadcast, {
      broadcastId: args.broadcastId,
      status: totalSent > 0 ? "completed" : "failed",
    });

    console.info(`[broadcast] Done: ${totalSent} sent, ${totalFailed} failed out of ${recipients.length} recipients`);
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// checkScheduledBroadcasts — internal mutation called by cron every minute
// Finds scheduled broadcasts that are due and triggers execution.
// ─────────────────────────────────────────────────────────────────────────────
export const checkScheduledBroadcasts = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();

    // Collect all scheduled broadcasts across orgs that are due
    const allOrgs = await ctx.db.query("org_profiles").collect();
    const dueBroadcasts = [];

    for (const org of allOrgs) {
      const orgScheduled = await ctx.db
        .query("broadcasts")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", org._id).eq("status", "scheduled")
        )
        .collect();

      for (const b of orgScheduled) {
        if (b.scheduledAt && b.scheduledAt <= now) {
          dueBroadcasts.push(b);
        }
      }
    }

    for (const broadcast of dueBroadcasts) {
      // Mark as running
      await ctx.db.patch(broadcast._id, {
        status: "running",
        startedAt: now,
        updatedAt: now,
      });

      // Schedule the action
      await ctx.scheduler.runAfter(0, internal.broadcasts.executeBroadcast, {
        broadcastId: broadcast._id,
      });
    }

    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Helper: resolve template variable params for a contact
// Maps variable indices (1, 2, 3...) to contact field values or literal values.
// Returns pywa-compatible component params array.
// ─────────────────────────────────────────────────────────────────────────────
function resolveVariableParams(
  mapping: Record<string, string>,
  contact: { name?: string; waId: string; displayPhone?: string; tags: string[] },
  componentsJson: string
): Record<string, unknown>[] {
  if (Object.keys(mapping).length === 0) return [];

  // Build resolved values from mapping
  const resolved: Record<string, string> = {};
  for (const [index, source] of Object.entries(mapping)) {
    if (source.startsWith("literal:")) {
      resolved[index] = source.slice(8);
    } else if (source === "contact.name") {
      resolved[index] = contact.name ?? contact.waId;
    } else if (source === "contact.phone") {
      resolved[index] = contact.displayPhone ?? contact.waId;
    } else if (source === "contact.waId") {
      resolved[index] = contact.waId;
    } else {
      // Unknown source, use as literal
      resolved[index] = source;
    }
  }

  // Parse template components to figure out which components have variables
  let components: Array<{ type: string; text?: string }> = [];
  try {
    components = JSON.parse(componentsJson);
  } catch { return []; }

  const params: Record<string, unknown>[] = [];

  for (const comp of components) {
    if (!comp.text) continue;
    const vars = [...comp.text.matchAll(/\{\{(\d+)\}\}/g)].map((m) => parseInt(m[1], 10));
    if (vars.length === 0) continue;

    const compType = comp.type.toLowerCase();
    if (compType === "header") {
      params.push({
        type: "header",
        parameters: vars.map((idx) => ({
          type: "text",
          text: resolved[String(idx)] ?? `{{${idx}}}`,
        })),
      });
    } else if (compType === "body") {
      params.push({
        type: "body",
        parameters: vars.map((idx) => ({
          type: "text",
          text: resolved[String(idx)] ?? `{{${idx}}}`,
        })),
      });
    }
  }

  return params;
}