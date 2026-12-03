import Header from "./Header";
import Footer from "./Footer";

/**
 * App frame: skip link, header, main landmark and footer. Every page renders its own
 * `ui/Page` container, so the shell adds no width or padding of its own.
 */
export default function Shell({ children }) {
  return (
    <div className="min-h-viewport flex flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-control focus:border focus:border-rule-strong focus:bg-surface focus:px-4 focus:py-2 focus:text-body focus:text-ink"
      >
        Skip to content
      </a>

      <Header />

      <main id="main" tabIndex={-1} className="flex-1 w-full flex flex-col focus:outline-none">
        {children}
      </main>

      <Footer />
    </div>
  );
}
