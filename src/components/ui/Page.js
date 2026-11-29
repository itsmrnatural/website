const widths = {
  wide: "max-w-wide",
  measure: "max-w-measure",
};

/**
 * Page container. Owns the horizontal padding and vertical rhythm so pages
 * never set their own outer spacing.
 *
 * @param {Object} props
 * @param {"wide"|"measure"} [props.width] - `wide` for lists, `measure` for reading.
 */
export default function Page({ width = "wide", className = "", children }) {
  return (
    <div
      className={`mx-auto w-full ${widths[width] || widths.wide} px-4 sm:px-6 py-10 sm:py-16 space-y-14 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
