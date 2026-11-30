import Link from "next/link";
import { useRouter } from "next/router";
import { MotionConfig, motion } from "framer-motion";
import { duration, ease } from "@lib/motion";
import { site } from "../../config/site";
import MobileNav from "./MobileNav";
import ThemeToggle from "./ThemeToggle";
import { isActivePath } from "./nav";

/**
 * Site header: one row, always `--header-height` tall.
 *
 * Wordmark and four text links on the left, theme toggle on the right; below `md` the links
 * move into the menu sheet. The current page is marked by a thin accent underline that slides
 * between links (the shell's only decorative motion), plus `aria-current` and darker text, so
 * the marker is never colour alone. There is no scroll behaviour: nothing collapses or scales.
 *
 * @param {Object} props
 * @param {boolean} [props.sticky] - Pin to the top (default). /kit turns it off.
 * @param {string} [props.activeHref] - Override the current route (used by /kit).
 */
export default function Header({ sticky = true, activeHref }) {
  const router = useRouter();
  const current = activeHref ?? router.pathname;

  return (
    <header
      className={`${sticky ? "sticky top-0 z-40" : ""} h-(--header-height) border-b border-rule bg-paper`.trim()}
    >
      <div className="mx-auto flex h-full w-full max-w-wide items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-lead font-bold tracking-tight text-ink">
            {site.name}
          </Link>

          <MotionConfig reducedMotion="user">
            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {site.nav.map(({ label, href }) => {
                  const active = isActivePath(current, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className="relative inline-flex h-10 items-center rounded-control px-3 text-body font-medium text-ink-muted transition-colors duration-fast hover:text-ink aria-[current=page]:text-ink"
                      >
                        {label}
                        {active && (
                          <motion.span
                            layoutId="nav-underline"
                            aria-hidden="true"
                            transition={{ duration: duration.base, ease }}
                            className="absolute inset-x-3 bottom-1 h-0.5 bg-accent"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </MotionConfig>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <MobileNav activeHref={activeHref} />
        </div>
      </div>
    </header>
  );
}
