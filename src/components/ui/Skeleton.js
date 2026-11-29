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
