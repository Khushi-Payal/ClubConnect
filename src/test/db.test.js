import { beforeEach, describe, expect, it } from "vitest";
import { db, initDB, uid, pushNotification, adjustClubMembers } from "../services/db.js";
import { SEED_CLUBS, SEED_USERS } from "../data/seed.js";

describe("db layer", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
  });

  it("seeds the database on first load", () => {
    expect(db.getUsers()).toHaveLength(SEED_USERS.length);
    expect(db.getClubs()).toHaveLength(SEED_CLUBS.length);
    expect(db.getEvents().length).toBeGreaterThan(0);
    expect(db.getMemberships().length).toBeGreaterThan(0);
  });

  it("persists and reads back every collection", () => {
    const events = db.getEvents();
    events[0].title = "Renamed Event";
    db.saveEvents(events);
    expect(db.getEvents()[0].title).toBe("Renamed Event");
  });

  it("survives corrupted JSON by falling back instead of throwing", () => {
    localStorage.setItem("cc_clubs", "{ not json");
    expect(db.getClubs()).toEqual([]);
  });

  it("stores and clears the session", () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    expect(db.getSession().userId).toBe("u-student");
    db.saveSession(null);
    expect(db.getSession()).toBeNull();
  });

  it("generates unique ids", () => {
    expect(uid("m")).not.toBe(uid("m"));
    expect(uid("m").startsWith("m-")).toBe(true);
  });

  it("keeps every club's headId pointing at a real user", () => {
    const userIds = new Set(db.getUsers().map((u) => u.id));
    const orphans = db.getClubs().filter((c) => !userIds.has(c.headId));
    expect(orphans).toEqual([]);
  });

  it("gives every club a numeric rating", () => {
    const missing = db.getClubs().filter((c) => typeof c.rating !== "number");
    expect(missing).toEqual([]);
  });
});

describe("pushNotification", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
  });

  it("adds an unread notification for the given user", () => {
    pushNotification("u-student", "Hello", "World");
    const mine = db.getNotifications().filter((n) => n.userId === "u-student");
    expect(mine).toHaveLength(1);
    expect(mine[0].read).toBe(false);
  });

  it("caps the notification history", () => {
    for (let i = 0; i < 120; i++) pushNotification("u-student", `n${i}`, "b");
    expect(db.getNotifications().length).toBeLessThanOrEqual(100);
  });
});

describe("adjustClubMembers", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
  });

  it("increments and decrements the member count", () => {
    const before = db.getClubs().find((c) => c.id === "club-coding").members;
    adjustClubMembers("club-coding", 1);
    expect(db.getClubs().find((c) => c.id === "club-coding").members).toBe(before + 1);
    adjustClubMembers("club-coding", -1);
    expect(db.getClubs().find((c) => c.id === "club-coding").members).toBe(before);
  });

  it("never goes below zero", () => {
    const club = db.getClubs().find((c) => c.id === "club-coding");
    db.saveClubs(db.getClubs().map((c) => (c.id === "club-coding" ? { ...c, members: 0 } : c)));
    adjustClubMembers("club-coding", -5);
    expect(db.getClubs().find((c) => c.id === "club-coding").members).toBe(0);
    expect(club).toBeDefined();
  });

  it("ignores unknown club ids", () => {
    expect(() => adjustClubMembers("does-not-exist", 1)).not.toThrow();
  });
});
