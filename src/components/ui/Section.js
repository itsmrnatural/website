import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import Icon from "./Icon";

export default function Section({
  id,
  title,
  actionLabel,
  actionHref,
  action,
  className = "",
  children,
}) {
  return (
    <section id={id} className={`space-y-3 ${className}`.trim()}>
      {(title || actionLabel || action) && (
        <div className="relative flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule pb-3">
          {title && (
            <span
              aria-hidden="true"
              className="absolute -bottom-px left-0 h-0.5 w-10 bg-ink"
            />
          )}
          {title && (
            <h2 className="text-h2 font-semibold tracking-tight text-ink">{title}</h2>
          )}
          {action ? (
            <div className="ml-auto shrink-0">{action}</div>
          ) : actionHref && actionLabel ? (
            <Link
              href={actionHref}
              className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-meta text-ink-muted hover:text-ink transition-colors duration-fast"
            >
              <span>{actionLabel}</span>
              <Icon as={ArrowRight} size={14} />
            </Link>
          ) : null}
        </div>
      )}
      {children}
    </section>
  );
}
