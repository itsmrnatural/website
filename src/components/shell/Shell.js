import Header from "../Header";
import Footer from "../Footer";

/**
 * App frame: skip link, header, main landmark and footer.
 *
 * Pages that have been migrated to `ui/Page` set `Component.usesPageContainer = true`
 * and render their own container. Everything else is wrapped in the temporary legacy
 * container below until Phase 3 finishes migrating it. Delete the fallback when the
 * last page moves.
 */
export default function Shell({ usesPageContainer = false, children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-control focus:border focus:border-rule-strong focus:bg-surface focus:px-4 focus:py-2 focus:text-body focus:text-ink"
      >
        Skip to content
      </a>

      <Header />

      <main id="main" tabIndex={-1} className="flex-1 w-full flex flex-col focus:outline-none">
        {usesPageContainer ? (
          children
        ) : (
          // TEMPORARY: the pre-redesign page container. Pages migrate off it by
          // rendering <Page> and setting Component.usesPageContainer = true.
          <div className="flex-1 max-w-screen-lg p-5 w-full md:w-10/12 lg:w-8/12 mx-auto transition-all duration-300">
            {children}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
