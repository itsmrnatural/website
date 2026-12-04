import "../src/styles/globals.css";
import "../src/styles/prose.css";
// Imported for its variables and the @font-face CSS. _document.jsx also applies
// the classes to <html>, so portaled UI outside the app wrapper inherits them.
import { fontVariables } from "../src/lib/fonts";
import Head from "next/head";
import { ThemeProvider } from "../src/lib/ThemeContext";
import RouteBar from "../src/components/shell/RouteBar";
import Shell from "../src/components/shell/Shell";

/**
 * Main App component for Next.js application
 * Handles the global layout shared by every route.
 * @param {Object} props - Component props
 * @param {React.ComponentType} props.Component - The active page component
 * @param {Object} props.pageProps - Props for the active page
 * @returns {JSX.Element} The application wrapper
 */
function MyApp({ Component, pageProps }) {
  // No manual prefetching: the header's <Link>s are always in view, and Next prefetches them.
  return (
    <ThemeProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <RouteBar />
      {/* Referencing the font variables here is what makes Next include the @font-face CSS
          in the page bundle. _document.jsx also puts the classes on <html> for portaled UI. */}
      <div className={fontVariables}>
        {/* A page can opt out of the shell with `Page.getLayout = (page) => page` (used by /kit). */}
        {Component.getLayout ? (
          Component.getLayout(<Component {...pageProps} />)
        ) : (
          <Shell>
            <Component {...pageProps} />
          </Shell>
        )}
      </div>
    </ThemeProvider>
  );
}

export default MyApp;
