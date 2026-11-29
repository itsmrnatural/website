import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import Button from "./Button";
import Icon from "./Icon";

export default function ErrorState({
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
        <Button variant="secondary" size="sm" onClick={onRetry} className="self-start sm:self-center">
          <Icon as={ArrowClockwise} size={14} />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
}
