import { createContext, useContext, useEffect, useMemo, useCallback, useState } from "react";

const ThemeContext = createContext();

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  // The inline script in _document has already resolved and applied the theme.
  if (document.documentElement.classList.contains("dark")) return "dark";
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) return savedTheme;
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  }, []);

  const value = useMemo(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Theme contract, relied on by Giscus and the shell:
 * `useTheme()` returns `{ theme }` where theme is "light" | "dark", plus the
 * existing `toggleTheme()`. The provider owns persistence and the `.dark` class;
 * consumers read `theme` and never touch `document.documentElement` themselves.
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
