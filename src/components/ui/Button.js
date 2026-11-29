import Link from "next/link";

const variantClasses = {
  primary: "bg-ink text-paper border border-ink hover:bg-ink/90",
  secondary: "bg-transparent text-ink border border-rule hover:border-ink/40 hover:bg-ink/5",
  ghost: "bg-transparent text-ink-muted border border-transparent hover:text-ink hover:bg-ink/5",
  icon: "bg-transparent text-ink-muted border border-rule hover:text-ink hover:border-ink/40 hover:bg-ink/5",
};

const sizeClasses = {
  sm: "h-8 px-3 text-meta gap-1.5",
  md: "h-10 px-4 text-body gap-2",
};

const iconSizeClasses = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
};

export default function Button({
  variant = "secondary",
  size = "md",
  href,
  external = false,
  label,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  const isIcon = variant === "icon";
  const classes = [
    "inline-flex items-center justify-center rounded-control font-medium",
    "transition-colors duration-fast active:translate-y-px",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    "disabled:opacity-45 disabled:pointer-events-none",
    variantClasses[variant] || variantClasses.secondary,
    isIcon ? iconSizeClasses[size] || iconSizeClasses.md : sizeClasses[size] || sizeClasses.md,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const ariaLabel = rest["aria-label"] || label;

  if (process.env.NODE_ENV !== "production" && isIcon && !ariaLabel) {
    // Icon-only buttons have no visible text, so the label is their only name.
    console.error('Button: variant="icon" requires a `label` (its accessible name).');
  }

  if (href) {
    // A download link must stay a plain <a>: client-side routing would try to navigate to the file.
    const isDownload = rest.download !== undefined && rest.download !== false;

    if (external || isDownload) {
      const newTab = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
      return (
        <a href={href} aria-label={ariaLabel} className={classes} {...newTab} {...rest}>
          {children}
        </a>
      );
    }

    return (
      <Link href={href} aria-label={ariaLabel} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} aria-label={ariaLabel} className={classes} {...rest}>
      {children}
    </button>
  );
}
