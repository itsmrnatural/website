/**
 * The page's one entry reveal: opacity and 8px, 240ms, on the shared ease-out-quart
 * curve (docs/redesign-plan.md, "Shape, space, motion"). Wrap a page's content once.
 *
 * CSS only, through @starting-style, so the content is in the server HTML and visible
 * without waiting for hydration (a framer `initial={{ opacity: 0 }}` hides it until JS
 * runs). It plays on first paint and on client-side route changes; a browser without
 * @starting-style just shows the content. The global prefers-reduced-motion rule in
 * globals.css already zeroes transition durations. The end state sets no transform, so
 * the wrapper never becomes a containing block for fixed or absolute descendants.
 */
export default function Reveal({ className = "", children, ...rest }) {
  return (
    <div
      className={`transition-[opacity,translate] duration-[240ms] ease-out-quart starting:opacity-0 starting:translate-y-2 ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
