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

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function initDB() {
  if (!localStorage.getItem(KEYS.users)) write(KEYS.users, SEED_USERS);
  if (!localStorage.getItem(KEYS.clubs)) write(KEYS.clubs, SEED_CLUBS);
  if (!localStorage.getItem(KEYS.events)) write(KEYS.events, SEED_EVENTS);
  if (!localStorage.getItem(KEYS.announcements)) write(KEYS.announcements, SEED_ANNOUNCEMENTS);
  if (!localStorage.getItem(KEYS.memberships)) write(KEYS.memberships, SEED_MEMBERSHIPS);
  if (!localStorage.getItem(KEYS.attendance)) write(KEYS.attendance, SEED_ATTENDANCE);
  if (!localStorage.getItem(KEYS.contacts)) write(KEYS.contacts, []);
  if (!localStorage.getItem(KEYS.notifications)) write(KEYS.notifications, []);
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
  saveNotifications: (v) => write(KEYS.notifications, v),
  getSession: () => read(KEYS.session, null),
  saveSession: (v) => (v ? write(KEYS.session, v) : localStorage.removeItem(KEYS.session)),
};

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function pushNotification(userId, title, body) {
  const all = db.getNotifications();
  all.unshift({ id: uid("n"), userId, title, body, read: false, at: new Date().toISOString() });
  db.saveNotifications(all.slice(0, 100));
}
