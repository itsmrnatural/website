import Document, { Html, Head, Main, NextScript } from "next/document";
import { fontVariables } from "../src/lib/fonts";

/**
 * Applies the saved (or system) theme before first paint so dark-mode
 * visitors never see a light flash.
 */
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var theme = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  } catch (error) {}
})();
`;

/**
 * Custom Document component for Next.js application
 * Defines HTML structure and includes external resources
 */
class MyDocument extends Document {
  /**
   * Renders the document structure
   * @returns {JSX.Element} The HTML document structure
   */
  render() {
    return (
      <Html lang="en" className={fontVariables}>
        <Head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
          <link rel="icon" href="/favicon.ico" sizes="32x32" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
