/**
 * Schema / data migrations for Club Connect.
 *
 * The app persists everything in localStorage. Browsers that installed an
 * earlier build keep that old data forever, so simply re-seeding is not
 * enough — the stored records have to be brought up to date with the current
 * seed schema. `runMigrations()` is idempotent and safe to call on every boot.
 */
import { db, initDB } from "./db.js";
import { SEED_CLUBS, SEED_USERS } from "../data/seed.js";

const SCHEMA_VERSION_KEY = "cc_schema_version";
export const SCHEMA_VERSION = 2;

/** Adds any seed user that is missing from the stored user list. */
function backfillSeedUsers() {
  const users = db.getUsers();
  const existing = new Set(users.map((u) => u.id));
  const existingEmails = new Set(users.map((u) => String(u.email || "").toLowerCase()));
  const missing = SEED_USERS.filter(
    (u) => !existing.has(u.id) && !existingEmails.has(String(u.email || "").toLowerCase())
  );
  if (!missing.length) return false;
  db.saveUsers([...users, ...missing]);
  return true;
}

/**
 * Gives every club the fields the UI now relies on:
 * a valid `headId`, a numeric `rating`, a `venue` and a `meetingDay`.
 */
function backfillClubFields() {
  const clubs = db.getClubs();
  if (!clubs.length) return false;

  const userIds = new Set(db.getUsers().map((u) => u.id));
  const seedById = new Map(SEED_CLUBS.map((c) => [c.id, c]));
  let changed = false;

  const next = clubs.map((club) => {
    const seed = seedById.get(club.id);
    const patch = {};

    // A head that no longer exists as a user leaves the club headless.
    if (!club.headId || !userIds.has(club.headId)) {
      const fallback = seed?.headId && userIds.has(seed.headId) ? seed.headId : null;
      if (fallback) {
        patch.headId = fallback;
        patch.headName = seed?.headName || club.headName || "";
        changed = true;
      }
    }

    if (typeof club.rating !== "number" || Number.isNaN(club.rating)) {
      patch.rating = seed?.rating ?? 4.5;
      changed = true;
    }

    if (!club.venue && seed?.venue) {
      patch.venue = seed.venue;
      changed = true;
    }

    if (!club.meetingDay && seed?.meetingDay) {
      patch.meetingDay = seed.meetingDay;
      changed = true;
    }

    if (typeof club.members !== "number" || Number.isNaN(club.members)) {
      patch.members = seed?.members ?? 0;
      changed = true;
    }

    return changed ? { ...club, ...patch } : club;
  });

  if (changed) db.saveClubs(next);
  return changed;
}

/**
 * Older builds stored applications without `appliedAt` and with the role
 * field named `position`. Normalise them so the UI can rely on one shape.
 */
function normaliseMemberships() {
  const memberships = db.getMemberships();
  if (!memberships.length) return false;

  let changed = false;
  const next = memberships.map((m) => {
    const patch = {};
    if (!m.appliedAt) {
      patch.appliedAt = m.joinedAt || new Date().toISOString().slice(0, 10);
      changed = true;
    }
    if (!m.role && m.position) {
      patch.role = m.position;
      changed = true;
    }
    if (m.status !== "approved" && m.status !== "pending" && m.status !== "rejected") {
      patch.status = "pending";
      changed = true;
    }
    return changed ? { ...m, ...patch } : m;
  });

  if (changed) db.saveMemberships(next);
  return changed;
}

/** Removes notifications and memberships that point at deleted records. */
function pruneOrphans() {
  const clubIds = new Set(db.getClubs().map((c) => c.id));
  const userIds = new Set(db.getUsers().map((u) => u.id));

  const memberships = db.getMemberships();
  const keptMemberships = memberships.filter((m) => clubIds.has(m.clubId) && userIds.has(m.userId));
  if (keptMemberships.length !== memberships.length) db.saveMemberships(keptMemberships);

  const events = db.getEvents();
  const keptEvents = events.filter((e) => !e.clubId || clubIds.has(e.clubId));
  if (keptEvents.length !== events.length) db.saveEvents(keptEvents);

  const announcements = db.getAnnouncements();
  const keptAnnouncements = announcements.filter((a) => !a.clubId || clubIds.has(a.clubId));
  if (keptAnnouncements.length !== announcements.length) db.saveAnnouncements(keptAnnouncements);

  const notifications = db.getNotifications();
  const keptNotifications = notifications.filter((n) => userIds.has(n.userId));
  if (keptNotifications.length !== notifications.length) db.saveNotifications(keptNotifications);
}

/**
 * Runs every migration in order. Returns the list of migrations that changed
 * something, which makes it easy to assert on in tests.
 */
export function runMigrations() {
  initDB();
  const applied = [];

  if (backfillSeedUsers()) applied.push("seed-users");
  if (backfillClubFields()) applied.push("club-fields");
  if (normaliseMemberships()) applied.push("memberships");
  pruneOrphans();

  try {
    localStorage.setItem(SCHEMA_VERSION_KEY, String(SCHEMA_VERSION));
  } catch {
    /* storage unavailable — the app still runs, just without persistence */
  }

  return applied;
}

export function getSchemaVersion() {
  try {
    const raw = localStorage.getItem(SCHEMA_VERSION_KEY);
    return raw ? Number(raw) : 0;
  } catch {
    return 0;
  }
}
