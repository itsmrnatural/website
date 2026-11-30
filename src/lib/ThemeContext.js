import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

/**
 * Theme state lives on <html> (the `.dark` class), not in React state.
 *
 * The inline script in _document.jsx sets the class before first paint. This module reads it
 * back through useSyncExternalStore, which gives the server the "light" snapshot and the
 * browser the real one without a hydration mismatch, and keeps every consumer in step.
 *
 * Persistence: only an explicit choice is saved. Until the visitor picks a theme, the site
 * follows the operating system, including when it changes. A choice made in another tab is
 * picked up through the `storage` event.
 */
const STORAGE_KEY = "theme";
const listeners = new Set();

const ThemeContext = createContext(null);

const readTheme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");
const readServerTheme = () => "light";
const systemTheme = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

function storedTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  listeners.forEach((notify) => notify());
}

function subscribe(onChange) {
  listeners.add(onChange);

  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    if (!storedTheme()) applyTheme(systemTheme());
  };
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      applyTheme(storedTheme() ?? systemTheme());
    }
  };

  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, readTheme, readServerTheme);

  const setTheme = useCallback((next) => {
    if (next !== "light" && next !== "dark") return;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice still applies for this visit.
    }
    applyTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(readTheme() === "dark" ? "light" : "dark");
  }, [setTheme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Theme contract, relied on by Giscus and the shell:
 * `useTheme()` returns `{ theme }` where theme is "light" | "dark", plus `toggleTheme()` and
 * `setTheme(next)`. The provider owns persistence and the `.dark` class; consumers read `theme`
 * and never touch `document.documentElement` themselves.
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
