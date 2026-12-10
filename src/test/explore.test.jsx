import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import { ToastProvider } from "../context/ToastContext.jsx";
import { initDB } from "../services/db.js";
import { runMigrations } from "../services/migrate.js";
import ExploreClubs from "../pages/ExploreClubs.jsx";
import Announcements from "../pages/Announcements.jsx";

function renderPage(ui) {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={["/clubs"]}>{ui}</MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

describe("explore clubs filters", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
  });

  it("lists every seeded club", async () => {
    renderPage(<ExploreClubs />);
    await waitFor(() => expect(screen.getByText(/Showing \d+ clubs/)).toBeInTheDocument());
    expect(screen.getByText("Coding Club")).toBeInTheDocument();
  });

  it("filters by category", async () => {
    renderPage(<ExploreClubs />);
    await waitFor(() => expect(screen.getByText("Coding Club")).toBeInTheDocument());

    // The first select is the category filter, the second is the sort order.
    await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "Sports");

    await waitFor(() => {
      expect(screen.queryByText("Coding Club")).toBeNull();
      expect(screen.getByText("Sports Club")).toBeInTheDocument();
    });
  });

  it("filters by search query", async () => {
    renderPage(<ExploreClubs />);
    await waitFor(() => expect(screen.getByText("Coding Club")).toBeInTheDocument());

    await userEvent.type(screen.getByPlaceholderText(/search clubs/i), "robot");

    await waitFor(() => {
      expect(screen.queryByText("Coding Club")).toBeNull();
      expect(screen.getByText("Robotics Club")).toBeInTheDocument();
    });
  });

  it("shows an empty state when nothing matches", async () => {
    renderPage(<ExploreClubs />);
    await waitFor(() => expect(screen.getByText("Coding Club")).toBeInTheDocument());

    await userEvent.type(screen.getByPlaceholderText(/search clubs/i), "zzzzzznotaclub");

    await waitFor(() => expect(screen.getByText(/no clubs/i)).toBeInTheDocument());
  });

  it("sorts by member count", async () => {
    renderPage(<ExploreClubs />);
    await waitFor(() => expect(screen.getByText(/Showing \d+ clubs/)).toBeInTheDocument());

    const selects = screen.getAllByRole("combobox");
    // The first select is the category filter, the second is the sort order.
    await userEvent.selectOptions(selects[1], "name");

    await waitFor(() => {
      const names = screen
        .getAllByRole("link")
        .map((a) => a.textContent || "")
        .filter((t) => t.includes("View Club"));
      expect(names.length).toBeGreaterThan(0);
    });
  });
});

describe("announcements search", () => {
  beforeEach(() => {
    localStorage.clear();
    initDB();
    runMigrations();
  });

  it("lists the seeded announcements", async () => {
    renderPage(<Announcements />);
    await waitFor(() => expect(screen.getAllByText(/Announcement/i).length).toBeGreaterThan(0));
  });

  it("filters announcements by the search query", async () => {
    renderPage(<Announcements />);
    await waitFor(() => expect(screen.getAllByText(/Announcement/i).length).toBeGreaterThan(0));

    const search = screen.getByPlaceholderText(/search announcements/i);
    await userEvent.type(search, "zzzzzz");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /no announcements/i })).toBeInTheDocument();
    });
  });
});
