import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import {
  Button,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Icon,
  Ledger,
  LedgerRow,
  LedgerSkeleton,
  Meta,
  Select,
} from "./ui";

/** The search box appears only when there is enough to search (docs/redesign-plan.md, Projects). */
const SEARCH_THRESHOLD = 12;
const INITIAL_VISIBLE = 10;
const SHOW_MORE_STEP = 10;

const sortOptions = [
  { value: "updated", label: "Recently updated" },
  { value: "stars", label: "Most stars" },
  { value: "forks", label: "Most forks" },
];

const DAY = 86_400_000;

/**
 * "3d ago", measured from `now`. The first render passes the build time, so the server HTML
 * and the hydrated page agree; pages/projects.jsx then swaps in the visitor's clock, so the
 * label does not keep claiming an old age on a cached page.
 */
export function updatedLabel(pushedAt, now) {
  const then = Date.parse(pushedAt);
  if (!pushedAt || Number.isNaN(then) || Number.isNaN(now)) {
    return null;
  }

  const days = Math.max(0, Math.floor((now - then) / DAY));
  if (days < 1) {
    return "today";
  }
  if (days === 1) {
    return "1d ago";
  }
  if (days < 30) {
    return `${days}d ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months}mo ago`;
  }

  const years = Math.floor(days / 365);
  return `${years}y ago`;
}

