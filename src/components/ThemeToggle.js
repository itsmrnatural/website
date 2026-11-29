import { useTheme } from "@lib/ThemeContext";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "@phosphor-icons/react";

/**
 * Theme toggle button component
 * Shows a sun while dark mode is active and a moon while light mode is active.
 * @returns {JSX.Element} Theme toggle button
 */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [showToast, setShowToast] = useState(false);
  const toastTimerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleToggle = () => {
    const goingDark = theme !== "dark";
    toggleTheme();

    if (goingDark) {
      setShowToast(true);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setShowToast(false), 2000);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="w-10 h-10 rounded-lg bg-coffee-200 dark:bg-coffee-800 hover:bg-coffee-300 dark:hover:bg-coffee-700 flex items-center justify-center transition-colors duration-200"
        aria-label="Toggle color theme"
        title="Toggle color theme"
      >
        {/* Both icons render; CSS follows the .dark class set before paint */}
        <Sun
          size={18}
          weight="regular"
          aria-hidden="true"
          className="hidden dark:block"
        />
        <Moon
          size={18}
          weight="regular"
          aria-hidden="true"
          className="block dark:hidden"
        />
      </button>

      {/* Cheers! toast - shown when switching to dark mode */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full mt-2 z-50 px-3 py-1.5 bg-coffee-800 text-coffee-50 text-sm rounded-md border border-coffee-700 whitespace-nowrap"
          >
            Cheers!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
