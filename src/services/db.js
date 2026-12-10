import { SEED_CLUBS, SEED_EVENTS, SEED_ANNOUNCEMENTS, SEED_USERS, SEED_MEMBERSHIPS, SEED_ATTENDANCE } from "../data/seed.js";

const KEYS = {
  users: "cc_users",
  clubs: "cc_clubs",
  events: "cc_events",
  announcements: "cc_announcements",
  memberships: "cc_memberships",
  attendance: "cc_attendance",
  session: "cc_session",
  contacts: "cc_contacts",
  notifications: "cc_notifications",
};

/** localStorage can throw (private mode, disabled storage, quota). Never let it crash the app. */
function storage() {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

function read(key, fallback) {
  try {
    const store = storage();
    if (!store) return fallback;
    const raw = store.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

/** Returns true when the value was persisted, false when storage rejected it. */
function write(key, value) {
  try {
    const store = storage();
    if (!store) return false;
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function initDB() {
  const store = storage();
  if (!store) return;
  const seeds = {
    [KEYS.users]: SEED_USERS,
    [KEYS.clubs]: SEED_CLUBS,
    [KEYS.events]: SEED_EVENTS,
    [KEYS.announcements]: SEED_ANNOUNCEMENTS,
    [KEYS.memberships]: SEED_MEMBERSHIPS,
    [KEYS.attendance]: SEED_ATTENDANCE,
    [KEYS.contacts]: [],
    [KEYS.notifications]: [],
  };
  for (const [key, seed] of Object.entries(seeds)) {
    try {
      if (!store.getItem(key)) store.setItem(key, JSON.stringify(seed));
    } catch {
      /* storage unavailable — the app still runs, just without persistence */
    }
  }
}

/* ------------------------------------------------------------------ *
 * Notification change notification
 * Lets React state (the navbar bell) refresh when notifications change,
 * including from another tab.
 * ------------------------------------------------------------------ */
const notificationListeners = new Set();

export function onNotificationsChanged(listener) {
  notificationListeners.add(listener);
  return () => notificationListeners.delete(listener);
}

function emitNotificationsChanged() {
  notificationListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      /* a broken listener must not break persistence */
    }
  });
}

export const db = {
  getUsers: () => read(KEYS.users, []),
  saveUsers: (v) => write(KEYS.users, v),
  getClubs: () => read(KEYS.clubs, []),
  saveClubs: (v) => write(KEYS.clubs, v),
  getEvents: () => read(KEYS.events, []),
  saveEvents: (v) => write(KEYS.events, v),
  getAnnouncements: () => read(KEYS.announcements, []),
  saveAnnouncements: (v) => write(KEYS.announcements, v),
  getMemberships: () => read(KEYS.memberships, []),
  saveMemberships: (v) => write(KEYS.memberships, v),
  getAttendance: () => read(KEYS.attendance, []),
  saveAttendance: (v) => write(KEYS.attendance, v),
  getContacts: () => read(KEYS.contacts, []),
  saveContacts: (v) => write(KEYS.contacts, v),
  getNotifications: () => read(KEYS.notifications, []),
  saveNotifications: (v) => {
    const ok = write(KEYS.notifications, v);
    emitNotificationsChanged();
    return ok;
  },
  getSession: () => read(KEYS.session, null),
  saveSession: (v) => {
    if (v) return write(KEYS.session, v);
    try {
      storage()?.removeItem(KEYS.session);
    } catch {
      /* ignore */
    }
    return true;
  },
};

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function pushNotification(userId, title, body) {
  const all = db.getNotifications();
  const notification = { id: uid("n"), userId, title, body, read: false, at: new Date().toISOString() };
  all.unshift(notification);
  db.saveNotifications(all.slice(0, 100));
  return notification;
}

/**
 * Keeps `club.members` in sync with the number of approved memberships.
 * `delta` is +1 on approval and -1 on removal/leave.
 */
export function adjustClubMembers(clubId, delta) {
  const clubs = db.getClubs();
  const index = clubs.findIndex((c) => c.id === clubId);
  if (index === -1) return;
  const current = Number(clubs[index].members) || 0;
  clubs[index] = { ...clubs[index], members: Math.max(0, current + delta) };
  db.saveClubs(clubs);
}
