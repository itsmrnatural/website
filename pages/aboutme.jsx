import Seo from "@components/Seo";
import VerifyMe from "@components/shell/VerifyMe";
import { Ledger, LedgerRow, Page, PageHeader, Reveal, Section } from "@components/ui";

const intro =
  "So, I don't have much to write here. But I guess welcome to my site. I'll fix this section one day, hopefully.";

// Placeholder copy until the owner writes their own paragraphs.
const paragraphs = [
  "TODO(owner): paragraph one. What I build.",
  "TODO(owner): paragraph two. What I'm learning at NIT Delhi.",
  "TODO(owner): paragraph three. What I read and listen to.",
];

const experience = [
  {
    title: "Personal Projects",
    period: "2019 - Present",
    description:
      "Developed multiple applications using python, this web stack, etc. Experimenting with different technologies and frameworks.",
  },
];

const education = [
  {
    institution: "National Institute Of Technology, Delhi",
    degree: "B.Eng. — Computer Science & Engineering",
    period: "2025 - Present",
    description:
      "Pursuing my engineering course from this institution. Let's see what this journey entails.",
  },
  {
    institution: "Self-taught Developer",
    degree: "Web Development & Programming",
    period: "2019 - Present",
    description:
      "Self-learnt through online courses, documentation, and hands-on approach. Trying and learning strange languages.",
  },
];

/**
 * About Me: content first. No photo and no résumé button until the owner supplies a real
 * photo and a working file (decision 2); the layout does not leave a gap for either.
 */
export default function AboutMe() {
  return (
    <>
      <Seo title="About" description="About me" />

      <Reveal>
        <Page>
          <PageHeader title="About Me" description="Developer • Student • Severe Coffee Addict" />

          <div className="space-y-6">
            <p className="max-w-measure text-h2 font-semibold tracking-tight text-ink">{intro}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="max-w-measure text-body text-ink-muted">
                {paragraph}
              </p>
            ))}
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
        </Page>
      </Reveal>
    </>
  );
}

// Render inside <Page> instead of the temporary legacy container (see Shell).
AboutMe.usesPageContainer = true;
