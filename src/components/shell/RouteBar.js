import { useEffect, useRef, useState } from "react";
import Router from "next/router";

/** The bar itself, positioned by the parent. /kit renders it at a fixed progress. */
export function RouteBarView({ progress, visible }) {
  return (
    <div
      className={`h-full origin-left bg-accent transition-[transform,opacity] duration-slow ease-out-quart ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      style={{ transform: `scaleX(${progress})` }}
    />
  );
}

/**
 * 2px accent bar driven by Next.js router events. It only draws: it is `pointer-events-none`
 * and hidden from assistive tech (Next's route announcer already announces navigation), so it
 * can never block a click. It waits 120ms before showing, so prefetched, near-instant
 * navigations do not flash it. Under reduced motion the global rule removes the transitions.
 */
export default function RouteBar() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const shown = useRef(false);
  const timers = useRef({ delay: null, trickle: null, hide: null, reset: null });

  useEffect(() => {
    const clearTimers = () => {
      clearTimeout(timers.current.delay);
      clearInterval(timers.current.trickle);
      clearTimeout(timers.current.hide);
      clearTimeout(timers.current.reset);
    };

    const start = (_url, { shallow } = {}) => {
      if (shallow) return;
      clearTimers();
      timers.current.delay = setTimeout(() => {
        shown.current = true;
        setProgress(0.15);
        setVisible(true);
        // Ease towards 90% and wait; the real completion jumps to 100%.
        timers.current.trickle = setInterval(() => {
          setProgress((value) => value + (0.9 - value) * 0.12);
        }, 250);
      }, 120);
    };

    const finish = () => {
      clearTimers();
      if (!shown.current) return;
      shown.current = false;
      setProgress(1);
      timers.current.hide = setTimeout(() => setVisible(false), 200);
      timers.current.reset = setTimeout(() => setProgress(0), 560);
    };

    Router.events.on("routeChangeStart", start);
    Router.events.on("routeChangeComplete", finish);
    Router.events.on("routeChangeError", finish);

    return () => {
      Router.events.off("routeChangeStart", start);
      Router.events.off("routeChangeComplete", finish);
      Router.events.off("routeChangeError", finish);
      clearTimers();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5">
      <RouteBarView progress={progress} visible={visible} />
    </div>
  );
}
