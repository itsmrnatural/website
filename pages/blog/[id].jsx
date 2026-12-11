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
import {
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  rehypeCitationLabel,
  rehypeCodeHighlight,
  rehypeCodeTitle,
  rehypeCollectHeadings,
} from "@lib/mdx";
import { useTheme } from "@lib/ThemeContext";

// Loaded only once the comments are near the viewport, and never on the server.
const Giscus = dynamic(() => import("@giscus/react"), { ssr: false });

/**
 * The post header: one quiet row (date, reading time, every tag), the title, and the post's
 * one-line preview under it. No panel; the type does the work. The social card for link
 * previews is drawn separately by pages/api/og.jsx.
 */
function PostHeader({ post }) {
  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Meta>
          <time dateTime={post.date}>{post.dateLabel}</time> · {post.readingTime}
        </Meta>
        {post.tags.map((tag) => (
          <Chip key={tag}>{tag}</Chip>
        ))}
      </div>

      <h1 className="text-display font-bold tracking-tight text-ink text-balance hyphens-auto break-words">
        {post.title}
      </h1>

      {post.preview && <p className="text-lead text-ink-muted text-pretty">{post.preview}</p>}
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
    <section
      ref={section}
      aria-labelledby="comments-heading"
      className="border-t border-rule pt-10"
    >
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
 * At xl and up: the back link and sidenotes in the left margin, a 48rem (768px) column that
 * leans left so the text runs wider, the table of contents on the right. Below xl: one column,
 * the back link above the header, the
 * table of contents folded into a disclosure, sidenotes inline.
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
          <div className="mx-auto w-full max-w-[48rem] xl:grid xl:max-w-none xl:grid-cols-[minmax(0,1fr)_minmax(0,48rem)_minmax(0,2fr)] xl:gap-x-10">
            {/* xl and up: the back link sits in the empty left margin, level with the header. */}
            <div className="hidden xl:col-start-1 xl:row-start-1 xl:block xl:self-start">
              <Button href="/blog" variant="ghost" size="sm" className="-ml-3 whitespace-nowrap">
                <Icon as={ArrowLeft} size={14} />
                Back to Blog
              </Button>
            </div>

            <article className="space-y-6 xl:col-start-2">
              <div className="space-y-6">
                <Button href="/blog" variant="ghost" size="sm" className="-ml-3 xl:hidden">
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
                    sizes="(min-width: 1280px) 48rem, 100vw"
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

            <div className="mt-10 xl:col-start-2">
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
        rehypeCodeTitle, // ```c title="x.c" -> data-title on the <code>, read by CodeBlock
        rehypeCodeHighlight, // ```c highlight="2,4-6" -> data-highlight, read by CodeBlock
        rehypeHighlight, // highlighting happens here, once, not in the browser
        rehypeSlug,
        rehypeCitationLabel, // GFM's "Footnotes" heading becomes "Citations"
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
    // Posts are repo content, not user input, so let them pass JSX expressions such as
    // <PostImage width={1600} />. Imports stay blocked, and dangerous calls are still removed.
    blockJS: false,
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
