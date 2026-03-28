import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// ─────────────────────────────────────────────────────────────────────────────
// Auto-tag contacts (Inactif, Nouveau) — runs every hour
// ─────────────────────────────────────────────────────────────────────────────
crons.interval("autoTagContacts", { hours: 1 }, internal.contacts.autoTagContacts);

// ─────────────────────────────────────────────────────────────────────────────
// Check for scheduled broadcasts that are due — runs every minute
// ─────────────────────────────────────────────────────────────────────────────
crons.interval("checkScheduledBroadcasts", { minutes: 1 }, internal.broadcasts.checkScheduledBroadcasts);

export default crons;
