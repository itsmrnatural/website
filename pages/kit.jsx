import { useState } from "react";
import {
  Archive,
  ArrowSquareOut,
  CalendarPlus,
  Clock,
  Copy,
  DownloadSimple,
  GitFork,
  Star,
  Tray,
  TreeStructure,
} from "@phosphor-icons/react";
import Seo from "@components/Seo";
import {
  Button,
  Chip,
  EmptyState,
  ErrorScreen,
  ErrorState,
  Field,
  Icon,
  Ledger,
  LedgerRow,
  LedgerSkeleton,
  Menu,
  Meta,
  Page,
  PageHeader,
  Section,
  Select,
  Skeleton,
  Toast,
} from "@components/ui";
import LastFm from "@components/ui/icons/LastFm";
import { NowLineView } from "@components/NowLine";
import Footer from "@components/shell/Footer";
import Header from "@components/shell/Header";
import { PresenceStatusView } from "@components/shell/PresenceStatus";
import { RouteBarView } from "@components/shell/RouteBar";
import { ThemeToggleView } from "@components/shell/ThemeToggle";

// Presence states for the Now line and footer status, so every state is reviewable offline.
const presenceStates = [
  {
    title: "Playing",
    presence: {
      status: "ready",
      discordStatus: "online",
      spotify: { song: "Windowlicker", artist: "Aphex Twin", url: "https://open.spotify.com" },
    },
  },
  {
    title: "Playing, long title",
    presence: {
      status: "ready",
      discordStatus: "online",
      spotify: {
        song: "A very long track title that has to be cut off at the edge of its line",
        artist: "An artist with a similarly generous name",
        url: null,
      },
    },
  },
  {
    title: "Online, nothing playing",
    presence: { status: "ready", discordStatus: "online", spotify: null },
  },
  {
    title: "Idle",
    presence: { status: "ready", discordStatus: "idle", spotify: null },
  },
  {
    title: "Offline",
    presence: { status: "ready", discordStatus: "offline", spotify: null },
  },
  {
    title: "Lanyard unreachable (falls back to the offline line)",
    presence: { status: "unavailable", discordStatus: "offline", spotify: null },
  },
  {
    title: "Loading (the line is reserved but empty)",
    presence: { status: "loading", discordStatus: "offline", spotify: null },
  },
];

/**
 * /kit: every token and primitive, in both modes at once, for reviewing a change.
 * Not linked from the site and marked noindex. Each panel scopes its own theme with
 * the `.light` / `.dark` classes, so it renders correctly whatever the page theme is.
 */

// Class names are written out in full so Tailwind can see them.
const swatches = [
  { token: "paper", className: "bg-paper", note: "page background" },
  { token: "surface", className: "bg-surface", note: "raised surface, controls" },
  { token: "ink", className: "bg-ink", note: "primary text" },
  { token: "ink-muted", className: "bg-ink-muted", note: "secondary text" },
  { token: "rule", className: "bg-rule", note: "hairlines, dividers" },
  { token: "rule-strong", className: "bg-rule-strong", note: "control borders" },
  { token: "leader", className: "bg-leader", note: "ledger dot leaders" },
  { token: "accent", className: "bg-accent", note: "focus ring, one signal" },
  { token: "accent-ink", className: "bg-accent-ink", note: "text on accent" },
];

const typeScale = [
  { token: "text-display", className: "text-display font-bold tracking-tight", sample: "Display" },
  { token: "text-h2", className: "text-h2 font-semibold tracking-tight", sample: "Heading two" },
  { token: "text-lead", className: "text-lead", sample: "Lead paragraph, one step up from body." },
  { token: "text-body", className: "text-body", sample: "Body text at seventeen pixels, Karla." },
  { token: "text-meta", className: "text-meta font-mono", sample: "meta · 2026-11-29 · 14 stars" },
];

const sortOptions = [
  { value: "updated", label: "Recently updated", icon: Clock },
  { value: "stars", label: "Most stars", icon: Star },
  { value: "forks", label: "Most forks", icon: GitFork },
  { value: "created", label: "Newest", icon: CalendarPlus },
];

const menuItems = [
  { label: "Copy link", icon: Copy, onClick: () => {} },
  { label: "Download", icon: DownloadSimple, onClick: () => {} },
  {
    label: "Open on GitHub",
    icon: ArrowSquareOut,
    href: "https://github.com/itsmrnatural/website",
    external: true,
  },
  { label: "Archived", icon: Archive, disabled: true },
];

