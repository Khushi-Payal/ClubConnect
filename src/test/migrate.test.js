import { beforeEach, describe, expect, it } from "vitest";
import { db, initDB } from "../services/db.js";
import { runMigrations, getSchemaVersion, SCHEMA_VERSION } from "../services/migrate.js";
import { SEED_USERS } from "../data/seed.js";

describe("runMigrations", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("seeds a fresh install and records the schema version", () => {
    runMigrations();
    expect(db.getUsers().length).toBeGreaterThan(0);
    expect(getSchemaVersion()).toBe(SCHEMA_VERSION);
  });

  it("is idempotent — a second run changes nothing", () => {
    runMigrations();
    const users = db.getUsers();
    const clubs = db.getClubs();
    const memberships = db.getMemberships();

    runMigrations();

    expect(db.getUsers()).toEqual(users);
    expect(db.getClubs()).toEqual(clubs);
    expect(db.getMemberships()).toEqual(memberships);
  });

  it("backfills club-head users missing from an older install", () => {
    // Simulate an install created before the club-head users were seeded.
    const trimmed = SEED_USERS.filter((u) => u.role !== "clubhead");
    localStorage.setItem("cc_users", JSON.stringify(trimmed));
    localStorage.setItem("cc_clubs", JSON.stringify([{ id: "club-coding", name: "Coding Club", headId: "u-head", headName: "Arjun Mehta", members: 10 }]));

    const applied = runMigrations();

    expect(applied).toContain("seed-users");
    const ids = db.getUsers().map((u) => u.id);
    expect(ids).toContain("u-head");
    expect(ids).toContain("u-head10");
  });

  it("backfills missing club ratings, venues and meeting days", () => {
    localStorage.setItem(
      "cc_clubs",
      JSON.stringify([{ id: "club-coding", name: "Coding Club", headId: "u-head", members: 10 }])
    );

    const applied = runMigrations();

    expect(applied).toContain("club-fields");
    const club = db.getClubs().find((c) => c.id === "club-coding");
    expect(typeof club.rating).toBe("number");
    expect(club.venue).toBeTruthy();
    expect(club.meetingDay).toBeTruthy();
  });

  it("normalises memberships stored without appliedAt", () => {
    initDB();
    localStorage.setItem(
      "cc_memberships",
      JSON.stringify([{ id: "m-1", userId: "u-student", clubId: "club-coding", status: "approved", position: "Treasurer" }])
    );

    const applied = runMigrations();

    expect(applied).toContain("memberships");
    const m = db.getMemberships()[0];
    expect(m.appliedAt).toBeTruthy();
    expect(m.role).toBe("Treasurer");
  });

  it("prunes memberships and notifications pointing at deleted records", () => {
    initDB();
    localStorage.setItem(
      "cc_memberships",
      JSON.stringify([{ id: "m-ghost", userId: "u-ghost", clubId: "club-ghost", status: "approved" }])
    );
    localStorage.setItem(
      "cc_notifications",
      JSON.stringify([{ id: "n-ghost", userId: "u-ghost", title: "t", body: "b", read: false }])
    );

    runMigrations();

    expect(db.getMemberships().some((m) => m.id === "m-ghost")).toBe(false);
    expect(db.getNotifications().some((n) => n.id === "n-ghost")).toBe(false);
  });

  it("keeps every club pointing at a real user after migrating", () => {
    localStorage.setItem(
      "cc_clubs",
      JSON.stringify([{ id: "club-robotics", name: "Robotics Club", headId: "u-deleted", members: 5 }])
    );
    runMigrations();

    const userIds = new Set(db.getUsers().map((u) => u.id));
    const orphans = db.getClubs().filter((c) => c.headId && !userIds.has(c.headId));
    expect(orphans).toEqual([]);
  });
});
