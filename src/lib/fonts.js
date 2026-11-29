import localFont from "next/font/local";

/**
 * Self-hosted variable fonts (see src/fonts/README.md).
 *
 * Each loader exposes a CSS variable. `_document.jsx` puts both variable
 * classes on <html>, so --font-karla / --font-jetbrains-mono are defined for
 * the whole page, including portaled UI (menus, listboxes) that renders
 * outside the React root. globals.css maps them to Tailwind's font-sans and
 * font-mono.
 */
export const karla = localFont({
  src: [
    { path: "../fonts/karla-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "../fonts/karla-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-karla",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const jetbrainsMono = localFont({
  src: [{ path: "../fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

/** Both variable classes, ready for <html className>. */
export const fontVariables = `${karla.variable} ${jetbrainsMono.variable}`;
