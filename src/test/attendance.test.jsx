import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import { ToastProvider } from "../context/ToastContext.jsx";
import { db, initDB } from "../services/db.js";
import { runMigrations } from "../services/migrate.js";
import ClubHeadDashboard from "../pages/ClubHeadDashboard.jsx";

function renderHead() {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={["/head"]}>
            <ClubHeadDashboard />
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

/** Picks the seeded event in the attendance tab's <select>. */
async function selectEvent(event) {
  const select = await screen.findByRole("combobox");
  await userEvent.selectOptions(select, event.id);
}

describe("attendance marking", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-head", at: new Date().toISOString() });
  });

  // An event with one registered student under the Coding Club.
  function seedEventWithRegistration() {
    const event = db.getEvents().find((e) => e.clubId === "club-coding") || db.getEvents()[0];
    db.saveEvents(
      db.getEvents().map((e) =>
        e.id === event.id ? { ...e, clubId: "club-coding", clubName: "Coding Club", registered: ["u-student"] } : e
      )
    );
    return event;
  }

  it("shows an explicit status for every registered student", async () => {
    const event = seedEventWithRegistration();
    // Clear any seeded attendance so the student starts in the
    // "not marked" state.
    db.saveAttendance(db.getAttendance().filter((a) => a.eventId !== event.id));
    renderHead();

    await userEvent.click(await screen.findByRole("button", { name: /^attendance$/i }));
    await selectEvent(event);

    await waitFor(() => expect(screen.getByText("Not marked")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /^present$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^absent$/i })).toBeInTheDocument();
  });

  it("records a student as present", async () => {
    const event = seedEventWithRegistration();
    renderHead();

    await userEvent.click(await screen.findByRole("button", { name: /^attendance$/i }));
    await selectEvent(event);

    const present = await screen.findAllByRole("button", { name: /^present$/i });
    await userEvent.click(present[0]);

    await waitFor(() => {
      const rec = db.getAttendance().find((a) => a.eventId === event.id && a.userId === "u-student");
      expect(rec).toBeDefined();
      expect(rec.present).toBe(true);
    });
  });

  it("records a student as absent", async () => {
    const event = seedEventWithRegistration();
    renderHead();

    await userEvent.click(await screen.findByRole("button", { name: /^attendance$/i }));
    await selectEvent(event);

    const absent = await screen.findAllByRole("button", { name: /^absent$/i });
    await userEvent.click(absent[0]);

    await waitFor(() => {
      const rec = db.getAttendance().find((a) => a.eventId === event.id && a.userId === "u-student");
      expect(rec).toBeDefined();
      expect(rec.present).toBe(false);
    });
  });

  // Marking twice used to create two attendance rows for the same student.
  it("updates the existing record instead of duplicating it", async () => {
    const event = seedEventWithRegistration();
    renderHead();

    await userEvent.click(await screen.findByRole("button", { name: /^attendance$/i }));
    await selectEvent(event);

    const present = await screen.findAllByRole("button", { name: /^present$/i });
    await userEvent.click(present[0]);

    await waitFor(() =>
      expect(db.getAttendance().some((a) => a.eventId === event.id && a.userId === "u-student")).toBe(true)
    );

    const absent = await screen.findAllByRole("button", { name: /^absent$/i });
    await userEvent.click(absent[0]);

    await waitFor(() => {
      const rows = db.getAttendance().filter((a) => a.eventId === event.id && a.userId === "u-student");
      expect(rows).toHaveLength(1);
      expect(rows[0].present).toBe(false);
    });
  });
});
