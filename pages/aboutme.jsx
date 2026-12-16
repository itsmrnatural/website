import { Code, DiscordLogo, EnvelopeSimple, GithubLogo, LinkedinLogo } from "@phosphor-icons/react";
import Seo from "@components/Seo";
import VerifyMe from "@components/shell/VerifyMe";
import {
  Button,
  Figure,
  Icon,
  LastFm,
  Ledger,
  LedgerRow,
  Page,
  PageHeader,
  Reveal,
  Section,
} from "@components/ui";
import { aboutFigure } from "@config/figures";
import { site } from "@config/site";

const socialIcons = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  discord: DiscordLogo,
  lastfm: LastFm,
  leetcode: Code,
};

// Contact is one list, one place. Source belongs next to the licence in the footer.
const contacts = site.socials.filter((social) => social.id !== "source");

const paragraphs = [
  "Managing coursework with what's really important like system design, debugging, fault testing and the biggest: having fun, else I would not. ",
  "Recently I got into fantasy novels, things I like most about them are, that fantasy authors write a lot, like a real lot, so you're instantly dropped into worlds that you can read for months, as soon as you open the first one. Underdog or rebellion stories excite me most, seeing characters challenge a force larger than themselves, say Luthen Rael (Andor).",
  "You can talk to me about anything technical or thought-provoking, or separately nerd out with me on movies, novels, and f1. Just hit me up.",
];

const experience = [
  {
    title: "Self-taught Developer",
    period: "2019 - Present",
    description: "Self-learnt through online courses, documentation, and hands-on approach. Developed multiple applications using python, this web stack, etc. Experimenting with different technologies and frameworks.",
  },
];

const education = [
  {
    institution: "National Institute Of Technology, Delhi",
    degree: "Computer Science & Engineering",
    period: "2025 - Present",
    description: "Pursuing my engineering course from this institution. Let's see what will happen next.",
  },
  
];

/**
 * About Me: content first. The text block has one picture beside it, on the right, level with
 * the first line's capitals (src/config/figures.js). No résumé button until the owner supplies
 * a working file (decision 2).
 */
export default function AboutMe() {
  return (
    <>
      <Seo title="About" description="About me" />

      <Reveal>
        <Page>
          <div className="space-y-4">
            <PageHeader title="About Me" />

            {/* Text left, one picture right, tops level. Below sm the picture sits under the text. */}
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-x-10">
              <div className="min-w-0 space-y-5">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph} className="max-w-measure text-body text-ink-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
              <Figure
                {...aboutFigure}
                sizes="(min-width: 640px) 224px, 256px"
                imageClassName="aspect-[4/5]"
                className="max-w-64 sm:max-w-none sm:self-start"
              />
            </div>
          </div>

          <Section title="Experience">
            <Ledger>
              {experience.map((item) => (
                <LedgerRow
                  key={item.title}
                  title={item.title}
                  meta={item.period}
                  description={item.description}
                />
              ))}
            </Ledger>
          </Section>

          <Section title="Education">
            <Ledger>
              {education.map((item) => (
                <LedgerRow
                  key={item.institution}
                  title={item.institution}
                  meta={item.period}
                  description={
                    <>
                      <span className="block text-ink">{item.degree}</span>
                      {item.description}
                    </>
                  }
                />
              ))}
            </Ledger>
          </Section>

          <Section title="Verify me">
            <VerifyMe />
          </Section>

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
