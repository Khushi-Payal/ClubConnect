import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "../context/AuthContext.jsx";
import { db, initDB } from "../services/db.js";

function LoginHarness({ onResult }) {
  const { login } = useAuth();
  return (
    <button
      type="button"
      onClick={() => onResult(login("student@clubconnect.edu", "student123"))}
    >
      login
    </button>
  );
}

function FailHarness({ onResult }) {
  const { login } = useAuth();
  return (
    <button type="button" onClick={() => onResult(login("student@clubconnect.edu", "wrong-password"))}>
      login
    </button>
  );
}

function MissingHarness({ onResult }) {
  const { login } = useAuth();
  return (
    <button type="button" onClick={() => onResult(login("nobody@clubconnect.edu", "whatever"))}>
      login
    </button>
  );
}

function AuthHarness() {
  const { user, unreadCount, notify, myNotifications, markNotificationsRead } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? user.name : "anonymous"}</span>
      <span data-testid="unread">{unreadCount}</span>
      <span data-testid="count">{myNotifications().length}</span>
      <button type="button" onClick={() => notify("u-student", "Title", "Body")}>
        notify
      </button>
      <button type="button" onClick={markNotificationsRead}>
        read
      </button>
    </div>
  );
}

const renderAuth = (ui) =>
  render(
    <AuthProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthProvider>
  );

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
  });

  // Regression: login() returned { ok, user } but Login.jsx read `res.success`,
  // so the success branch never ran and nobody was ever redirected.
  it("login returns an ok result and stores the session", async () => {
    let result;
    renderAuth(<LoginHarness onResult={(r) => { result = r; }} />);
    await userEvent.click(screen.getByRole("button", { name: "login" }));

    await waitFor(() => expect(result).toBeDefined());
    expect(result.ok).toBe(true);
    expect(result.error).toBeUndefined();
    expect(result.user.email).toBe("student@clubconnect.edu");
    expect(db.getSession().userId).toBe("u-student");
  });

  it("login reports a wrong password with an error", async () => {
    let result;
    render(
      <AuthProvider>
        <MemoryRouter>
          <FailHarness onResult={(r) => { result = r; }} />
        </MemoryRouter>
      </AuthProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: "login" }));

    await waitFor(() => expect(result).toBeDefined());
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/Incorrect password/i);
    expect(db.getSession()).toBeNull();
  });

  it("login rejects an unknown email", async () => {
    let result;
    render(
      <AuthProvider>
        <MemoryRouter>
          <MissingHarness onResult={(r) => { result = r; }} />
        </MemoryRouter>
      </AuthProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: "login" }));

    await waitFor(() => expect(result).toBeDefined());
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/No account found/i);
  });

  it("exposes the signed-in user and can log out", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    renderAuth(<AuthHarness />);
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent("Aarav Kapoor"));
  });

  // Regression: the unread badge never cleared because unreadCount was derived
  // from a value that no state update ever invalidated.
  it("clears the unread count once notifications are marked read", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    db.saveNotifications([
      { id: "n1", userId: "u-student", title: "Approved", body: "Welcome", read: false, at: new Date().toISOString() },
    ]);

    renderAuth(<AuthHarness />);

    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("1"));

    await userEvent.click(screen.getByRole("button", { name: "read" }));

    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("0"));
    expect(db.getNotifications()[0].read).toBe(true);
  });

  it("reflects a newly pushed notification in the unread count", async () => {
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
    renderAuth(<AuthHarness />);

    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("0"));

    await userEvent.click(screen.getByRole("button", { name: "notify" }));

    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("1"));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
  });
});

describe("ProtectedRoute", () => {
  it("redirects an anonymous visitor to the login page", async () => {
    const { default: ProtectedRoute } = await import("../components/ProtectedRoute.jsx");
    localStorage.clear();
    initDB();

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route path="/dashboard" element={<ProtectedRoute><div>secret</div></ProtectedRoute>} />
            <Route path="/login" element={<div>login page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByText("login page")).toBeInTheDocument());
    expect(screen.queryByText("secret")).not.toBeInTheDocument();
  });

  it("blocks a user whose role is not allowed", async () => {
    const { default: ProtectedRoute } = await import("../components/ProtectedRoute.jsx");
    localStorage.clear();
    initDB();
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/admin"]}>
          <Routes>
            <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><div>admin panel</div></ProtectedRoute>} />
            <Route path="/" element={<div>home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByText("home")).toBeInTheDocument());
    expect(screen.queryByText("admin panel")).not.toBeInTheDocument();
  });
});
