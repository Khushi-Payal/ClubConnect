import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { useReveal } from "../hooks/useReveal.js";

function RevealFixture() {
  const ref = useReveal();
  return (
    <div ref={ref}>
      <section className="section-reveal">First</section>
      <section className="section-reveal">Second</section>
    </div>
  );
}

describe("useReveal", () => {
  // The original implementation observed a single element that was never
  // bound to the `.section-reveal` sections, so the CSS left every one of
  // them at `opacity: 0` — the whole page rendered invisible.
  it("reveals every section inside the container", () => {
    render(<RevealFixture />);
    const sections = document.querySelectorAll(".section-reveal");
    expect(sections).toHaveLength(2);
    sections.forEach((el) => {
      expect(el.className).toContain("visible");
      expect(el.className).not.toContain("reveal-pending");
    });
  });

  it("does not throw when the ref is never attached", () => {
    function Empty() {
      useReveal();
      return <div>nothing</div>;
    }
    expect(() => render(<Empty />)).not.toThrow();
  });
});