function Block({ title, children }) {
  return (
    <div className="space-y-3">
      <Meta className="uppercase tracking-wider">{title}</Meta>
      {children}
    </div>
  );
}

function Sheet({ scope }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("updated");
  const [activeChip, setActiveChip] = useState("react");
  const [toast, setToast] = useState(false);

  return (
    <div className="space-y-14">
      <Section title="Tokens">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {swatches.map(({ token, className, note }) => (
            <div key={token} className="space-y-1.5">
              <div className={`h-10 rounded-control border border-rule ${className}`} />
              <p className="font-mono text-meta text-ink">{token}</p>
              <p className="text-meta text-ink-muted">{note}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-14 rounded-chip border border-rule-strong" />
            <Meta>rounded-chip · 4px</Meta>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-14 rounded-control border border-rule-strong" />
            <Meta>rounded-control · 8px</Meta>
          </div>
        </div>
      </Section>

      <Section title="Type">
        <div className="space-y-5">
          {typeScale.map(({ token, className, sample }) => (
            <div key={token} className="space-y-1">
              <Meta>{token}</Meta>
              <p className={`text-ink ${className}`}>{sample}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Layout">
        <div className="space-y-6">
          <Block title="Page · measure">
            <div className="rounded-control border border-rule-strong">
              <Page width="measure">
                <PageHeader
                  eyebrow="Container"
                  title="Page owns the frame"
                  description="Pages render inside this and never set their own outer padding or max width."
                />
                <Ledger>
                  <LedgerRow title="max-w-measure" description="Reading width: 65ch." />
                  <LedgerRow
                    title="px-4 sm:px-6"
                    description="Side padding, shared by every page."
                  />
                </Ledger>
              </Page>
            </div>
          </Block>
          <Block title="Shell">
            <p className="text-body text-ink-muted">
              Skip link, Header, <span className="font-mono text-meta text-ink">main#main</span>,
              Footer. Migrated pages set{" "}
              <span className="font-mono text-meta text-ink">
                Component.usesPageContainer = true
              </span>{" "}
              and render their own <span className="font-mono text-meta text-ink">Page</span>.
            </p>
          </Block>
        </div>
      </Section>

      <Section title="Page header">
        <PageHeader
          eyebrow="Projects"
          title="Things I've built"
          description="A short lead that explains the page, set at the reading measure."
          actions={
            <>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
            </>
          }
        />
      </Section>

      <Section title="Buttons" actionLabel="See all" actionHref="/projects">
        <div className="space-y-5">
          <Block title="Variants · md">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="icon" label="Copy">
                <Icon as={Copy} size={18} />
              </Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>
          </Block>
          <Block title="Variants · sm">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="sm">
                Primary
              </Button>
              <Button variant="secondary" size="sm">
                Secondary
              </Button>
              <Button variant="ghost" size="sm">
                Ghost
              </Button>
              <Button variant="icon" size="sm" label="Copy">
                <Icon as={Copy} size={16} />
              </Button>
            </div>
          </Block>
          <Block title="With icon, as links">
            <div className="flex flex-wrap items-center gap-3">
              <Button href="/projects">
                <Icon as={TreeStructure} size={16} />
                <span>Internal link</span>
              </Button>
              <Button href="https://github.com/itsmrnatural/website" external>
                <Icon as={LastFm} size={16} />
                <span>External link</span>
              </Button>
            </div>
          </Block>
        </div>
      </Section>

      <Section title="Chips">
        <div className="flex flex-wrap items-center gap-2">
          <Chip>static</Chip>
          {["react", "next", "tailwind"].map((name) => (
            <Chip key={name} active={activeChip === name} onClick={() => setActiveChip(name)}>
              {name}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Controls">
        <div className="space-y-5">
          <Field
            id={`${scope}-search`}
            label="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery("")}
            placeholder="Search repositories…"
            enableShortcut={false}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Select
              label="Sort"
              value={sort}
              onChange={setSort}
              options={sortOptions}
              className="w-56"
            />
            <Menu label="More actions" items={menuItems} align="left" />
          </div>
        </div>
      </Section>

      <Section title="Ledger">
        <Ledger>
          <LedgerRow
            title="my-website"
            href="/projects"
            meta="updated 2d ago"
            description="Personal site. Next.js pages router, Tailwind v4, MDX blog."
            tags={["next", "tailwind", "mdx"]}
          />
          <LedgerRow
            title="c-problems"
            href="https://github.com/itsmrnatural/c-problems"
            external
            meta="★ 4"
            description="Practice problems and solutions in C."
            tags={["c"]}
          />
          <LedgerRow title="No link, no meta" description="A row that is not a link." />
        </Ledger>
        <Meta>Meta line · 2026-11-29</Meta>
      </Section>

      <Section title="States">
        <div className="space-y-6">
          <Block title="Loading">
            <LedgerSkeleton rows={2} />
            <div className="flex items-center gap-3 pt-2">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-4 w-40" />
            </div>
          </Block>
          <Block title="Empty">
            <EmptyState
              icon={Tray}
              title="No matching repositories"
              description="Nothing matches those filters. Try a different language or clear the search."
              actionLabel="Clear filters"
              onAction={() => setQuery("")}
            />
          </Block>
          <Block title="Error">
            <ErrorState
              title="Couldn't load repositories."
              message="GitHub API returned 403"
              onRetry={() => {}}
            />
          </Block>
          <Block title="Toast">
            <div className="flex items-center gap-3 min-h-10">
              <Button size="sm" aria-pressed={toast} onClick={() => setToast((shown) => !shown)}>
                {toast ? "Hide toast" : "Show toast"}
              </Button>
              <Toast show={toast}>Copied to clipboard</Toast>
            </div>
          </Block>
        </div>
      </Section>

      <Section title="Shell">
        <div className="space-y-8">
          <Block title="Header · links collapse into the menu below md; the toggle is always there">
            <div className="rounded-control border border-rule">
              <Header sticky={false} activeHref="/projects" />
            </div>
          </Block>
          <Block title="Theme toggle · light selected, dark selected">
            <div className="flex flex-wrap items-center gap-6">
              <ThemeToggleView theme="light" onSelect={() => {}} />
              <ThemeToggleView theme="dark" onSelect={() => {}} />
            </div>
          </Block>
          <Block title="Route bar · 15%, 60%, 100%">
            <div className="space-y-3">
              {[0.15, 0.6, 1].map((progress) => (
                <div key={progress} className="h-0.5 bg-rule">
                  <RouteBarView progress={progress} visible />
                </div>
              ))}
            </div>
          </Block>
          <Block title="Now line · every state">
            <div className="space-y-4">
              {presenceStates.map(({ title, presence }) => (
                <div key={title} className="space-y-1">
                  <p className="text-meta text-ink-muted">{title}</p>
                  <NowLineView presence={presence} />
                </div>
              ))}
            </div>
          </Block>
          <Block title="Footer Discord status · online, idle, offline, unknown">
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              {[presenceStates[2], presenceStates[3], presenceStates[4], presenceStates[5]].map(
                ({ title, presence }) => (
                  <PresenceStatusView key={title} presence={presence} />
                ),
              )}
            </div>
          </Block>
          <Block title="Footer">
            <div className="rounded-control border border-rule">
              <Footer />
            </div>
          </Block>
        </div>
      </Section>

      <Section title="Error screen">
        <div className="rounded-control border border-rule px-6">
          <ErrorScreen code="404" onRetry={() => {}} />
        </div>
      </Section>
    </div>
  );
}

function Panel({ mode, children }) {
  // The dark panel mirrors the light one visually. Hide it from assistive tech so
  // /kit does not expose two copies of every landmark and control.
  const hidden = mode === "dark";
  return (
    <section
      aria-label={`${mode} mode`}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={`${mode} bg-paper text-ink rounded-control border border-rule p-6 sm:p-8`}
    >
      <h2 className="mb-10 font-mono text-meta uppercase tracking-wider text-ink-muted">
        {mode} mode
      </h2>
      {children}
    </section>
  );
}

export default function Kit() {
  return (
    <main className="mx-auto w-full max-w-[96rem] px-4 py-10 sm:px-6">
      <Seo title="Kit" description="Design tokens and primitives (internal)." noindex />
      <div className="mb-8 space-y-2">
        <h1 className="text-h2 font-semibold tracking-tight text-ink">Kit</h1>
        <p className="max-w-measure text-body text-ink-muted">
          Tokens and primitives in both modes. Internal: not linked from the site and not indexed.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel mode="light">
          <Sheet scope="light" />
        </Panel>
        <Panel mode="dark">
          <Sheet scope="dark" />
        </Panel>
      </div>
    </main>
  );
}

// Opt out of the legacy shell (Header, Footer, padded <main>) in _app.
Kit.getLayout = (page) => page;
