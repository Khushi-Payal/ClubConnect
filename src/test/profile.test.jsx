import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import { ToastProvider } from "../context/ToastContext.jsx";
import { db, initDB } from "../services/db.js";
import { runMigrations } from "../services/migrate.js";
import Profile from "../pages/Profile.jsx";
import Signup from "../pages/Signup.jsx";

function renderProfile() {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={["/profile"]}>
            <Profile />
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

function renderSignup() {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={["/signup"]}>
            <Signup />
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

describe("profile password change", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
  });

  // The page checked `if (!validatePassword(...))`, but validatePassword
  // returns an error STRING — so every valid password was rejected and the
  // change silently did nothing.
  it("accepts a valid password and persists it", async () => {
    renderProfile();

    const current = await screen.findByLabelText(/current password/i);
    const next = screen.getByLabelText(/^new password$/i);
    const confirm = screen.getByLabelText(/confirm/i);

    await userEvent.type(current, "student123");
    await userEvent.type(next, "newpass123");
    await userEvent.type(confirm, "newpass123");
    await userEvent.click(screen.getByRole("button", { name: /update password|change password/i }));

    await waitFor(() => {
      expect(db.getUsers().find((u) => u.id === "u-student").password).toBe("newpass123");
    });
  });

  it("rejects a password that does not match the confirmation", async () => {
    renderProfile();

    await userEvent.type(await screen.findByLabelText(/current password/i), "student123");
    await userEvent.type(screen.getByLabelText(/^new password$/i), "newpass123");
    await userEvent.type(screen.getByLabelText(/confirm/i), "different123");
    await userEvent.click(screen.getByRole("button", { name: /update password|change password/i }));

    await waitFor(() => {
      expect(db.getUsers().find((u) => u.id === "u-student").password).toBe("student123");
    });
  });

  it("rejects a wrong current password", async () => {
    renderProfile();

    await userEvent.type(await screen.findByLabelText(/current password/i), "not-my-password");
    await userEvent.type(screen.getByLabelText(/^new password$/i), "newpass123");
    await userEvent.type(screen.getByLabelText(/confirm/i), "newpass123");
    await userEvent.click(screen.getByRole("button", { name: /update password|change password/i }));

    await waitFor(() => {
      expect(db.getUsers().find((u) => u.id === "u-student").password).toBe("student123");
    });
  });
});

describe("signup", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
  });

  it("creates a student account and signs them in", async () => {
    renderSignup();

    await userEvent.type(await screen.findByLabelText(/full name/i), "Test Student");
    await userEvent.type(screen.getByLabelText(/email/i), "test.student@clubconnect.edu");
    await userEvent.type(screen.getByLabelText(/student id/i), "CS-2026-999");
    await userEvent.selectOptions(screen.getByLabelText(/department/i), "Computer Science");
    await userEvent.selectOptions(screen.getByLabelText(/year/i), "2nd Year");
    await userEvent.type(screen.getByLabelText(/^password$/i), "testpass123");
    await userEvent.type(screen.getByLabelText(/confirm/i), "testpass123");

    await userEvent.click(screen.getByRole("button", { name: /create account|sign up/i }));

    await waitFor(() => {
      const created = db.getUsers().find((u) => u.email === "test.student@clubconnect.edu");
      expect(created).toBeDefined();
      expect(created.role).toBe("student");
    });
    expect(db.getSession()).not.toBeNull();
  });

  it("refuses a duplicate email", async () => {
    renderSignup();

    await userEvent.type(await screen.findByLabelText(/full name/i), "Test Student");
    await userEvent.type(screen.getByLabelText(/email/i), "student@clubconnect.edu");
    await userEvent.type(screen.getByLabelText(/student id/i), "CS-2026-998");
    await userEvent.selectOptions(screen.getByLabelText(/department/i), "Computer Science");
    await userEvent.selectOptions(screen.getByLabelText(/year/i), "2nd Year");
    await userEvent.type(screen.getByLabelText(/^password$/i), "testpass123");
    await userEvent.type(screen.getByLabelText(/confirm/i), "testpass123");

    await userEvent.click(screen.getByRole("button", { name: /create account|sign up/i }));

    await waitFor(() => {
      expect(db.getUsers().filter((u) => u.email === "student@clubconnect.edu")).toHaveLength(1);
    });
    expect(db.getSession()).toBeNull();
  });
});
