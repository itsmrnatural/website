import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { List } from "@phosphor-icons/react";
import { Button, Icon } from "@components/ui";

// Headless UI's Dialog is about 17 KB gzip. It is only needed below `md`, and only once the
// visitor reaches for the menu, so the sheet is its own chunk, fetched on first hover, focus
// or touch of the button (see `warm`). On desktop it is never downloaded.
const MobileSheet = dynamic(() => import("./MobileSheet"), { ssr: false });

/**
 * Menu button for screens below `md`; opens the full-screen sheet of large text links.
 * The sheet closes when a link is chosen, on Escape, or when the window grows to `md`.
 */
export default function MobileNav({ activeHref }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [warm, setWarm] = useState(false);
  const current = activeHref ?? router.pathname;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onChange = (event) => {
      if (event.matches) setOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <Button
        variant="icon"
        label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setWarm(true);
          setOpen(true);
        }}
        onPointerEnter={() => setWarm(true)}
        onFocus={() => setWarm(true)}
        onTouchStart={() => setWarm(true)}
        className="md:hidden"
      >
        <Icon as={List} />
      </Button>

      {warm && <MobileSheet open={open} onClose={() => setOpen(false)} current={current} />}
    </>
  );
}
