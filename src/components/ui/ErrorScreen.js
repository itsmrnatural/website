import { ArrowClockwise } from "@phosphor-icons/react";
import Button from "./Button";
import Icon from "./Icon";
import Meta from "./Meta";

export default function ErrorScreen({
  code = "404",
  title = "Page Not Found",
  description = "Looks like this page took a break and never came back.",
  onRetry,
}) {
  return (
    <div className="py-16 sm:py-24 space-y-6 max-w-measure">
      <Meta className="uppercase tracking-wider">Error</Meta>
      <p className="font-mono text-display font-bold tracking-tight text-ink tabular-nums">
        {code}
      </p>
      <div className="space-y-2">
        <h1 className="text-h2 font-semibold tracking-tight text-ink">{title}</h1>
        <p className="text-lead text-ink-muted">{description}</p>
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
