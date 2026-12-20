import { site } from "@config/site";

const GITHUB_API = "https://api.github.com";
const EXCLUDED_ORGS = new Set(["pypke"]);
const TIMEOUT_MS = 8000;

/** Request headers. The token is optional: a missing one must not send "Bearer undefined" (GitHub answers 401). */
function githubHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_API_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_API_TOKEN}`;
  }
  return headers;
}

async function fetchRepos(url) {
  const response = await fetch(url, {
    headers: githubHeaders(),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`GitHub API returned ${response.status} for ${new URL(url).pathname}`);
  }
  return response.json();
}

/** A homepage is free text on GitHub. Only an http(s) URL is safe to put in an href. */
const safeHomepage = (value) => (/^https?:\/\//i.test(value || "") ? value : null);

/** Keeps only the fields the site renders (no undefined: getStaticProps must serialise it). */
function toRepo(raw) {
  return {
    name: raw.name,
    description: raw.description || null,
    language: raw.language || null,
    stars: raw.stargazers_count ?? 0,
    forks: raw.forks_count ?? 0,
    pushedAt: raw.pushed_at || null,
    url: raw.html_url,
    homepage: safeHomepage(raw.homepage),
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    isContributor: raw.owner.login.toLowerCase() !== site.githubUsername.toLowerCase(),
  };
}

/**
 * Public repositories the site owner owns, plus the collaborator and organisation
 * repositories the token can see, trimmed to what the Projects page uses. Non-owned
 * repositories are marked `isContributor` and get the "contributor" chip in the list.
 *
 * The token is required for the wider list: the unauthenticated endpoint only returns
 * public repositories owned by the account. Private repositories are always filtered.
 *
 * Shared by getStaticProps (pages/projects.jsx) and the handler below, which the page
 * calls only for its "Retry" button.
 *
 * Throws when GitHub cannot be reached; the callers decide what to do about that.
 */
export async function getRepositories() {
  let raw = null;

  // `/user/repos` defaults to owner + collaborator + organisation member. Keep the
  // explicit list so the intent is clear; private repositories are filtered below.
  if (process.env.GITHUB_API_TOKEN) {
    try {
      raw = await fetchRepos(
        `${GITHUB_API}/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member`,
      );
    } catch (error) {
      console.warn(`${error.message}; falling back to the public endpoint`);
    }
  }

  if (!raw) {
    // Unauthenticated: public repositories owned by the account only. Contributions
    // cannot be listed without a token.
    raw = await fetchRepos(`${GITHUB_API}/users/${site.githubUsername}/repos?per_page=100&sort=pushed`);
  }

  return raw
    .filter((repo) => !repo.private && !EXCLUDED_ORGS.has(repo.owner.login.toLowerCase()))
    .map(toRepo);
}

/**
 * GET /api/repos → { repos, generatedAt }. Cached at the edge for an hour so the token is
 * not spent per visitor; the page itself no longer polls it.
 */
export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  // The CDN caches per full URL, so `/api/repos?junk=...` misses the cache. Send query
  // strings back to the canonical URL without calling GitHub; the redirect is cacheable.
  if (req.url?.includes("?")) {
    res.setHeader("Cache-Control", "public, s-maxage=86400");
    res.redirect(308, "/api/repos");
    return;
  }

  try {
    const repos = await getRepositories();
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ repos, generatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Error fetching repositories:", error);
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "Could not reach GitHub" });
  }
}
