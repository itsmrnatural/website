import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "@phosphor-icons/react";
import { Icon, Toast } from "@components/ui";
import { useTheme } from "@lib/ThemeContext";

const options = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
];

/** True in the browser after hydration, false on the server and during hydration. */
const subscribeNever = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

/**
 * Presentational two-option control, also used by /kit to show both states.
 * Labels are visible from `sm` up and remain the accessible names on narrow screens.
 */
export function ThemeToggleView({ theme, onSelect }) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center rounded-control border border-rule-strong p-0.5"
    >
      {options.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={theme === id}
          onClick={() => onSelect(id)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-chip px-2 text-meta font-medium transition-colors duration-fast active:translate-y-px sm:px-3 ${
            theme === id ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
          }`}
        >
          <Icon as={icon} size={16} />
          <span className="sr-only sm:not-sr-only">{label}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Theme control for the header: Light or Dark, with the existing "Cheers!" toast on switching
 * to dark. Hidden (but space is kept) until hydration, so a dark-mode visitor never sees the
 * wrong option selected for a moment.
 */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const [cheers, setCheers] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleSelect = (next) => {
    if (next === theme) return;
    setTheme(next);
    if (next === "dark") {
      setCheers(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCheers(false), 2000);
    }
  };

  return (
    <div className="relative">
      <div className={hydrated ? undefined : "invisible"}>
        <ThemeToggleView theme={theme} onSelect={handleSelect} />
      </div>
      <Toast show={cheers} className="absolute right-0 top-full mt-2">
        Cheers!
      </Toast>
    </div>
  );
}
