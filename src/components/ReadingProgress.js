import { useEffect, useRef } from "react";

/**
 * Reading progress: a 2px bar at the top of the window, filled by how far through the
 * article the reader is. Mounted only on blog posts (it used to be in _app, on every page).
 *
 * No motion library and no React state: a passive scroll listener, throttled with
 * requestAnimationFrame, writes the transform straight to the element.
 *
 * @param {Object} props
 * @param {string} [props.target] - Selector of the element being read
 */
export default function ReadingProgress({ target = "article" }) {
  const bar = useRef(null);

  useEffect(() => {
    const element = bar.current;
    const article = document.querySelector(target);
    if (!element || !article) {
      return undefined;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = article.getBoundingClientRect();
      const distance = rect.height - window.innerHeight; // how far the article can scroll
      const progress = distance > 0 ? -rect.top / distance : rect.top < 0 ? 1 : 0;
      element.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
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
  }, [target]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-ink"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
