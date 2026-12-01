/**
 * Short confirmation message. The live region stays mounted, so screen readers announce
 * the text when it appears (a region that is inserted together with its text is often missed).
 * Position the message with `className`, e.g. "absolute right-0 top-full mt-2".
 *
 * The entry fade is CSS-only through @starting-style, so it needs no motion library and the
 * global reduced-motion rule already zeroes it. The exit is immediate.
 *
 * @param {Object} props
 * @param {boolean} props.show - Whether the message is visible.
 */
export default function Toast({ show, children, className = "" }) {
  return (
    <div role="status" aria-live="polite">
      {show && (
        <div
          className={`rounded-control border border-rule bg-ink text-paper px-3 py-1.5 font-mono text-meta whitespace-nowrap transition-[opacity,translate] duration-base ease-out-quart starting:opacity-0 starting:-translate-y-1 ${className}`.trim()}
        >
          {children}
        </div>
      )}
    </div>
  );
}
