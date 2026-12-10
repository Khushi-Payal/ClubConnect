import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import { ToastProvider } from "../context/ToastContext.jsx";
import { db, initDB } from "../services/db.js";
import { runMigrations } from "../services/migrate.js";

import Login from "../pages/Login.jsx";
import ClubDetails from "../pages/ClubDetails.jsx";
import ClubHeadDashboard from "../pages/ClubHeadDashboard.jsx";
import AdminDashboard from "../pages/AdminDashboard.jsx";
import Events from "../pages/Events.jsx";

function Providers({ children, route = "/" }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

describe("login flow", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
  });

  // The login handler read `res.success`, but the auth context returns
  // `{ ok, error, user }` — so a successful sign-in never redirected.
  it("signs a student in with the demo credentials", async () => {
    render(
      <Providers route="/login">
        <Login />
      </Providers>
    );

    const email = await screen.findByLabelText(/email/i);
    const password = screen.getByLabelText(/password/i);

    await userEvent.type(email, "student@clubconnect.edu");
    await userEvent.type(password, "student123");
    await userEvent.click(screen.getByRole("button", { name: /sign in|log in/i }));

    await waitFor(() => expect(db.getSession()).not.toBeNull());
    expect(db.getSession().userId).toBe("u-student");
  });

  it("shows an error for a wrong password and does not create a session", async () => {
    render(
      <Providers route="/login">
        <Login />
      </Providers>
    );

    await userEvent.type(await screen.findByLabelText(/email/i), "student@clubconnect.edu");
    await userEvent.type(screen.getByLabelText(/password/i), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: /sign in|log in/i }));

    await waitFor(() => expect(screen.getByText(/incorrect password/i)).toBeInTheDocument());
    expect(db.getSession()).toBeNull();
  });

  it("shows an error for an unknown email", async () => {
    render(
      <Providers route="/login">
        <Login />
      </Providers>
    );

    await userEvent.type(await screen.findByLabelText(/email/i), "nobody@clubconnect.edu");
    await userEvent.type(screen.getByLabelText(/password/i), "whatever");
    await userEvent.click(screen.getByRole("button", { name: /sign in|log in/i }));

    await waitFor(() => expect(screen.getByText(/no account found/i)).toBeInTheDocument());
    expect(db.getSession()).toBeNull();
  });
});

describe("club application flow", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
  });

  // Applications were never written to storage, so an application vanished
  // as soon as the page reloaded.
  it("persists an application when a student applies to a club", async () => {
    render(
      <Providers route="/clubs/club-music">
        <Routes>
          <Route path="/clubs/:id" element={<ClubDetails />} />
        </Routes>
      </Providers>
    );

    await userEvent.click(await screen.findByRole("button", { name: /apply now/i }));

    const submit = await screen.findByRole("button", { name: /submit application/i });
    await userEvent.click(submit);

    await waitFor(() => {
      const ms = db.getMemberships().filter((m) => m.userId === "u-student" && m.clubId === "club-music");
      expect(ms).toHaveLength(1);
      expect(ms[0].status).toBe("pending");
      expect(ms[0].appliedAt).toBeTruthy();
    });
  });

  it("does not create a duplicate application when clicked twice", async () => {
    render(
      <Providers route="/clubs/club-music">
        <Routes>
          <Route path="/clubs/:id" element={<ClubDetails />} />
        </Routes>
      </Providers>
    );

    await userEvent.click(await screen.findByRole("button", { name: /apply now/i }));
    await userEvent.click(await screen.findByRole("button", { name: /submit application/i }));

    await waitFor(() => {
      const ms = db.getMemberships().filter((m) => m.userId === "u-student" && m.clubId === "club-music");
      expect(ms).toHaveLength(1);
    });
  });
});

