import { useLayoutEffect, useRef } from "react";

/**
 * Makes `.section-reveal` sections fade in as they scroll into view.
 *
 * Why this exists: the previous implementation attached an IntersectionObserver
 * to a single `sectionRef` that was, on several pages, never bound to the
 * element actually carrying the `section-reveal` class. The CSS then left those
 * elements at `opacity: 0` forever — entire pages rendered invisible.
 *
 * Design notes:
 *  - The observer watches EVERY `.section-reveal` inside the container, so a
 *    missing `ref` can no longer hide content.
 *  - The hidden state is opt-in via the `reveal-pending` class, which only
 *    JavaScript adds. If this hook never runs (JS disabled, render error), the
 *    content stays visible instead of being stuck at opacity 0.
 *  - A MutationObserver picks up sections added later (e.g. club cards that
 *    render after the loading state).
 */
export function useReveal() {
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const revealed = new WeakSet();
    let observer = null;

    const reveal = (el) => {
      if (!el || revealed.has(el)) return;
      revealed.add(el);
      el.classList.remove("reveal-pending");
      el.classList.add("visible");
    };

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) reveal(entry.target);
          });
        },
        { threshold: 0.05, rootMargin: "0px 0px -32px 0px" }
      );
    }

    const targets = () => {
      const list = [];
      if (container.classList.contains("section-reveal")) list.push(container);
      container.querySelectorAll(".section-reveal").forEach((el) => list.push(el));
      return list;
    };

    const scan = () => {
      targets().forEach((el) => {
        if (revealed.has(el)) return;
        if (observer) {
          el.classList.add("reveal-pending");
          observer.observe(el);
        } else {
          reveal(el);
        }
      });
    };

    scan();

    // Sections rendered after the initial scan (async lists) are picked up here.
    const mutationObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => scan())
        : null;
    mutationObserver?.observe(container, { childList: true, subtree: true });

    // Safety net: if the observer never fires for an element that is already
    // on screen, reveal it manually. Elements further down stay hidden until
    // they are scrolled into view, which is the intended behaviour.
    const safetyNet = setTimeout(() => {
      const viewportHeight = window.innerHeight || 0;
      targets().forEach((el) => {
        if (revealed.has(el)) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportHeight && rect.bottom > 0) reveal(el);
      });
    }, 1200);

    return () => {
      observer?.disconnect();
      mutationObserver?.disconnect();
      clearTimeout(safetyNet);
    };
  }, []);

  return containerRef;
}
