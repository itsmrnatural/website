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
    <header className={className}>
      {eyebrow && <Meta className="mb-4 uppercase tracking-wider">{eyebrow}</Meta>}
      <h1 className="text-display font-bold tracking-tight text-ink">{title}</h1>
      {description && (
        <p className="mt-4 text-lead text-ink-muted max-w-measure">{description}</p>
      )}
      {meta && <Meta className={description ? "mt-2" : "mt-4"}>{meta}</Meta>}
      {actions && (
        <div className="mt-4 pt-1 flex flex-wrap items-center gap-3">{actions}</div>
      )}
    </header>
  );
}
