import { site } from "../../config/site";
import PresenceStatus from "./PresenceStatus";
import VerifyMe from "./VerifyMe";

const linkClasses =
  "text-body text-ink underline decoration-rule-strong underline-offset-4 transition-colors duration-fast hover:decoration-ink";

/**
 * Site footer: a sign-off line, where to find me (every link comes from `site.socials`, which
 * includes LeetCode and the source repo, plus email), the "Verify me" GPG row, and a copyright
 * and licence note. The copyright keeps the real name, per the decision log; the wordmark
 * everywhere else says Natural.
 */
export default function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto w-full max-w-wide space-y-10 px-4 py-10 sm:px-6">
        <div className="space-y-4">
          <p className="max-w-measure text-lead font-semibold tracking-tight text-ink">
            {site.signOff}
          </p>
          <nav aria-label="Elsewhere">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <a href={`mailto:${site.email}`} className={linkClasses}>
                  {site.email}
                </a>
              </li>
              {site.socials.map(({ id, label, href }) => (
                <li key={id}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClasses}>
                    {label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <VerifyMe />

        <div className="flex flex-col gap-x-8 gap-y-1 border-t border-rule pt-6 text-meta text-ink-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>
            <span suppressHydrationWarning>
              &copy; {new Date().getFullYear()} {site.realName}.
            </span>{" "}
            Open source under the{" "}
            <a
              href={site.license.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-ink"
            >
              {site.license.name} licence
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
          <PresenceStatus />
        </div>
      </div>
    </footer>
  );
}
