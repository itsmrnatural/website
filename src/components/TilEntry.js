import { MDXRemote } from "next-mdx-remote";
import { mdxComponents } from "@components/mdx";
import { Chip, Meta } from "@components/ui";

/** An entry's title is the h2, so a heading written inside a body is an h3 at most. */
function Heading(props) {
  return <h3 {...props} />;
}

/**
 * The blog's MDX components without `Note`, whose xl layout floats into a margin column
 * this page does not have. Using <Note> in an entry therefore fails the build.
 */
const tilComponents = {
  ...Object.fromEntries(Object.entries(mdxComponents).filter(([name]) => name !== "Note")),
  h1: Heading,
  h2: Heading,
};

/**
 * One TIL entry, shown in full. The date sits in a gutter on the left; the title and tags
 * share the row beside it, and the body reads under the title. That keeps every entry as
 * wide as the page instead of leaving the right half of each row empty. Below sm the
 * gutter moves above the title.
 * @param {Object} props - One item from getAllTilEntries()
 * @param {string} props.slug - Becomes the article's id, so `/til#slug` lands on it
 * @param {string} props.title
 * @param {string} props.date - YYYY-MM-DD, for the <time> element
 * @param {string} props.dateLabel - The visible date, such as 2026.12.05
 * @param {string[]} props.tags
 * @param {Object} props.mdxSource - Serialized MDX
 */
export default function TilEntry({ slug, title, date, dateLabel, tags, mdxSource }) {
  return (
    <article
      id={slug}
      className="grid gap-x-8 gap-y-4 border-b border-rule py-10 first:pt-6 last:pb-6 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:py-12"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-col sm:items-start">
        <Meta>
          {/* The link's name is the visible date, and the box is at least 24px tall. */}
          <a
            href={`#${slug}`}
            className="inline-flex min-h-6 items-center underline-offset-4 transition-colors duration-fast hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <time dateTime={date}>{dateLabel}</time>
          </a>
        </Meta>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 className="text-h2 font-semibold tracking-tight text-ink text-balance break-words">
            {title}
          </h2>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Chip key={tag} size="sm">
                  {tag}
                </Chip>
              ))}
            </div>
          )}
        </div>
        <div className="post-body til-body mt-3 max-w-measure">
          <MDXRemote {...mdxSource} components={tilComponents} />
        </div>
      </div>
    </article>
  );
}
