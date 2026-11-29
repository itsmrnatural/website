import "../src/styles/globals.css";
// Imported for its side effect: it ships the @font-face CSS. _document.jsx
// applies the variable classes to <html>.
import "../src/lib/fonts";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { ThemeProvider } from "../src/lib/ThemeContext";
import Header from "../src/components/Header";
import Footer from "../src/components/Footer";
import ScrollIndicator from "../src/components/ScrollIndicator";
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
  const router = useRouter();

  // Prefetch the main routes so navigation feels instant
  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/aboutme");
    router.prefetch("/projects");
    router.prefetch("/blog");
  }, [router]);

  return (
    <ThemeProvider>
      <ScrollIndicator />
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      {/* A page can opt out of the shell with `Page.getLayout = (page) => page` (used by /kit). */}
      {Component.getLayout ? (
        Component.getLayout(<Component {...pageProps} />)
      ) : (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="border-b-[7px] border-t-[7px] border-coffee-300 dark:border-neutral-800/50 w-full flex flex-col flex-1 min-h-0">
            <div className="flex-1 max-w-screen-lg p-5 w-full md:w-10/12 lg:w-8/12 mx-auto transition-all duration-300">
              <Component {...pageProps} />
            </div>
            <Footer />
          </main>
        </div>
      )}
      <Analytics />
      <SpeedInsights />
    </ThemeProvider>
  );
}

export default MyApp;
