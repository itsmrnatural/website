export default function Chip({
  active = false,
  onClick,
  size = "md",
  className = "",
  children,
  ...rest
}) {
  const base = [
    "inline-flex items-center gap-1.5 rounded-chip border font-mono transition-colors duration-fast",
    size === "sm" ? "px-1.5 py-0.5 text-micro" : "px-2 py-0.5 text-meta",
    active
      ? "border-ink bg-ink text-paper"
      : "border-rule bg-transparent text-ink-muted",
    onClick && !active ? "hover:border-ink/40 hover:text-ink" : "",
    onClick
      ? "cursor-pointer active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={base} {...rest}>
        {children}
      </button>
    );
  }

  return (
    <span className={base} {...rest}>
      {children}
    </span>
  );
}