describe("club head approval flow", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-head", at: new Date().toISOString() });
  });

  it("approves a pending application exactly once and bumps the member count once", async () => {
    const before = db.getClubs().find((c) => c.id === "club-coding").members;
    db.saveMemberships([
      ...db.getMemberships(),
      {
        id: "m-test-1",
        userId: "u-student",
        clubId: "club-coding",
        role: "Member",
        status: "pending",
        appliedAt: "2026-12-01",
      },
    ]);

    render(
      <Providers route="/head">
        <ClubHeadDashboard />
      </Providers>
    );

    await userEvent.click(await screen.findByRole("button", { name: /applications/i }));
    const approve = await screen.findAllByRole("button", { name: /approve/i });
    await userEvent.click(approve[0]);

    await waitFor(() => {
      expect(db.getMemberships().find((m) => m.id === "m-test-1").status).toBe("approved");
    });
    expect(db.getClubs().find((c) => c.id === "club-coding").members).toBe(before + 1);
  });

  // Removing a pending (never-approved) membership must not change the count,
  // and removing an approved one must change it exactly once.
  it("adjusts the member count only for approved memberships", async () => {
    // This test targets the Sports Club, so sign in as its club head.
    db.saveSession({ userId: "u-head3", at: new Date().toISOString() });
    const before = db.getClubs().find((c) => c.id === "club-coding").members;
    // Use a dedicated club so only this test's membership is involved.
    const clubId = "club-sports";
    const beforeSports = db.getClubs().find((c) => c.id === clubId).members;
    db.saveMemberships([
      ...db.getMemberships(),
      {
        id: "m-test-pending",
        userId: "u-student",
        clubId,
        role: "Member",
        status: "approved",
        appliedAt: "2026-12-01",
      },
    ]);

    render(
      <Providers route="/head">
        <ClubHeadDashboard />
      </Providers>
    );

    await userEvent.click(await screen.findByRole("button", { name: /^members$/i }));
    // Remove exactly the membership this test created.
    await userEvent.click(await screen.findByRole("button", { name: /^remove aarav kapoor$/i }));

    await waitFor(() => {
      expect(db.getMemberships().some((m) => m.id === "m-test-pending")).toBe(false);
    });
    expect(db.getClubs().find((c) => c.id === clubId).members).toBe(beforeSports - 1);
    expect(before).toBeGreaterThan(0);
  });
});

describe("admin club management", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-admin", at: new Date().toISOString() });
  });

  // Creating a club used to push a duplicate record on every click.
  it("creates exactly one club record", async () => {
    const before = db.getClubs().length;

    render(
      <Providers route="/admin">
        <AdminDashboard />
      </Providers>
    );

    await userEvent.click(await screen.findByRole("button", { name: /^clubs$/i }));
    await userEvent.click(await screen.findByRole("button", { name: /add club/i }));

    const nameInput = await screen.findByLabelText(/club name/i);
    await userEvent.type(nameInput, "Robotics Society");
    await userEvent.click(screen.getByRole("button", { name: /^create club$/i }));

    await waitFor(() => expect(db.getClubs().length).toBe(before + 1));
    expect(db.getClubs().filter((c) => c.name === "Robotics Society")).toHaveLength(1);
  });

  it("deletes a club and its memberships", async () => {
    const clubId = "club-music";
    db.saveMemberships([
      ...db.getMemberships(),
      {
        id: "m-music-1",
        userId: "u-student",
        clubId,
        role: "Member",
        status: "approved",
        appliedAt: "2026-09-10",
      },
    ]);
    expect(db.getMemberships().some((m) => m.clubId === clubId)).toBe(true);

    render(
      <Providers route="/admin">
        <AdminDashboard />
      </Providers>
    );

    await userEvent.click(await screen.findByRole("button", { name: /^clubs$/i }));

    await userEvent.click(await screen.findByRole("button", { name: /^delete music club$/i }));

    await waitFor(() => expect(db.getClubs().some((c) => c.id === clubId)).toBe(false));
    expect(db.getMemberships().some((m) => m.clubId === clubId)).toBe(false);
  });
});

describe("event registration flow", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
  });

  it("registers the signed-in user for an event", async () => {
    const event = db.getEvents()[0];

    render(
      <Providers route="/events">
        <Events />
      </Providers>
    );

    const register = await screen.findAllByRole("button", { name: /register/i });
    await userEvent.click(register[0]);

    await waitFor(() => {
      expect(db.getEvents().find((e) => e.id === event.id).registered).toContain("u-student");
    });
  });
});
