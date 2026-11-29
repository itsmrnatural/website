import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@lib/motion";

export default function Toast({ show, children, className = "" }) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          aria-live="polite"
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
  );
}
