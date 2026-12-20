import { useEffect, useState } from "react";
import Seo from "@components/Seo";
import Repositories, { FeaturedProjects, ageLabel } from "@components/Repositories";
import { Page, PageHeader, Reveal, Section } from "@components/ui";
import { featured, repoUrl } from "@config/featured";
import { getRepositories } from "./api/repos";

const REVALIDATE_SECONDS = 3600;
const CLOCK_TICK_MS = 60_000;

/**
 * Static page, regenerated at most once an hour. If GitHub fails:
 *  - during `next build` (and in dev) the page is built with an honest error state and
 *    regenerates after a minute, so the build never breaks;
 *  - while serving, the error is rethrown so Next keeps the last good page.
 */
export async function getStaticProps() {
  try {
    const repos = await getRepositories();
    return {
      props: { repos, generatedAt: new Date().toISOString(), failed: false },
      revalidate: REVALIDATE_SECONDS,
    };
  } catch (error) {
    console.error("Projects: could not fetch repositories:", error);

    const canKeepStalePage =
      process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
    if (canKeepStalePage) {
      throw error;
    }

    return { props: { repos: [], generatedAt: new Date().toISOString(), failed: true }, revalidate: 60 };
  }
}

export default function Projects({ repos: initialRepos, generatedAt: initialGeneratedAt, failed }) {
  // Set only by a successful "Retry"; until then the build-time props are the truth.
  const [retried, setRetried] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [retryFailed, setRetryFailed] = useState(false);

  const repos = retried ? retried.repos : initialRepos;
  const generatedAt = retried ? retried.generatedAt : initialGeneratedAt;

  // The build time on the first render (so server and client agree), then the visitor's clock
  // once mounted, so the relative labels do not go stale while the page sits open.
  const [now, setNow] = useState(() => Date.parse(generatedAt));

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, CLOCK_TICK_MS);
    // Background tabs throttle timers; catch up as soon as the tab is visible again.
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  let status = "ready";
  if (retrying) {
    status = "loading";
  } else if (!retried && (failed || retryFailed)) {
    status = "error";
  }

  // Only meaningful when there is data; an error state leaves the line out.
  const fetched = ageLabel(generatedAt, now);
  const showFetched = Boolean(fetched) && (!failed || retried);

  const retry = async () => {
    setRetrying(true);
    setRetryFailed(false);
    try {
      const response = await fetch("/api/repos");
      if (!response.ok) {
        throw new Error(`/api/repos returned ${response.status}`);
      }
      setRetried(await response.json());
    } catch (error) {
      console.error("Projects: retry failed:", error);
      setRetryFailed(true);
    } finally {
      setRetrying(false);
    }
  };

  const byUrl = new Map(repos.map((repo) => [repo.url.toLowerCase(), repo]));
  const featuredProjects = featured.map((project) => {
    const url = repoUrl(project.name, project.owner);
    return { ...project, url, repo: byUrl.get(url.toLowerCase()) ?? null };
  });
  // Match by URL, not name: a featured repo can share its name with an unrelated one.
  const featuredUrls = new Set(featuredProjects.map((project) => project.url.toLowerCase()));
  const others = repos.filter((repo) => !featuredUrls.has(repo.url.toLowerCase()));

  return (
    <>
      <Seo title="Projects" description="Explore my GitHub repositories and personal projects" />

      <Reveal>
        <Page>
          <PageHeader
            title="My Projects"
            description="Explore my open source repositories and personal projects"
            meta={showFetched ? `Repositories fetched ${fetched}` : undefined}
          />

          <Section title="Featured">
            <FeaturedProjects projects={featuredProjects} now={now} />
          </Section>

          <Section title="All Projects">
            <Repositories repos={others} now={now} status={status} onRetry={retry} />
          </Section>
        </Page>
      </Reveal>
    </>
  );
}

