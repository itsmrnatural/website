const widths = {
  wide: "max-w-wide",
  measure: "max-w-measure",
  // Blog post: a 48rem reading column that leans left, with a sidenote margin on the left and
  // a table of contents on the right (xl and up). Wider than `wide`, so it has its own step.
  post: "max-w-post",
};

/**
 * Page container. Owns the horizontal padding and vertical rhythm so pages
 * never set their own outer spacing.
 *
 * @param {Object} props
 * @param {"wide"|"measure"|"post"} [props.width] - `wide` for lists, `measure` for reading,
 *   `post` for a blog post with margin columns.
 */
export default function Page({ width = "wide", className = "", children }) {
  return (
    <div
      className={`mx-auto w-full ${widths[width] || widths.wide} px-4 sm:px-6 py-8 sm:py-12 space-y-10 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
