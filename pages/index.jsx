import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import NowLine from "@components/NowLine";
import Seo from "@components/Seo";
import { Icon, Ledger, LedgerRow, Meta, Page, Reveal, Section } from "@components/ui";
import { featured, repoUrl } from "@config/featured";
import { formatPostDate, getAllPosts } from "@lib/mdx";

const intro = "I have been programming since I was 14 and after seven years, I still love to do this. I grew up trying to make mods and discord bots, in a time where you had to ask for help on forums and discord servers. Now I mostly build or tinker with things I like or discover. It's spontaneous; I can't make up my mind to work on something unless it just happens. I strongly root for user privacy and independent thinking free from bubbles.";

const quote = "Having spent a whole year at home, I came to realize that I may not be the super introvert I thought I was. Though I might not speak much when I am with friends, I do genuinely enjoy their company and the humour they bring to my life.";

/**
 * The ledger action ("All posts →"). Section's own actionLabel link is 20px tall, under
 * the 24px target minimum, and Section is shared, so Home draws its own at h-6.
 */
function SectionLink({ href, children }) {
  return (
    <Link
      href={href}
      className="inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-meta text-ink-muted transition-colors duration-fast hover:text-ink"
    >
      <span>{children}</span>
      <Icon as={ArrowRight} size={14} />
    </Link>
  );
}

export async function getStaticProps() {
  const [post] = getAllPosts();

  // Only what Home renders: the post body never reaches the client.
  const latestPost = post
    ? {
        slug: post.slug,
        title: post.title,
        preview: post.preview,
        tags: post.tags,
        date: post.date,
        dateLabel: formatPostDate(post.date),
        readingTime: post.readingTime,
      }
    : null;

  return { props: { latestPost } };
}

/**
 * Home: introduction, the Now line, featured projects, latest post, a quote, contact.
 * Sets the pattern the blog index copies.
 */
export default function Home({ latestPost }) {
  return (
    <>
      <Seo title="Home" />

      <Reveal>
        <Page>
          {/* Eyebrow, heading and intro as one block, with the Now line under it. */}
          <div className="flex min-w-0 flex-col gap-4">
            <header className="space-y-4">
              <Meta className="text-trim-top uppercase tracking-wider">
                Student · Programmer · Coffee addict
              </Meta>
              <h1 className="text-display font-bold tracking-tight text-ink">
                Hey, I&apos;m Dhananjay
              </h1>
            </header>
            <p className="max-w-measure text-lead text-ink-muted">{intro}</p>
            <NowLine />
          </div>

          <Section title="Featured projects" action={<SectionLink href="/projects">All projects</SectionLink>}>
            <Ledger>
              {featured.map((project) => (
                <LedgerRow
                  key={project.name}
                  title={project.name}
                  href={repoUrl(project.name, project.owner)}
                  external
                  meta={project.stack.join(" · ")}
                  description={project.blurb}
                />
              ))}
            </Ledger>
          </Section>

          {latestPost && (
            <Section title="Latest post" action={<SectionLink href="/blog">All posts</SectionLink>}>
              <Ledger>
                <LedgerRow
                  title={latestPost.title}
                  href={`/blog/${latestPost.slug}`}
                  meta={
                    <span className="text-micro">
                      <time dateTime={latestPost.date}>{latestPost.dateLabel}</time> ·{" "}
                      {latestPost.readingTime}
                    </span>
                  }
                  description={latestPost.preview}
                  tags={latestPost.tags}
                />
              </Ledger>
            </Section>
          )}

          <figure className="space-y-4">
            <blockquote className="max-w-measure text-lead italic text-ink">{quote}</blockquote>
            <figcaption className="font-mono text-meta text-ink-muted">
              — Me, while alone and bored.
            </figcaption>
          </figure>
        </Page>
      </Reveal>
    </>
  );
}

