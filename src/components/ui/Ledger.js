import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import Chip from "./Chip";
import Icon from "./Icon";

export function Ledger({ className = "", children }) {
  return (
    // role="list" keeps list semantics in Safari/VoiceOver, which drops them when list-style is none.
    <ul role="list" className={`divide-y divide-ink/10 ${className}`.trim()}>
      {children}
    </ul>
  );
}

export function LedgerRow({
  title,
  href,
  external = false,
  meta,
  description,
  tags = [],
  leading,
  className = "",
}) {
  const inner = (
    <div className="py-4 transition-colors duration-fast">
      <div className="flex flex-col gap-y-1 sm:flex-row sm:flex-nowrap sm:items-baseline sm:justify-between sm:gap-x-3">
        <span className="inline-flex items-baseline gap-2 min-w-0 font-medium text-body text-ink group-hover:underline underline-offset-4">
          {leading}
          <span className="break-words">{title}</span>
          {external && (
            <Icon
              as={ArrowUpRight}
              size={14}
              className="text-ink-muted group-hover:text-ink self-center"
            />
          )}
        </span>

        {meta && <span className="leader hidden sm:block" aria-hidden="true" />}

        {meta && (
          <span className="font-mono text-meta text-ink-muted tabular-nums sm:shrink-0 sm:text-right">
            {meta}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-1 text-body text-ink-muted max-w-measure">{description}</p>
      )}

      {tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
        </div>
      )}
    </div>
  );

  const linkClasses =
    "group block -mx-2 px-2 rounded-control hover:bg-ink/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast";

  return (
    <li className={className}>
      {href ? (
        external ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className={linkClasses}>
            {inner}
          </a>
        ) : (
          <Link href={href} className={linkClasses}>
            {inner}
          </Link>
        )
      ) : (
        inner
      )}
    </li>
  );
}
