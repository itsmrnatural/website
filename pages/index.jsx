import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code,
  DiscordLogo,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
} from "@phosphor-icons/react";
import LastFm from "@components/ui/icons/LastFm";
import NowLine from "@components/NowLine";
import Seo from "@components/Seo";
import {
  Button,
  Icon,
  Ledger,
  LedgerRow,
  Page,
  PageHeader,
  Reveal,
  Section,
} from "@components/ui";
import { featured, repoUrl } from "@config/featured";
import { site } from "@config/site";
import { getAllPosts } from "@lib/mdx";

// Self-hosted still from the owner's old imgur avatar, so the page no longer waits on a
// 1.1MB third-party GIF. Swap public/avatar.webp when the owner has a better picture.
const portrait = "/avatar.webp";

const intro =
  "I had this interest in programming since I was 14 and now after 5 years, I still love to do this. Along the way I have picked up interests in things I might have not even thought of when I was younger. Like serious love for the indie music community, great appreciation for anime's and manga's way of storytelling, and a severe addiction to coffee.";

const socialIcons = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  discord: DiscordLogo,
  lastfm: LastFm,
  leetcode: Code,
};

// Contact is one list, one place. Source belongs next to the licence in the footer.
const contacts = site.socials.filter((social) => social.id !== "source");

const quote =
  "Having spent the whole last year at home, I have come to realize that I may not be the introvert I thought I was. Though I might not speak much when I am with friends, I do genuinely enjoy their company and the humour they bring to my life.";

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

// Fixed locale and zone: the label is built at build time and must match on the client.
const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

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
        dateLabel: dateFormat.format(new Date(post.date)),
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
          <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-start sm:justify-between">
            <PageHeader
              className="min-w-0"
              eyebrow="Student · Programmer · Coffee addict"
              title="Hey, I'm Dhananjay"
              description={intro}
            />
            <Image
              alt="Dhananjay's profile picture"
              src={portrait}
              width={192}
              height={192}
              sizes="96px"
              className="h-20 w-20 shrink-0 rounded-full border border-rule bg-surface object-cover sm:h-24 sm:w-24"
            />
          </div>

          <NowLine />

          <Section title="Featured projects" action={<SectionLink href="/projects">All projects</SectionLink>}>
            <Ledger>
              {featured.map((project) => (
                <LedgerRow
                  key={project.name}
                  title={project.name}
                  href={repoUrl(project.name)}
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
                    <>
                      <time dateTime={latestPost.date}>{latestPost.dateLabel}</time> ·{" "}
                      {latestPost.readingTime}
                    </>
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

          <Section title="Contact">
            <ul role="list" className="flex flex-wrap gap-3">
              <li>
                <Button href={`mailto:${site.email}`} size="sm">
                  <Icon as={EnvelopeSimple} size={16} />
                  {site.email}
                </Button>
              </li>
              {contacts.map((social) => {
                const SocialIcon = socialIcons[social.id];
                return (
                  <li key={social.id}>
                    <Button href={social.href} external size="sm">
                      {SocialIcon && <Icon as={SocialIcon} size={16} />}
                      <span>{social.label}</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </Section>
        </Page>
      </Reveal>
    </>
  );
}

// Render inside <Page> instead of the temporary legacy container (see Shell).
Home.usesPageContainer = true;
