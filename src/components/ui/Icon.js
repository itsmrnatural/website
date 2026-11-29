export default function Icon({
  as: Glyph,
  size = 18,
  weight = "regular",
  label,
  className = "",
  ...rest
}) {
  if (!Glyph) return null;

  return (
    <Glyph
      size={size}
      weight={weight}
      aria-hidden={label ? undefined : true}
      aria-label={label || undefined}
      role={label ? "img" : undefined}
      className={`shrink-0 ${className}`.trim()}
      {...rest}
    />
  );
}
