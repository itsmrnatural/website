import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { MDXRemote } from "next-mdx-remote";
import { serialize } from "next-mdx-remote/serialize";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { ArrowLeft } from "@phosphor-icons/react";
import Seo from "@components/Seo";
import ReadingProgress from "@components/ReadingProgress";
import { mdxComponents } from "@components/mdx";
import { Toc, TocInline, useActiveHeading } from "@components/mdx/Toc";
import { Button, Chip, Icon, Meta, Page, Reveal } from "@components/ui";
import { formatPostDate, getAllPosts, getPostBySlug, rehypeCollectHeadings } from "@lib/mdx";
import { useTheme } from "@lib/ThemeContext";

// Loaded only once the comments are near the viewport, and never on the server.
const Giscus = dynamic(() => import("@giscus/react"), { ssr: false });

/**
 * The post header, which is also the cover: a flat panel generated from the frontmatter
 * (first tag, date, title). pages/api/og.jsx draws the same cover as an image for link previews.
 */
function PostHeader({ post }) {
  const [firstTag, ...otherTags] = post.tags;

  return (
    <header className="space-y-6 rounded-control border border-rule bg-surface p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <Meta>
          {firstTag && <>{firstTag} · </>}
          <time dateTime={post.date}>{post.dateLabel}</time>
        </Meta>
        {post.emoji && (
          <span aria-hidden="true" className="text-lead leading-none">
            {post.emoji}
          </span>
        )}
      </div>

      <h1 className="text-display font-bold tracking-tight text-ink text-balance hyphens-auto break-words">
        {post.title}
      </h1>

      <div className="space-y-3">
        <Meta>
          {post.author} · {post.readingTime}
        </Meta>
        {otherTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {otherTags.map((tag) => (
              <Chip key={tag}>{tag}</Chip>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

/** Giscus comments, loaded when the reader gets close, in the site's theme. */
function Comments() {
  const { theme } = useTheme();
  const [near, setNear] = useState(false);
  const section = useRef(null);

  useEffect(() => {
    const element = section.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} aria-labelledby="comments-heading" className="border-t border-rule pt-10">
      <h2 id="comments-heading" className="text-h2 font-semibold tracking-tight text-ink">
        Comments
      </h2>
      <div className="mt-6 min-h-40">
        {near && (
          <Giscus
            repo="itsmrnatural/website"
            repoId="R_kgDOThnGoA"
            category="General"
            categoryId="DIC_kwDOThnGoM4DB02i"
            mapping="pathname"
            strict="0"
            reactionsEnabled="1"
            emitMetadata="0"
            inputPosition="top"
            theme={theme === "dark" ? "transparent_dark" : "light"}
            lang="en"
            loading="lazy"
          />
        )}
      </div>
    </section>
  );
}

/**
 * Individual blog post page.
 * At xl and up: sidenotes in the left margin, a 45rem (720px) column, the table of contents
 * on the right. Below xl: one column, the table of contents folded into a disclosure,
 * sidenotes inline.
 * @param {Object} props
 * @param {Object} props.post - Post metadata (no body)
 * @param {Object} props.mdxSource - Serialized MDX
 * @param {Array} props.headings - h2 to h5 headings: { id, text, level }
 */
export default function BlogPost({ post, mdxSource, headings }) {
  const activeId = useActiveHeading(headings);
  const showToc = headings.length >= 2;

  return (
    <>
      <Seo
        title={post.title}
        description={post.preview}
        path={`/blog/${post.slug}`}
        image={post.image || `/api/og?slug=${post.slug}`}
        type="article"
      />
      <ReadingProgress />

      <Reveal>
        <Page width="post">
          <div className="mx-auto w-full max-w-[45rem] xl:grid xl:max-w-none xl:grid-cols-[minmax(0,1fr)_minmax(0,45rem)_minmax(0,1fr)] xl:gap-x-10">
            <article className="space-y-8 xl:col-start-2">
              <div className="space-y-6">
                <Button href="/blog" variant="ghost" size="sm" className="-ml-3">
                  <Icon as={ArrowLeft} size={14} />
                  Back to Blog
                </Button>
                <PostHeader post={post} />
              </div>

              {post.image && (
                <figure className="relative aspect-[2/1] overflow-hidden rounded-control border border-rule">
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 45rem, 100vw"
                    className="object-cover"
                  />
                </figure>
              )}

              {showToc && (
                <div className="xl:hidden">
                  <TocInline headings={headings} activeId={activeId} />
                </div>
              )}

              <div className="post-body">
                <MDXRemote {...mdxSource} components={mdxComponents} />
              </div>
            </article>

            {showToc && (
              <aside className="hidden xl:col-start-3 xl:row-start-1 xl:block">
                <Toc headings={headings} activeId={activeId} />
              </aside>
            )}

            <div className="mt-14 xl:col-start-2">
              <Comments />
            </div>
          </div>
        </Page>
      </Reveal>
    </>
  );
}

/**
 * Get static paths for all blog posts
 * @returns {Object} Paths and fallback configuration
 */
export async function getStaticPaths() {
  const posts = getAllPosts();

  return {
    paths: posts.map((post) => ({ params: { id: post.slug } })),
    fallback: false,
  };
}

/**
 * Get static props for a specific blog post
 * @param {Object} context - Next.js context
 * @returns {Object} Props containing post data, MDX source and headings
 */
export async function getStaticProps({ params }) {
  const post = getPostBySlug(params.id);

  if (!post) {
    return { notFound: true };
  }

  // Filled by rehypeCollectHeadings while the MDX is compiled, so the table of contents uses
  // exactly the ids that end up in the page.
  const headings = [];

  const mdxSource = await serialize(post.content, {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeHighlight, // highlighting happens here, once, not in the browser
        rehypeSlug,
        [rehypeCollectHeadings, headings],
        [
          rehypeAutolinkHeadings,
          {
            behavior: "append",
            properties: { className: ["heading-anchor"], ariaLabel: "Link to this section" },
            content: { type: "text", value: "#" },
          },
        ],
      ],
    },
    parseFrontmatter: false,
    scope: {},
  });

  return {
    props: {
      post: {
        slug: post.slug,
        title: post.title,
        date: post.date,
        dateLabel: formatPostDate(post.date),
        author: post.author,
        image: post.image,
        emoji: post.emoji,
        preview: post.preview,
        tags: post.tags,
        readingTime: post.readingTime,
      },
      mdxSource,
      headings,
    },
  };
}

// Render inside <Page> instead of the temporary legacy container (see Shell).
BlogPost.usesPageContainer = true;
