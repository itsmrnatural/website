import { site } from "../../config/site";
import PresenceStatus from "./PresenceStatus";

const sourceUrl = site.socials.find((social) => social.id === "source")?.href;

/**
 * Site footer: the sign-off and one quiet line with the copyright, licence and source.
 * Contact links live on Home, and the GPG key lives on About, so neither is repeated here.
 * The copyright keeps the real name, per the decision log; the wordmark elsewhere says Natural.
 */
export default function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto w-full max-w-wide px-4 py-10 sm:px-6">
        <p className="max-w-measure text-lead font-semibold tracking-tight text-ink">
          {site.signOff}
        </p>

        <div className="mt-8 flex flex-col gap-x-8 gap-y-2 text-meta text-ink-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>
            <span suppressHydrationWarning>
              &copy; {new Date().getFullYear()} {site.realName}.
            </span>{" "}
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-ink"
              >
                Open source
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              "Open source"
            )}{" "}
            under the{" "}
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
