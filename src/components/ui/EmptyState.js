import Button from "./Button";
import Icon from "./Icon";

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className = "",
}) {
  return (
    <div
      className={`border border-rule rounded-control px-6 py-10 text-left space-y-3 ${className}`.trim()}
    >
      {icon && <Icon as={icon} size={24} className="text-ink-muted" />}
      <h3 className="text-lead font-semibold text-ink">{title}</h3>
      {description && <p className="text-body text-ink-muted max-w-measure">{description}</p>}
      {(actionLabel && (onAction || actionHref)) && (
        <div className="pt-1">
          <Button variant="secondary" size="sm" onClick={onAction} href={actionHref}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
