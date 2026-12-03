import { useMemo, useState } from "react";
import Link from "next/link";
import Seo from "@components/Seo";
import {
  Chip,
  EmptyState,
  Field,
  Ledger,
  LedgerRow,
  Meta,
  Page,
  PageHeader,
  Reveal,
  Section,
  Select,
} from "@components/ui";
import { getAllPosts, getAllTags, toIndexEntry } from "@lib/mdx";

/** Search and filters appear once there is enough to look through (docs/redesign-plan.md, Blog). */
const TOOLBAR_THRESHOLD = 6;

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title (A-Z)" },
];

const sorters = {
  newest: (a, b) => new Date(b.date) - new Date(a.date),
  oldest: (a, b) => new Date(a.date) - new Date(b.date),
  title: (a, b) => a.title.localeCompare(b.title),
};

const postMeta = (post) => (
  <>
    <time dateTime={post.date}>{post.dateLabel}</time> · {post.readingTime}
  </>
);

/**
 * The newest post, set larger than a ledger row: title, preview, tags, date. It is the
 * same content as Home's "Latest post" row, given room.
 */
function FeaturedPost({ post }) {
  return (
    <article className="border-y border-rule py-5">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="text-h2 font-semibold tracking-tight text-ink text-balance">
          <Link
            href={`/blog/${post.slug}`}
            className="group inline-flex items-baseline gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {post.emoji && <span aria-hidden="true">{post.emoji}</span>}
            <span className="underline-offset-4 group-hover:underline">{post.title}</span>
          </Link>
        </h2>
        <Meta className="ml-auto shrink-0 whitespace-nowrap">
          <span className="text-micro">{postMeta(post)}</span>
        </Meta>
      </div>
      {post.preview && (
        <p className="mt-1.5 max-w-measure text-lead text-ink-muted">{post.preview}</p>
      )}
      {post.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
        </div>
      )}
    </article>
  );
}

/**
 * Blog index: the newest post featured, everything else as an Archive ledger. With few
 * posts it is just that; the search, tag filter and sort appear from TOOLBAR_THRESHOLD posts.
 * @param {Object} props
 * @param {Array} props.posts - Posts, newest first, without their bodies
 * @param {Array} props.tags - { name, count } for every tag
 */
export default function Blog({ posts, tags }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("all");
  const [sort, setSort] = useState("newest");

  const [featured, ...older] = posts;
  const showToolbar = posts.length >= TOOLBAR_THRESHOLD;
  const filtering = query.trim() !== "" || tag !== "all";

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    return older
      .filter((post) => tag === "all" || post.tags.includes(tag))
      .filter(
        (post) =>
          !text ||
          post.title.toLowerCase().includes(text) ||
          post.preview.toLowerCase().includes(text)
      )
      .sort(sorters[sort]);
  }, [older, query, tag, sort]);

  const tagOptions = [
    { value: "all", label: `All tags (${posts.length})` },
    ...tags.map((item) => ({ value: item.name, label: `${item.name} (${item.count})` })),
  ];

  const clearFilters = () => {
    setQuery("");
    setTag("all");
  };

  return (
    <>
      <Seo title="Blog" />

      <Reveal>
        <Page>
          <PageHeader title="Blog" description="Here are some of the blog posts I have written." />

          {posts.length === 0 && (
            <EmptyState
              title="No posts yet"
              description="Nothing published so far. Check back later."
            />
          )}

          {featured && <FeaturedPost post={featured} />}

          {older.length > 0 && (
            <Section title="Archive">
              <div className="space-y-5">
                {showToolbar && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <Field
                      id="post-search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onClear={() => setQuery("")}
                      placeholder="Search posts…"
                      enableShortcut
                      className="sm:max-w-sm sm:flex-1"
                    />
                    {tags.length > 0 && (
                      <Select
                        label="Tag"
                        value={tag}
                        onChange={setTag}
                        options={tagOptions}
                        className="w-full sm:w-56"
                      />
                    )}
                    <Select
                      label="Sort"
                      value={sort}
                      onChange={setSort}
                      options={sortOptions}
                      className="w-full sm:ml-auto sm:w-48"
                    />
                  </div>
                )}

                {showToolbar && filtering && (
                  <Meta role="status">
                    {results.length} of {older.length} older {older.length === 1 ? "post" : "posts"}
                  </Meta>
                )}

                {results.length === 0 ? (
                  <EmptyState
                    title="No posts found"
                    description="No posts match your criteria."
                    actionLabel="Clear filters"
                    onAction={clearFilters}
                  />
                ) : (
                  <Ledger>
                    {results.map((post, index) => (
                      <LedgerRow
                        key={post.slug}
                        leading={
                          <span className="inline-flex items-baseline gap-2" aria-hidden="true">
                            <span className="font-mono text-meta text-ink-muted tabular-nums">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            {post.emoji && <span>{post.emoji}</span>}
                          </span>
                        }
                        title={post.title}
                        href={`/blog/${post.slug}`}
                        meta={<span className="text-micro">{postMeta(post)}</span>}
                        description={post.preview || undefined}
                        tags={post.tags}
                      />
                    ))}
                  </Ledger>
                )}
              </div>
            </Section>
          )}
        </Page>
      </Reveal>
    </>
  );
}

/**
 * Get static props for the blog index
 * @returns {Object} Props containing the trimmed posts and the tags
 */
export async function getStaticProps() {
  return {
    props: {
      posts: getAllPosts().map(toIndexEntry),
      tags: getAllTags(),
    },
  };
}

