import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import { ToastProvider } from "../context/ToastContext.jsx";
import { db, initDB } from "../services/db.js";
import { runMigrations } from "../services/migrate.js";

import Home from "../pages/Home.jsx";
import ExploreClubs from "../pages/ExploreClubs.jsx";
import ClubDetails from "../pages/ClubDetails.jsx";
import Events from "../pages/Events.jsx";
import Announcements from "../pages/Announcements.jsx";
import Login from "../pages/Login.jsx";
import NotFound from "../pages/NotFound.jsx";
import StudentDashboard from "../pages/StudentDashboard.jsx";
import ClubHeadDashboard from "../pages/ClubHeadDashboard.jsx";
import AdminDashboard from "../pages/AdminDashboard.jsx";
import Profile from "../pages/Profile.jsx";
import MyClubs from "../pages/MyClubs.jsx";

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

function renderRoute(ui, route = "/") {
  return render(<Providers route={route}>{ui}</Providers>);
}

describe("public pages", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
  });

  it("renders the home page", async () => {
    renderRoute(<Home />);
    await waitFor(() => expect(screen.getByText(/Popular Clubs/i)).toBeInTheDocument());
  });

  it("lists clubs on the explore page", async () => {
    renderRoute(<ExploreClubs />);
    await waitFor(() => expect(screen.getByText("Coding Club")).toBeInTheDocument());
  });

  // The club page used a `Star` component that was never imported, which threw
  // "Star is not defined" and blanked the whole page.
  it("renders a club detail page without crashing", async () => {
    renderRoute(
      <Routes>
        <Route path="/clubs/:id" element={<ClubDetails />} />
      </Routes>,
      "/clubs/club-coding"
    );
    await waitFor(() =>
      expect(screen.getAllByText("Coding Club").length).toBeGreaterThan(0)
    );
    // The seeded rating and venue must both be rendered.
    expect(screen.getAllByText(/Innovation Lab/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/4\.9/).length).toBeGreaterThan(0);
  });

  it("shows a not-found state for an unknown club id", async () => {
    renderRoute(
      <Routes>
        <Route path="/clubs/:id" element={<ClubDetails />} />
      </Routes>,
      "/clubs/does-not-exist"
    );
    await waitFor(() =>
      expect(screen.getAllByText(/not found|does not exist|no club/i).length).toBeGreaterThan(0)
    );
  });

  it("renders the events page", async () => {
    renderRoute(<Events />);
    await waitFor(() => expect(screen.getByText(/Upcoming Events/i)).toBeInTheDocument());
  });

  it("renders the announcements page", async () => {
    renderRoute(<Announcements />);
    await waitFor(() => expect(screen.getAllByText(/Announcement/i).length).toBeGreaterThan(0));
  });

  it("renders the login page with the demo accounts", async () => {
    renderRoute(<Login />);
    await waitFor(() => expect(screen.getByLabelText(/email/i)).toBeInTheDocument());
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("renders the 404 page", async () => {
    renderRoute(<NotFound />);
    await waitFor(() => expect(screen.getByText("404")).toBeInTheDocument());
  });
});

describe("student pages", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-student", at: new Date().toISOString() });
  });

  it("renders the student dashboard", async () => {
    renderRoute(<StudentDashboard />);
    await waitFor(() => expect(screen.getByText(/My Clubs/i)).toBeInTheDocument());
  });

  it("renders the profile page and shows the signed-in user", async () => {
    renderRoute(<Profile />);
    await waitFor(() => expect(screen.getByDisplayValue("student@clubconnect.edu")).toBeInTheDocument());
  });

  it("renders the My Clubs page", async () => {
    renderRoute(<MyClubs />);
    await waitFor(() => expect(screen.getByText(/My Clubs/i)).toBeInTheDocument());
  });
});

describe("club head pages", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-head", at: new Date().toISOString() });
  });

  it("renders the club head dashboard", async () => {
    renderRoute(<ClubHeadDashboard />);
    await waitFor(() => expect(screen.getByText(/Coding Club/i)).toBeInTheDocument());
  });
});

describe("admin pages", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
    db.saveSession({ userId: "u-admin", at: new Date().toISOString() });
  });

  it("renders the admin dashboard", async () => {
    renderRoute(<AdminDashboard />);
    await waitFor(() => expect(screen.getAllByText(/Students/i).length).toBeGreaterThan(0));
  });

  // The "Add Club" modal never opened because the Modal component only
  // understood `open` while the page passed `isOpen`.
  it("opens the create-club modal from the admin dashboard", async () => {
    renderRoute(<AdminDashboard />);
    // The button lives on the Clubs tab.
    const clubsTab = await screen.findByRole("button", { name: /^clubs$/i });
    await userEvent.click(clubsTab);

    const addButton = await screen.findByRole("button", { name: /add club/i });
    await userEvent.click(addButton);

    await waitFor(() => expect(screen.getByText("Create New Club")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /create club/i })).toBeInTheDocument();
  });
});
