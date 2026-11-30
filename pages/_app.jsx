import "../src/styles/globals.css";
import "../src/styles/prose.css";
// Imported for its side effect: it ships the @font-face CSS. _document.jsx
// applies the variable classes to <html>.
import "../src/lib/fonts";
import Head from "next/head";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "../src/lib/ThemeContext";
import RouteBar from "../src/components/shell/RouteBar";
import Shell from "../src/components/shell/Shell";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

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
      {/* Every Framer Motion animation honours prefers-reduced-motion (transforms and layout
          animations are skipped; opacity still fades). */}
      <MotionConfig reducedMotion="user">
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </Head>
        <RouteBar />
        {/* A page can opt out of the shell with `Page.getLayout = (page) => page` (used by /kit). */}
        {Component.getLayout ? (
          Component.getLayout(<Component {...pageProps} />)
        ) : (
          <Shell usesPageContainer={Component.usesPageContainer}>
            <Component {...pageProps} />
          </Shell>
        )}
      </MotionConfig>
      <Analytics />
      <SpeedInsights />
    </ThemeProvider>
  );
}

export default MyApp;