/** "just now", "12m ago", "5h ago", then updatedLabel's days. For stating how old the data is. */
export function ageLabel(value, now) {
  const then = Date.parse(value);
  if (!value || Number.isNaN(then) || Number.isNaN(now)) {
    return null;
  }

  const minutes = Math.floor(Math.max(0, now - then) / 60_000);
  if (minutes < 1) {
    return "just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  return updatedLabel(value, now);
}

const plural = (count, one, many) => `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

/** "3 stars · 3d ago": zero counts are left out rather than shown as 0. */
export function repoMeta(repo, now, status) {
  return [
    status,
    repo?.stars > 0 && plural(repo.stars, "star", "stars"),
    repo?.forks > 0 && plural(repo.forks, "fork", "forks"),
    repo && updatedLabel(repo.pushedAt, now),
  ]
    .filter(Boolean)
    .join(" · ");
}

const byPushed = (a, b) => (Date.parse(b.pushedAt) || 0) - (Date.parse(a.pushedAt) || 0);

const sorters = {
  updated: (a, b) => byPushed(a, b) || a.name.localeCompare(b.name),
  stars: (a, b) => b.stars - a.stars || byPushed(a, b) || a.name.localeCompare(b.name),
  forks: (a, b) => b.forks - a.forks || byPushed(a, b) || a.name.localeCompare(b.name),
};

/** Filter by language and search text, then sort. Pure, so it is easy to test. */
export function selectRepos(repos, { language, query, sort }) {
  const text = query.trim().toLowerCase();

  return repos
    .filter((repo) => !language || repo.language === language)
    .filter((repo) => {
      if (!text) {
        return true;
      }
      return [repo.name, repo.description, repo.topics.join(" ")]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(text));
    })
    .sort(sorters[sort] || sorters.updated);
}

/**
 * Featured projects: two larger ledger rows. The blurb, stack and status come from
 * src/config/featured.js; the stats are merged in from GitHub when it answered, so the
 * rows still read properly when it did not.
 *
 * @param {Object} props
 * @param {Array} props.projects - featured entries, each with `repo` (the GitHub data or null)
 * @param {number} props.now - the clock the relative labels are measured against
 */
export function FeaturedProjects({ projects, now }) {
  return (
    <ul role="list" className="divide-y divide-ink/10">
      {projects.map(({ name, blurb, stack, status, url, repo }) => {
        // Empty when GitHub did not answer and no status is set: then there is no leader either.
        const meta = repoMeta(repo, now, status);

        return (
          <li key={name} className="py-6 space-y-3">
            <div className="flex flex-col gap-y-1 sm:flex-row sm:flex-nowrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <h3 className="min-w-0 text-lead font-semibold tracking-tight text-ink">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-baseline gap-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="break-words">{name}</span>
                  <Icon as={ArrowUpRight} size={16} className="self-center text-ink-muted" />
                </a>
              </h3>
              {meta && <span className="leader hidden sm:block" aria-hidden="true" />}
              {meta && <Meta className="sm:shrink-0 sm:text-right">{meta}</Meta>}
            </div>

            <p className="max-w-summary text-body text-ink text-pretty">{blurb}</p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {stack.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {stack.map((item) => (
                    <Chip key={item}>{item}</Chip>
                  ))}
                </div>
              )}
              {repo?.homepage && (
                <a
                  href={repo.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-6 items-center gap-1 font-mono text-meta text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                  <span>Website</span>
                  <Icon as={ArrowUpRight} size={14} />
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The "All Projects" index: ledger rows, language chips, sort, search (only when there are
 * many repositories) and "Show more". Also owns the loading, error and empty states.
 *
 * @param {Object} props
 * @param {Array} props.repos - trimmed repositories (see pages/api/repos.js)
 * @param {number} props.now - the clock the relative labels are measured against
 * @param {"ready"|"loading"|"error"} props.status
 * @param {Function} props.onRetry
 */
export default function Repositories({ repos, now, status = "ready", onRetry }) {
  const [sort, setSort] = useState("updated");
  const [language, setLanguage] = useState(null);
  const [query, setQuery] = useState("");
  const filterKey = `${language}|${query}|${sort}`;
  const [expanded, setExpanded] = useState({ key: filterKey, count: INITIAL_VISIBLE });

  const listRef = useRef(null);
  const focusIndex = useRef(null);

  const languages = useMemo(() => {
    const counts = new Map();
    repos.forEach((repo) => repo.language && counts.set(repo.language, (counts.get(repo.language) || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name);
  }, [repos]);

  const results = useMemo(() => selectRepos(repos, { language, query, sort }), [repos, language, query, sort]);

  // "Show more" starts over whenever the filters or the sort change. Adjusting state while
  // rendering is React's pattern for this; an effect would paint the stale list first.
  if (expanded.key !== filterKey) {
    setExpanded({ key: filterKey, count: INITIAL_VISIBLE });
  }
  const visible = expanded.key === filterKey ? expanded.count : INITIAL_VISIBLE;
  const shown = results.slice(0, visible);

  const showMore = () => {
    focusIndex.current = shown.length; // the first row that is about to appear
    setExpanded({ key: filterKey, count: visible + SHOW_MORE_STEP });
  };

  // Keyboard users keep their place: focus moves to the first new row.
  useEffect(() => {
    if (focusIndex.current === null) {
      return;
    }
    listRef.current?.querySelectorAll("li a")[focusIndex.current]?.focus();
    focusIndex.current = null;
  }, [visible]);

  const clearFilters = () => {
    setLanguage(null);
    setQuery("");
  };

  if (status === "loading") {
    return <LedgerSkeleton rows={4} label="Loading repositories…" />;
  }

  if (status === "error") {
    return (
      <ErrorState
        title="Failed to load repositories."
        message="GitHub didn't answer. Please try again later."
        onRetry={onRetry}
      />
    );
  }

  if (repos.length === 0) {
    return <EmptyState title="No projects found" description="Check back later for updates" />;
  }

  const filtered = results.length !== repos.length;

  return (
    <div className="space-y-5">
      {repos.length > SEARCH_THRESHOLD && (
        <Field
          id="repo-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onClear={() => setQuery("")}
          placeholder="Search repositories…"
          enableShortcut
          className="sm:max-w-sm"
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {languages.length > 1 && (
          <div role="group" aria-label="Filter by language" className="flex flex-wrap gap-1.5">
            <Chip size="sm" active={language === null} onClick={() => setLanguage(null)}>
              All
            </Chip>
            {languages.map((name) => (
              <Chip
                key={name}
                size="sm"
                active={language === name}
                onClick={() => setLanguage(language === name ? null : name)}
              >
                {name}
              </Chip>
            ))}
          </div>
        )}
        <Select
          label="Sort"
          prefix="Sort:"
          variant="ghost"
          value={sort}
          onChange={setSort}
          options={sortOptions}
          className="sm:ml-auto"
        />
      </div>

      {results.length === 0 ? (
        <EmptyState
          title="No matching repositories"
          description="Nothing matches those filters. Try a different language or clear the search."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        <>
          <Meta>
            {plural(results.length, "repository", "repositories")}
            {filtered && ` of ${repos.length}`}
          </Meta>

          <div ref={listRef}>
            <Ledger>
              {shown.map((repo) => {
                const tags = [...(repo.isContributor ? ["contributor"] : []), ...repo.topics.slice(0, 4)];
                return (
                  <LedgerRow
                    key={repo.name}
                    title={repo.name}
                    href={repo.url}
                    external
                    meta={repoMeta(repo, now)}
                    description={repo.description || undefined}
                    tags={tags}
                  />
                );
              })}
            </Ledger>
          </div>

          {results.length > INITIAL_VISIBLE && (
            <div className="flex flex-wrap items-center gap-4">
              {shown.length < results.length && (
                <Button variant="secondary" onClick={showMore}>
                  Show more
                </Button>
              )}
              <Meta role="status">
                Showing {shown.length} of {results.length}
              </Meta>
            </div>
          )}
        </>
      )}
    </div>
  );
}
