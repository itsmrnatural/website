import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@lib/motion";

/**
 * Short confirmation message. The live region stays mounted, so screen readers announce
 * the text when it appears (a region that is inserted together with its text is often missed).
 * Position the message with `className`, e.g. "absolute right-0 top-full mt-2".
 *
 * @param {Object} props
 * @param {boolean} props.show - Whether the message is visible.
 */
export default function Toast({ show, children, className = "" }) {
  const reduceMotion = useReducedMotion();

  return (
    <div role="status" aria-live="polite">
      <AnimatePresence>
        {show && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: duration.base, ease }}
            className={`rounded-control border border-rule bg-ink text-paper px-3 py-1.5 font-mono text-meta whitespace-nowrap ${className}`.trim()}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
