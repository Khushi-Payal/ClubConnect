import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import { ToastProvider } from "../context/ToastContext.jsx";
import { db, initDB } from "../services/db.js";
import { runMigrations } from "../services/migrate.js";
import Navbar from "../components/Navbar.jsx";

function renderNavbar() {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={["/"]}>
            <Navbar />
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

describe("navbar notifications", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
  });

  it("shows no badge when there are no notifications", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    const { container } = renderNavbar();

    await waitFor(() => expect(screen.getByLabelText(/notifications/i)).toBeInTheDocument());
    expect(container.querySelector(".bg-red-500")).toBeNull();
  });

  it("shows the unread count in the badge", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    db.saveNotifications([
      { id: "n1", userId: "u-student", title: "Approved", body: "Welcome to Coding Club", read: false, at: new Date().toISOString() },
      { id: "n2", userId: "u-student", title: "Event", body: "Hackathon starts soon", read: false, at: new Date().toISOString() },
      { id: "n3", userId: "u-student", title: "Old", body: "Already read", read: true, at: new Date().toISOString() },
    ]);

    const { container } = renderNavbar();

    await waitFor(() => {
      const badge = container.querySelector(".bg-red-500");
      expect(badge).not.toBeNull();
      expect(badge.textContent).toBe("2");
    });
  });

  it("clears the badge when the bell is opened", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    db.saveNotifications([
      { id: "n1", userId: "u-student", title: "Approved", body: "Welcome", read: false, at: new Date().toISOString() },
    ]);

    const { container } = renderNavbar();

    await waitFor(() => expect(container.querySelector(".bg-red-500")).not.toBeNull());

    await userEvent.click(screen.getByLabelText(/notifications/i));

    await waitFor(() => expect(container.querySelector(".bg-red-500")).toBeNull());
    expect(db.getNotifications()[0].read).toBe(true);
  });

  it("opens the notification list and shows the messages", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    db.saveNotifications([
      { id: "n1", userId: "u-student", title: "Approved", body: "Welcome to Coding Club", read: false, at: new Date().toISOString() },
    ]);

    renderNavbar();

    await userEvent.click(await screen.findByLabelText(/notifications/i));

    await waitFor(() => expect(screen.getByText("Approved")).toBeInTheDocument());
    expect(screen.getByText("Welcome to Coding Club")).toBeInTheDocument();
  });

  it("hides the notification bell for anonymous visitors", async () => {
    renderNavbar();
    await waitFor(() => expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument());
    expect(screen.queryByLabelText(/notifications/i)).toBeNull();
  });
});
