import Link from "next/link";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { X } from "@phosphor-icons/react";
import { Button, Icon } from "@components/ui";
import { site } from "../../config/site";
import { isActivePath } from "./nav";

/**
 * The full-screen menu sheet. Loaded on demand by MobileNav (next/dynamic), because Headless
 * UI's Dialog is about 17 KB gzip and desktop visitors never open it.
 *
 * Headless UI gives the focus trap, Escape to close, focus return to the menu button and scroll
 * lock. Choosing a link closes the sheet.
 */
export default function MobileSheet({ open, onClose, current }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50 md:hidden">
      <DialogPanel
        transition
        className="fixed inset-0 flex flex-col overflow-y-auto bg-paper px-4 transition duration-base ease-out-quart data-[closed]:opacity-0 sm:px-6"
      >
        <DialogTitle className="sr-only">Site menu</DialogTitle>

        <div className="flex h-(--header-height) shrink-0 items-center justify-between">
          <Link
            href="/"
            onClick={onClose}
            className="text-lead font-bold tracking-tight text-ink"
          >
            {site.name}
          </Link>
          <Button variant="icon" label="Close menu" onClick={onClose}>
            <Icon as={X} />
          </Button>
        </div>

        <nav aria-label="Primary" className="pb-10 pt-8">
          <ul className="space-y-1">
            {site.nav.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActivePath(current, href) ? "page" : undefined}
                  onClick={onClose}
                  className="block py-2 text-display font-bold tracking-tight text-ink-muted transition-colors duration-fast hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-8"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </DialogPanel>
    </Dialog>
  );
}
