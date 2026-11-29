/**
 * Motion tokens for animation driven from JS (framer-motion).
 * CSS transitions use the same values through the duration-fast / duration-base /
 * duration-slow utilities in globals.css. Keep the two in step.
 */
export const duration = { fast: 0.12, base: 0.2, slow: 0.32 };

/** The one easing curve (ease-out-quart), same as --ease-out-quart in globals.css. */
export const ease = [0.22, 1, 0.36, 1];

/** The single entry reveal per page: opacity and 8px, 240ms, no delay. */
export const reveal = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.24, ease },
};
