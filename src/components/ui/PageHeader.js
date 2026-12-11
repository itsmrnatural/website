import Meta from "./Meta";

export default function PageHeader({
  eyebrow,
  title,
  description,
  meta,
  actions,
  className = "",
}) {
  return (
    <header className={`space-y-4 ${className}`.trim()}>
      {eyebrow && <Meta className="uppercase tracking-wider">{eyebrow}</Meta>}
      <h1 className="text-display font-bold tracking-tight text-ink">{title}</h1>
      {description && (
        <p className="text-lead text-ink-muted max-w-measure">{description}</p>
      )}
      {meta && <Meta>{meta}</Meta>}
      {actions && <div className="pt-1 flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
