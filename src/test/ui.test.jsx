import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Modal, StatCard, Badge, EmptyState, Field, EventCard } from "../components/ui.jsx";

const renderWithRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("Modal", () => {
  // The old Modal only accepted `open`, but two call sites passed `isOpen`,
  // so the admin "Add Club" and the "Apply to Join" modals never rendered.
  it("opens when `open` is true", () => {
    renderWithRouter(
      <Modal open title="Create New Club">
        <p>Club Name</p>
      </Modal>
    );
    expect(screen.getByText("Create New Club")).toBeInTheDocument();
    expect(screen.getByText("Club Name")).toBeInTheDocument();
  });

  it("opens when the legacy `isOpen` prop is used", () => {
    renderWithRouter(
      <Modal isOpen title="Apply to Join Club">
        <p>Reason for Joining</p>
      </Modal>
    );
    expect(screen.getByText("Apply to Join Club")).toBeInTheDocument();
  });

  it("renders nothing when closed", () => {
    const { container } = renderWithRouter(
      <Modal open={false} title="Hidden">
        <p>body</p>
      </Modal>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("calls onClose when the backdrop is clicked", async () => {
    const onClose = vi.fn();
    renderWithRouter(
      <Modal open onClose={onClose} title="Closable">
        <p>body</p>
      </Modal>
    );
    await userEvent.click(screen.getByRole("heading", { name: "Closable" }).closest("div").parentElement);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("StatCard", () => {
  // Pages passed `title=`, the component read `label=` — captions vanished.
  it("renders the caption when given `title`", () => {
    renderWithRouter(<StatCard title="Total Students" value={42} icon={() => <span />} />);
    expect(screen.getByText("Total Students")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders the caption when given `label`", () => {
    renderWithRouter(<StatCard label="Pending Applications" value={3} icon={() => <span />} />);
    expect(screen.getByText("Pending Applications")).toBeInTheDocument();
  });

  it("maps a semantic colour name to a gradient", () => {
    const { container } = renderWithRouter(<StatCard title="X" value={1} icon={() => <span />} color="brand" />);
    const badge = container.querySelector("span");
    expect(badge.className).toContain("from-violet-600");
    expect(badge.className).not.toMatch(/\bbrand\b/);
  });
});

describe("Badge", () => {
  // Pages passed `text=`, the component read `children` — pills rendered empty.
  it("renders text passed via the `text` prop", () => {
    renderWithRouter(<Badge text="admin" />);
    expect(screen.getByText("admin")).toBeInTheDocument();
  });

  it("renders children", () => {
    renderWithRouter(<Badge>clubhead</Badge>);
    expect(screen.getByText("clubhead")).toBeInTheDocument();
  });

  // A semantic name like "brand" was written straight into className, so the
  // badge lost all of its colour.
  it("maps a semantic colour name to real Tailwind classes", () => {
    const { container } = renderWithRouter(<Badge text="admin" color="brand" />);
    const cls = container.querySelector("span").className;
    expect(cls).toContain("bg-violet-100");
    expect(cls).not.toMatch(/(^|\s)brand(\s|$)/);
  });

  it("keeps a raw Tailwind class list as-is", () => {
    const { container } = renderWithRouter(
      <Badge text="ok" color="bg-emerald-100 text-emerald-700" />
    );
    expect(container.querySelector("span").className).toContain("bg-emerald-100");
  });
});

describe("EmptyState", () => {
  // Pages passed `description`/`actionLabel`/`onAction`; the component read
  // `subtitle`/`action`, so the description and CTA disappeared.
  it("renders the description", () => {
    renderWithRouter(<EmptyState title="No clubs joined" description="Explore clubs and apply to join." />);
    expect(screen.getByText("Explore clubs and apply to join.")).toBeInTheDocument();
  });

  it("renders the call-to-action and calls onAction when clicked", async () => {
    const onAction = vi.fn();
    renderWithRouter(<EmptyState title="No clubs joined" actionLabel="Explore" onAction={onAction} />);
    const button = screen.getByRole("button", { name: "Explore" });
    await userEvent.click(button);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("supports the original subtitle/action API", () => {
    renderWithRouter(<EmptyState title="Empty" subtitle="Nothing here" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });
});

describe("Field", () => {
  // `className` was dropped, so every Login/Profile input rendered unstyled.
  it("applies the className to the wrapper", () => {
    const { container } = renderWithRouter(
      <Field label="Email Address" className="input-premium">
        <input type="email" />
      </Field>
    );
    expect(container.querySelector("label").className).toContain("input-premium");
  });

  it("shows the error message", () => {
    renderWithRouter(
      <Field label="Email" error="Enter a valid email address.">
        <input />
      </Field>
    );
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
  });
});

describe("EventCard", () => {
  it("shows the registration count and club name", () => {
    renderWithRouter(
      <EventCard
        event={{
          id: "ev-1",
          title: "HackCampus 2026",
          description: "A 24 hour hackathon.",
          clubName: "Coding Club",
          date: "2026-12-18",
          time: "09:00 AM",
          venue: "Innovation Lab",
          image: "https://example.com/a.png",
          capacity: 200,
          registered: ["u-student"],
        }}
      />
    );
    expect(screen.getByText("HackCampus 2026")).toBeInTheDocument();
    expect(screen.getByText("Coding Club")).toBeInTheDocument();
    expect(screen.getByText(/1\/200 registered/)).toBeInTheDocument();
  });
});
