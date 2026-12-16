import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import Button from "./Button";
import Icon from "./Icon";
import Meta from "./Meta";

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className = "",
  headingLevel = 3,
}) {
  const Heading = `h${headingLevel}`;
  return (
    <div
      className={`border border-rule rounded-control px-6 py-10 text-left space-y-3 ${className}`.trim()}
    >
      {icon && <Icon as={icon} size={24} className="text-ink-muted" />}
      <Heading className="text-lead font-semibold text-ink">{title}</Heading>
      {description && <p className="text-body text-ink-muted max-w-measure">{description}</p>}
      {actionLabel && (onAction || actionHref) && (
        <div className="pt-1">
          <Button variant="secondary" size="sm" onClick={onAction} href={actionHref}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something failed to load.",
  message,
  onRetry,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-rule bg-surface rounded-control p-4 ${className}`.trim()}
    >
      <div className="flex items-start gap-3">
        <Icon as={WarningCircle} size={20} className="text-ink mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-body font-medium text-ink">{title}</p>
          {message && <p className="font-mono text-meta text-ink-muted">{message}</p>}
        </div>
      </div>

      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          className="self-start sm:self-center"
        >
          <Icon as={ArrowClockwise} size={14} />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
}

/** Error copy by status. ErrorScreen resolves it so pages never restate the words. */
const errorCopy = {
  404: {
    title: "Page Not Found",
    description: "Well, stop wandering around for pages that don't exist.",
  },
  500: {
    title: "Internal Server Error",
    description: "Well, looks like the server exploded.",
  },
  other: {
    title: "An Error Occurred",
    description: "Something unexpected happened. Please try again.",
  },
};

export function ErrorScreen({ code = "404", title, description, onRetry }) {
  const status = Number(code);
  const copy = errorCopy[code] ?? (status >= 500 ? errorCopy[500] : errorCopy.other);

  return (
    <div className="py-16 sm:py-24 space-y-6 max-w-measure">
      <Meta className="uppercase tracking-wider">Error</Meta>
      <p className="font-mono text-display font-bold tracking-tight text-ink tabular-nums">
        {code}
      </p>
      <div className="space-y-2">
        <h1 className="text-h2 font-semibold tracking-tight text-ink">{title ?? copy.title}</h1>
        <p className="text-lead text-ink-muted">{description ?? copy.description}</p>
      </div>

      <div className="pt-2 flex flex-wrap items-center gap-3">
        <Button variant="primary" href="/">
          Back to Home
        </Button>
        <Button variant="secondary" href="/projects">
          Projects
        </Button>
        <Button variant="secondary" href="/blog">
          Blog
        </Button>
        {onRetry && (
          <Button variant="ghost" onClick={onRetry}>
            <Icon as={ArrowClockwise} size={16} />
            <span>Try again</span>
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Static placeholder block. Deliberately no pulse or shimmer: the redesign
 * allows no infinite animation (docs/redesign-plan.md, "Motion").
 */
export function Skeleton({ className = "h-4 w-40" }) {
  return <div aria-hidden="true" className={`rounded-chip bg-ink/10 ${className}`.trim()} />;
}

export function LedgerSkeleton({ rows = 4, label = "Loading…" }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="divide-y divide-rule border-y border-rule">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="py-4 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}
