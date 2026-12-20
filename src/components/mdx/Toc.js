import { useEffect, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import Icon from "../ui/Icon";

// A heading counts as "current" once its top has passed this many px from the top of the window
// (the sticky header is 56px).
const ACTIVE_OFFSET = 112;

/**
 * The id of the heading the reader is in. Measured from scroll position, so it also behaves
 * when scrolling back up (an IntersectionObserver per heading does not).
 * @param {Array<{id: string}>} headings
 * @returns {string} Heading id, or "" above the first heading
 */
export function useActiveHeading(headings) {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const elements = headings.map((heading) => document.getElementById(heading.id)).filter(Boolean);
    if (elements.length === 0) {
      return undefined;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      let current = "";
      for (const element of elements) {
        if (element.getBoundingClientRect().top > ACTIVE_OFFSET) {
          break;
        }
        current = element.id;
      }
      setActiveId(current);
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [headings]);

  return activeId;
}

function TocList({ headings, activeId }) {
  return (
    <ul role="list" className="space-y-0.5">
      {headings.map((heading) => {
        const current = activeId === heading.id;
        return (
          <li key={heading.id} style={{ paddingLeft: `${(heading.level - 2) * 0.75}rem` }}>
            <a
              href={`#${heading.id}`}
              aria-current={current ? "location" : undefined}
              className={`flex min-h-8 items-center border-l-2 py-1 pl-3 text-meta leading-snug transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                current
                  ? "border-ink font-medium text-ink"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Table of contents for the right column (xl and up): sticky, scrolls on its own if long.
 * @param {Object} props
 * @param {Array<{id: string, text: string, level: number}>} props.headings
 * @param {string} props.activeId
 */
export function Toc({ headings, activeId }) {
  return (
    <nav aria-label="On this page" className="toc-nav sticky top-20 overflow-y-auto">
      <p className="mb-2 font-mono text-meta uppercase tracking-wider text-ink-muted">On this page</p>
      <TocList headings={headings} activeId={activeId} />
    </nav>
  );
}

/**
 * The same list as a disclosure for below xl, where there is no right column.
 * @param {Object} props
 * @param {Array<{id: string, text: string, level: number}>} props.headings
 * @param {string} props.activeId
 */
export function TocInline({ headings, activeId }) {
  return (
    <details className="group rounded-control border border-rule px-4 py-2">
      <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between font-mono text-meta uppercase tracking-wider text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span>On this page</span>
        <Icon
          as={CaretDown}
          size={14}
          className="transition-transform duration-fast group-open:rotate-180"
        />
      </summary>
      <nav aria-label="On this page" className="pb-2 pt-2">
        <TocList headings={headings} activeId={activeId} />
      </nav>
    </details>
  );
}
