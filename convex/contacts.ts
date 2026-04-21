import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { requireRole, requireOrgAccess } from "./rbac";

// ─────────────────────────────────────────────────────────────────────────────
// Auto-managed tags — these are set by the cron job, not user-editable
// ─────────────────────────────────────────────────────────────────────────────
const AUTO_TAGS = ["Inactif", "Nouveau"] as const;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// ─────────────────────────────────────────────────────────────────────────────
// updateContactTags
// Replace all manual tags on a contact. Auto-tags (Inactif, Nouveau) are
// preserved and cannot be removed via this mutation.
// ─────────────────────────────────────────────────────────────────────────────
export const updateContactTags = mutation({
  args: {
    contactId: v.id("contacts"),
    tags: v.array(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const contact = await ctx.db.get(args.contactId);
    if (!contact) throw new Error("Contact introuvable");

    await requireRole(ctx, contact.orgId, ["owner", "manager", "agent"]);

    // Preserve auto-generated tags
    const existingAutoTags = contact.tags.filter((t) =>
      (AUTO_TAGS as readonly string[]).includes(t)
    );
    // Remove auto-tags from user input, deduplicate
    const manualTags = args.tags.filter(
      (t) => !(AUTO_TAGS as readonly string[]).includes(t)
    );
    const newTags = [...new Set([...existingAutoTags, ...manualTags])];

    await ctx.db.patch(args.contactId, {
      tags: newTags,
      updatedAt: Date.now(),
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// addContactTag
// ─────────────────────────────────────────────────────────────────────────────
export const addContactTag = mutation({
  args: {
    contactId: v.id("contacts"),
    tag: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if ((AUTO_TAGS as readonly string[]).includes(args.tag)) {
      throw new Error(`Le tag "${args.tag}" est géré automatiquement`);
    }
    const contact = await ctx.db.get(args.contactId);
    if (!contact) throw new Error("Contact introuvable");

    await requireRole(ctx, contact.orgId, ["owner", "manager", "agent"]);

    if (contact.tags.includes(args.tag)) return null;

    await ctx.db.patch(args.contactId, {
      tags: [...contact.tags, args.tag],
      updatedAt: Date.now(),
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// removeContactTag
// ─────────────────────────────────────────────────────────────────────────────
export const removeContactTag = mutation({
  args: {
    contactId: v.id("contacts"),
    tag: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if ((AUTO_TAGS as readonly string[]).includes(args.tag)) {
      throw new Error(`Le tag "${args.tag}" est géré automatiquement`);
    }
    const contact = await ctx.db.get(args.contactId);
    if (!contact) throw new Error("Contact introuvable");

    await requireRole(ctx, contact.orgId, ["owner", "manager", "agent"]);

    await ctx.db.patch(args.contactId, {
      tags: contact.tags.filter((t) => t !== args.tag),
      updatedAt: Date.now(),
    });
    return null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getDistinctTags
// Returns all distinct tags used across contacts for an org.
// Used by the broadcast audience selector.
// ─────────────────────────────────────────────────────────────────────────────
export const getDistinctTags = query({
  args: { orgId: v.id("org_profiles") },
  returns: v.array(v.string()),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const contacts = await ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const tagSet = new Set<string>();
    for (const c of contacts) {
      for (const t of c.tags) tagSet.add(t);
    }
    return [...tagSet].sort();
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// countContactsByFilter
// Count contacts matching a tag + opt-in filter. Used for audience preview.
// ─────────────────────────────────────────────────────────────────────────────
export const countContactsByFilter = query({
  args: {
    orgId: v.id("org_profiles"),
    tags: v.array(v.string()),
    optedInOnly: v.boolean(),
  },
  returns: v.number(),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    const contacts = await ctx.db
      .query("contacts")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    return contacts.filter((c) => {
      if (args.optedInOnly && !c.optedIn) return false;
      if (c.isBlocked) return false;
      if (args.tags.length === 0) return true;
      return args.tags.some((tag) => c.tags.includes(tag));
    }).length;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// autoTagContacts (internal mutation — called by cron)
// Scans all contacts across all orgs, applies Inactif / Nouveau rules.
// Only patches contacts whose auto-tags actually changed.
// ─────────────────────────────────────────────────────────────────────────────
export const autoTagContacts = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();

    // Get all org profiles, then process contacts per org
    const orgs = await ctx.db.query("org_profiles").collect();

    for (const org of orgs) {
      const contacts = await ctx.db
        .query("contacts")
        .withIndex("by_org", (q) => q.eq("orgId", org._id))
        .collect();

      for (const contact of contacts) {
        const currentTags = contact.tags;
        const manualTags = currentTags.filter(
          (t) => !(AUTO_TAGS as readonly string[]).includes(t)
        );

        const autoTags: string[] = [];

        // Inactif: no message in 30 days (or never messaged)
        const lastMsg = contact.lastMessageAt;
        if (!lastMsg || now - lastMsg > THIRTY_DAYS_MS) {
          autoTags.push("Inactif");
        }

        // Nouveau: contact created within the last 7 days
        if (now - contact.createdAt <= SEVEN_DAYS_MS) {
          autoTags.push("Nouveau");
        }

        const newTags = [...autoTags, ...manualTags];

        // Only write if tags actually changed
        const tagsChanged =
          newTags.length !== currentTags.length ||
          newTags.some((t, i) => t !== currentTags[i]);

        if (tagsChanged) {
          await ctx.db.patch(contact._id, {
            tags: newTags,
            updatedAt: now,
          });
        }
      }
    }

    return null;
  },
});
