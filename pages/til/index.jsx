import Seo from "@components/Seo";
import TilEntry from "@components/TilEntry";
import { EmptyState, Page, PageHeader, Reveal } from "@components/ui";
import { getAllTilEntries } from "@lib/til";

const INTRO = "Interesting things I learned randomly, here so I wouldn't forget them.";

/**
 * TIL: short dated notes, every one shown in full on this single page, newest first. There
 * are no per-entry pages: the browser's find-in-page is the search, and an entry's date links
 * to `/til#slug`. Entries are MDX files in src/content/til (see docs/til.md).
 * @param {Object} props
 * @param {Array} props.entries - From getAllTilEntries(), newest first
 */
export default function Til({ entries }) {
  return (
    <>
      <Seo title="TIL" path="/til" />

      <Reveal>
        <Page>
          <PageHeader title="TIL" description={INTRO} />

          {entries.length === 0 ? (
            <EmptyState
              headingLevel={2}
              title="No entries yet"
              description="Nothing here so far. Check back later."
            />
          ) : (
            <div className="border-t border-rule">
              {entries.map((entry) => (
                <TilEntry key={entry.slug} {...entry} />
              ))}
            </div>
          )}
        </Page>
      </Reveal>
    </>
  );
}

/**
 * Get static props for the TIL page. There is no `revalidate`: the entries live in the
 * repo, so a redeploy is what publishes a new one.
 * @returns {Object} Props containing every entry with its compiled MDX
 */
export async function getStaticProps() {
  return { props: { entries: await getAllTilEntries() } };
}
