import { describe, expect, it } from "vitest";
import { formatDate, timeAgo, initials, isValidEmail, validatePassword, avatarColor } from "../services/helpers.js";

describe("formatDate", () => {
  it("formats a date-only string", () => {
    expect(formatDate("2026-12-18")).toMatch(/2026/);
  });

  it("returns an em dash for missing values", () => {
    expect(formatDate(undefined)).toBe("—");
    expect(formatDate(null)).toBe("—");
  });

  it("returns an em dash for an unparseable value", () => {
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatDate({})).toBe("—");
  });
});

describe("timeAgo", () => {
  it("describes recent timestamps", () => {
    expect(timeAgo(new Date().toISOString())).toBe("just now");
    expect(timeAgo(new Date(Date.now() - 5 * 60000).toISOString())).toBe("5m ago");
    expect(timeAgo(new Date(Date.now() - 3 * 3600000).toISOString())).toBe("3h ago");
  });

  it("returns an em dash for a missing or invalid timestamp", () => {
    expect(timeAgo(undefined)).toBe("—");
    expect(timeAgo("not-a-date")).toBe("—");
  });
});

describe("initials", () => {
  it("takes the first letter of the first two words", () => {
    expect(initials("Aarav Kapoor")).toBe("AK");
    expect(initials("Priya Sharma")).toBe("PS");
  });

  it("never throws on empty or whitespace names", () => {
    expect(initials("")).toBe("?");
    expect(initials("   ")).toBe("?");
    expect(initials(undefined)).toBe("?");
  });
});

describe("isValidEmail", () => {
  it("accepts valid addresses", () => {
    expect(isValidEmail("student@clubconnect.edu")).toBe(true);
  });

  it("rejects invalid addresses", () => {
    expect(isValidEmail("nope")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});

describe("validatePassword", () => {
  // The contract is: returns an ERROR STRING, empty when the password is OK.
  // A previous version of Profile.jsx checked `if (!validatePassword(...))`,
  // which inverted this and rejected every valid password.
  it("returns an empty string for an acceptable password", () => {
    expect(validatePassword("student123")).toBe("");
  });

  it("returns an error message for a short password", () => {
    expect(validatePassword("123")).toBeTruthy();
    expect(validatePassword("")).toBeTruthy();
  });
});

describe("avatarColor", () => {
  it("is deterministic for the same name", () => {
    expect(avatarColor("Aarav Kapoor")).toBe(avatarColor("Aarav Kapoor"));
  });

  it("returns a valid colour for an empty name", () => {
    expect(avatarColor("")).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
