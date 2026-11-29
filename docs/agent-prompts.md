# Master prompt: Phases 2–4, run in parallel

Drop this file in the repo as `docs/agent-prompts.md`. It splits the remaining redesign work
(`docs/redesign-plan.md`, Phases 2, 3 and 4) across three agents that can work at the same time,
with one short setup step before them and one integration step after.

## How to run it

```
Wave 0   one agent, ~2–3 h    contract + guardrails       merge to main before anything else
Wave 1   three agents, parallel
           A  Shell           Phase 2          ~1 day
           B  Core pages      Phase 3          ~1.5 days   Home, Projects, About, errors
           C  Blog            Phase 3          ~2 days     post, OG/cover, index
Wave 2   one agent, ~1 day    Phase 4: merge, clean up, prove it
```

Start from a `main` that already has Phase 1. For every agent, including Wave 0 and Wave 2, paste
**the Shared brief** followed by **that agent's section**. Nothing else. Each Wave 1 agent gets its
own git worktree and branch (Wave 0 creates them).

**What this buys you.** Sequentially the plan is about 4–5 days. This is about 3.5, so expect to
save about a day, and less if reviews queue up. The saving comes from Wave 0: it removes the
collisions (`_app.jsx`, `globals.css`, the page container, the baseline file) before they happen.
If you would rather review one PR at a time, run the agents one after another; the sections still
work in that order (A, then B, then C).

**Two agents instead of three.** Agent 1 does A, then B. Agent 2 does C. C's blog index waits for
B's Home PR either way, so nothing is lost.

## Owner decisions (answer once; agents use the default if you don't)

| # | Question | Default if unanswered |
|---|---|---|
| 1 | Where is it deployed? README and the analytics packages say Vercel; the GitHub Pages workflow looks stale. | Vercel. Use `getStaticProps` + `revalidate` and the `next/og` ImageResponse route. |
| 2 | About page: the three paragraphs, a photo, a résumé file | Layout built; text is `TODO(owner)` placeholder; no photo; no résumé button. |
| 3 | The two featured-project blurbs (what it is, why it exists, one thing learned) | `TODO(owner)` placeholder in `featured.js`. |
| 4 | Last.fm as a Now-line fallback (needs an API key and a server route) | Not built. Lanyard only, plus the offline joke state. |
| 5 | More "Cheers!" toast lines | Keep today's line; agent proposes up to three more in its handoff, not in code. |
| 6 | A lighter post format (notes/TIL) | Not built. |
| 7 | Preview a third display font (Bricolage, Familjen, Schibsted) on the H1 | No. Stay on Karla. |

---

# Shared brief (paste into every agent)

You are one of several agents finishing a redesign of a personal site. Work only in your own
git worktree and branch, inside the files you own. Read `docs/redesign-plan.md` in full first:
it is the source of truth for direction, type, motion, page layouts and the "deliberately not
doing" list. This brief adds the current state, the rules and the protocol.

## Where things stand

Phase 1 is complete and on `main`: Next.js 16 (pages router, Turbopack), React 19, Tailwind v4,
Headless UI, Framer Motion, Phosphor icons, pnpm. Read the Phase 1 notes under **Status** in the
plan.

- **Tokens** (`src/styles/globals.css`, switch per mode via `:root, .light` / `.dark`):
  `paper surface ink ink-muted rule rule-strong leader accent accent-ink`. Components write
  `bg-paper text-ink border-rule`, never a `dark:` pair.
- **Scales:** type `text-meta | text-body | text-lead | text-h2 | text-display`; radius
  `rounded-chip` (4px) and `rounded-control` (8px); widths `max-w-wide` (64rem) and
  `max-w-measure` (65ch); motion `duration-fast|base|slow` and `@lib/motion` (`duration`, `ease`,
  `reveal`). One entry reveal per page, no long delays.
- **Primitives** (`src/components/ui`, import from `@components/ui`): Button, Chip, Field, Select,
  Menu, PageHeader, Section, Ledger/LedgerRow, Meta, Icon, Skeleton/LedgerSkeleton, EmptyState,
  ErrorState, ErrorScreen, Toast. Icons: `<Icon as={PhosphorGlyph} size weight label />`, imported
  per icon. Last.fm is `ui/icons/LastFm`.
- **Config and SEO:** `src/config/site.js` is the single source for name, nav, socials, email and
  GPG. Every page renders `<Seo title="…" />` (title pattern "Page · Natural"; canonical comes from
  the route; `noindex` for `/kit`, 404 and error).
- **`/kit`** renders every primitive in both modes. Anything new and reusable goes on it.
- **Guardrails:** `pnpm check` runs `check-tokens` and `check-contrast`. `check-tokens` forbids
  `dark:`, raw palette colours, `coffee-*`, hex, `rounded-xl` and `text-[…]` in `src/` and `pages/`.
  Legacy files that still break the rules are listed with counts in `scripts/token-baseline.json`:
  a file may never get worse, and migrating one means you run `pnpm check:tokens --write` so its
  entry shrinks or disappears. `src/components/ui`, `Seo`, `src/config`, `src/lib` and `pages/kit.jsx`
  can never be baselined.
- **Shell opt-out:** a page can set `Page.getLayout = (page) => page` to skip the shell (`/kit`
  does).

## Non-negotiables

- Routes, slugs and nav labels do not change: `/`, `/projects`, `/aboutme`, `/blog`, `/blog/[id]`.
- Keep the copy voice. Do not sand down or "improve" the jokes. Don't add filler ("elevate",
  "seamless").
- Name: wordmark, titles and OG say **Natural**. The Home H1 ("Hey, I'm Dhananjay") and the
  footer copyright keep the real name.
- Never invent facts about the owner. Anything the owner must write (About text, blurbs) is a
  clearly visible `TODO(owner)` placeholder, and you list each one in your handoff.
- From the plan's "deliberately not doing": no gradients or glows, no glassmorphism, no emoji as
  UI icons, no cards-for-everything, no tinted paper, no pure black, no custom cursor, no Inter.
  The only permitted infinite animation is the Now line's equalizer, only while playing, off under
  reduced motion.
- Every control has an accessible name, a visible focus state and a target of at least 24px. Honour
  `prefers-reduced-motion`.
- No new dependency without a one-line justification in your handoff. Never commit secrets; the
  GitHub token is `GITHUB_API_TOKEN` in the environment.

## Gotchas already paid for

1. **Worktrees need their own install.** Turbopack refuses a symlinked `node_modules`. Run
   `pnpm install` in each worktree (pnpm's store makes it fast).
2. **Verify the production build,** not dev: `pnpm build && pnpm exec next start -p <your port>`.
   Ports: A 3101, B 3102, C 3103.
3. **Headless UI marks everything outside an open Listbox/Menu/Dialog `inert`.** axe then reports
   `page-has-heading-one` while one is open. That is the test, not the page. Run axe with the
   popup closed, and again open, and read the second run accordingly.
4. **The global `:focus-visible` ring lives in `@layer base`,** so a component's
   `focus:outline-none` wins. Put the ring on the control's wrapper (see `Field`), not on an inner
   element, or you get a double ring.
5. **A download link must be a plain `<a>`** (`Button` handles this when you pass `download`).
6. **Phosphor ships six weights per icon.** Import per icon and keep the count down; every icon
   costs about 1 KB gzip. Phase 1 raised first-load JS by 8–14 KB per route; Phase 4 has to win it
   back (budgets below).
7. **Fonts are self-hosted** in `src/fonts` (woff2, via `next/font/local`). Satori (`ImageResponse`)
   cannot read woff2.

## Definition of done (run before you hand off)

```
pnpm lint && pnpm check && pnpm check:ownership <your-role> && pnpm build
pnpm exec next start -p <port>
pnpm verify <your routes>      # screenshots 390/768/1280 × light/dark, axe, console log
```

- axe (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice) reports nothing on every page
  you touched, in both modes, popups closed and open.
- No console errors and no hydration warnings. (A blocked Lanyard or GitHub request in your
  sandbox is not a defect; show the page degrades gracefully when it fails.)
- Keyboard-only pass of every page you touched, and a reduced-motion pass.
- You ran `pnpm check:tokens --write` after migrating each legacy file, and the baseline only
  shrank.
- Record gzip first-load JS for each route you touched in your handoff.

## Ownership and merging

- Each file has one owner (table below). Do not edit a file you don't own, except an **additive**
  change to a shared file (a new prop, a new export, a new section).
- If you are blocked on something another role owns, stub it inside your own files, add a line
  under "Requests" in your handoff, and keep going. Do not edit their file.
- **Conflicts:** in `scripts/token-baseline.json`, never merge by hand: run
  `pnpm check:tokens --write` on the merged tree. In `pages/kit.jsx`, keep both sides. In
  `pnpm-lock.yaml`, run `pnpm install`.
- Commit on your branch, open a PR into `main`, and do not merge it. Do not force-push shared
  branches.
- Finish with `docs/agents/handoff-<role>.md`: what changed and why, decisions you took,
  `TODO(owner)` placeholders, per-route JS numbers, check results, screenshot paths, and
  **Requests** for other roles.

## Stop and ask the owner when

- You need content only the owner has, and a placeholder would hide the page's real shape.
- The plan contradicts the code or itself.
- A shared primitive's existing behaviour would have to change (not just grow).
- You would have to touch a file you don't own for more than an additive edit.

## Who owns what

| Role | Owns |
|---|---|
| **A Shell** | `pages/_app.jsx`, `pages/_document.jsx`, `src/components/shell/**` (Shell, Header, MobileNav, RouteBar, Footer, ThemeToggle, VerifyMe), `src/components/{Header,Footer,ThemeToggle,LanyardStatus}.js` (moved or deleted), `src/lib/ThemeContext.js`, `src/lib/presence.js`, `src/components/NowLine.js`, `src/config/site.js`, `src/styles/globals.css`, `src/components/ui/Toast.js` |
| **B Core pages** | `pages/index.jsx`, `pages/projects.jsx`, `pages/aboutme.jsx`, `pages/404.jsx`, `pages/_error.js`, `pages/api/repos.js`, `src/components/{Repositories,Pagination}.js`, `src/lib/swr.js`, `src/config/featured.js` |
| **C Blog** | `pages/blog/**`, `pages/api/og.*`, `src/components/{BlogCard,CodeBlock,FileDownload,ScrollIndicator}.js` (becomes `ReadingProgress`), `src/lib/mdx.js`, `src/content/**`, `src/styles/prose.css`, MDX `Note` and TOC components |
| **Shared, additive only** | `src/components/ui/*`, `src/components/Seo.js`, `src/components/ui/Page.js` (C may add the `post` width), `pages/kit.jsx`, `package.json`, `docs/redesign-plan.md` (write only under your own bullet), `scripts/check-tokens.mjs` (per-file pragma only, log it) |
| **Integrator** | `pnpm-lock.yaml`, `scripts/token-baseline.json` (regenerate), the final Status ticks |

Contracts that must not break while the three of you work:

- `useTheme()` from `@lib/ThemeContext` keeps returning `{ theme }` with `"light" | "dark"`
  (Giscus reads it). A owns it.
- `<NowLine />` takes no props and is self-contained. A owns it; B renders it on Home.
- `getAllPosts()` in `@lib/mdx` keeps its name and fields (`slug title date author image emoji
  preview tags content readingTime`); C may only add. B reads it for Home's "Latest post".
- `<Page width="wide|measure">` and `<Shell>` (Wave 0) own the page container and vertical
  rhythm. Pages never set their own outer padding or max width.
- Transition flag: until a page is migrated, `Shell` wraps it in the old container. When you
  migrate a page, render its content in `<Page>` and set `Component.usesPageContainer = true` in
  the same file so `Shell` stops wrapping it. Wave 2 deletes the flag and the old container.

---

# Wave 0: contract and guardrails (one agent, before Wave 1)

Goal: remove every collision the three agents would otherwise hit. Small PR, merged to `main`
before the others start. Do **not** redesign anything here.

1. `git tag pre-redesign` on current `main` (the rollback point).
2. **Page container.** Add `src/components/ui/Page.js` (`width="wide"` = `max-w-wide`, `"measure"` =
   `max-w-measure`; side padding `px-4 sm:px-6`; one vertical rhythm, e.g. `py-10 sm:py-16` with
   `space-y-14` between Sections). Add `src/components/shell/Shell.js`: skip link, the existing
   Header, `<main id="main" className="flex-1">`, the existing Footer. In `_app.jsx`, render
   `<Shell>` instead of the 7px-bordered, doubly-padded wrapper. Pages not yet migrated must look
   the same as today: `Shell` wraps them in the old container (`max-w-screen-lg p-5 w-full
   md:w-10/12 lg:w-8/12 mx-auto`) unless the page sets `Component.usesPageContainer = true` (see
   Contracts). Mark that old container clearly as temporary. Add `Page` and `Shell` to `/kit`. Existing pages
   keep working.
3. **Unmount `ScrollIndicator`** from `_app.jsx` (the blog post mounts it itself; C owns it).
4. **Stubs with final APIs:** `src/components/NowLine.js` (static placeholder text, no props) and a
   short comment block in `ThemeContext.js` documenting the `useTheme()` shape above.
5. **Split blog CSS out of `globals.css`:** move the legacy `.prose`, code-block, table, hr, heading
   and TOC rules into `src/styles/prose.css`, imported from `_app.jsx`, so C owns that file
   outright and A owns `globals.css`. Move rules; don't rewrite them.
6. **Ownership check.** Add `docs/agents/ownership.json` (the table above as globs) and
   `scripts/check-ownership.mjs <role>`, which diffs `git merge-base HEAD main..HEAD` and fails on
   any file the role doesn't own, except the "shared, additive" list. Add `pnpm check:ownership`.
7. **Verify scripts.** Add `scripts/verify/` and `pnpm verify <routes…>`: build is assumed running;
   Playwright captures 390/768/1280 × light/dark into `verify-out/` (git-ignored), runs axe with the
   tags above (closed state; plus any popup states a route lists), and prints console errors and
   warnings. Use `reducedMotion: "reduce"` for screenshots.
8. **Worktrees:** `git worktree add ../site-shell -b phase2-shell`, `../site-core -b phase3-core`,
   `../site-blog -b phase3-blog`. Run `pnpm install` in each.

Done when: `pnpm lint && pnpm check && pnpm build` pass, every existing route renders as before
inside `Shell`, and the three worktrees exist.

---

# Agent A: Shell (Phase 2)

Branch `phase2-shell`, port 3101. Plan sections: "Shell and header", Signature move 2, "The look".

Build, per the plan:

- **Header:** one 56px sticky row. "Natural" wordmark left; four text links (Home, Projects, About
  Me, Blog) from `site.nav`; theme toggle right. No collapse, no scale, no nav icons, never changes
  height. Socials leave the header: the footer and Home's Contact row both read `site.socials`. The active link is marked by a thin underline that slides between items
  (Framer Motion `layoutId`); that is the only decorative motion in the shell. The sticky header
  must not hide the focused element (`scroll-padding-top`).
- **Mobile:** same row plus a menu button opening a sheet of four large text links (Headless UI
  Dialog): focus trapped, Escape closes, focus returns to the button, scroll locked.
- **ThemeToggle:** a plain labelled control (Light, Dark) with a Phosphor icon, no emoji. Keep the
  existing "Cheers!" toast on switching to dark (use `ui/Toast`), respect reduced motion. Keep the
  theme logic correct: no flash, no hydration mismatch, `useTheme()` shape unchanged.
- **Route loading bar:** a 2px accent bar driven by router events replaces anything that blocks
  clicks; no `pointer-events` tricks. (The blog post's scroll bar is C's.)
- **Footer:** sign-off line; links from `site.socials` including LeetCode and source; email; and a
  "Verify me" row with the GPG fingerprint, a copy button, and the key download and keyserver links
  from `site.gpg` (moved out of Home; B deletes the Home block, you build the new one). Replace
  "Design rights reserved" with a plain licence and source note: the repo is ISC licensed. Show
  Discord presence as a small dot plus a word (never colour alone).
- **Now line:** `src/lib/presence.js` (a hook over `use-lanyard`) and a real `NowLine`: current
  Spotify track with a tiny equalizer glyph, or the offline joke state ("offline, probably
  asleep"). The equalizer animates only while playing and not at all under reduced motion. It
  must degrade gracefully when Lanyard is down or slow: no layout shift, no thrown error. Delete
  the floating `LanyardStatus` bubble. Do not build a Last.fm fallback (decision 4).
- Delete the manual `router.prefetch` effect in `_app.jsx` if `Link` prefetching covers it, and
  any other dead shell code from the plan's audit.

Done when: the header never changes height, every control is keyboard and screen-reader usable,
the Now line degrades gracefully with Lanyard blocked (test it by aborting the request in
Playwright), `_app.jsx`, `Header`, `Footer`, `ThemeToggle` and the Lanyard files are off the token
baseline, and the shell sections are on `/kit`.

---

# Agent B: Core pages (Phase 3, part 1)

Branch `phase3-core`, port 3102. Plan sections: Home, Projects, About, "404 and error".

**Order matters.** Home sets the pattern the blog index copies, so finish Home first and open a PR
for it alone within the first half day. Then Projects, About, errors.

Every page: `<Seo>`, `<Page>` (and `Component.usesPageContainer = true`), `PageHeader`, then
`Section`s with `Ledger`/`LedgerRow`. No page picks its own padding.

- **Home:** left-aligned and asymmetric. Large H1 in the display face ("Hey, I'm Dhananjay", no
  👋); mono eyebrow "Student · Programmer · Coffee addict" with no gradient text; intro at 65ch;
  small portrait. Then `<NowLine />` (A's stub until A merges). Then three ledger blocks: Featured
  projects (the two already featured), Latest post (`getAllPosts()[0]`, with "All posts →" as the
  ledger action), and "Me, while alone and bored." as typography, not a boxed quote. A Contact row
  from `site.socials` and the email. Remove the GPG block (the footer owns it now); keep
  `public/public-key.asc`. Content appears with one reveal, no staggered delays.
- **Projects:** `getStaticProps` with `revalidate: 3600`, mapping each repo to only the fields used
  (name, description, language, stars, forks, pushed date, url, homepage, topics, contributor
  flag). No spinner and no 60s polling. If GitHub fails during a build or revalidate, serve what you
  have and show the honest error state; never break the build. Featured: two larger rows from
  `src/config/featured.js` (blurb, stack, status: `TODO(owner)` blurbs). Index: ledger rows, default
  sort "Recently updated", language chips; search appears only above ~12 repos; "Show more"
  replaces numbered pagination. Use `Select`/`Field`/`Chip`. States: `LedgerSkeleton`, an inline
  `ErrorState` with retry, and an honest `EmptyState`. Retire `Pagination` and `swr.js` if nothing
  else uses them.
- **About:** content first. Short intro in the display face, a photo or deliberately none (no
  placeholder icon, tape or pulse), then Experience and Education as ledger rows using only text
  already in the repo. Résumé: no button unless a working file exists. Remove the 1.02 hover scale
  and the scroll parallax. Everything the owner must write is `TODO(owner)`.
- **Errors:** `pages/404.jsx` and `pages/_error.js` both render one `ui/ErrorScreen` inside the
  shell. Keep the copy line, set the status code large, fix the nested-link markup, offer real exits
  to Home, Projects and Blog. No glow, no illustrations, no infinite loops.

Done when: every one of these pages uses `PageHeader`/`Section`/`Ledger`, none sets its own
padding, all are off the token baseline, and one-repo, many-repo, loading, error and empty states
of Projects each look intentional (screenshot them).

---

# Agent C: Blog (Phase 3, part 2)

Branch `phase3-blog`, port 3103. Plan sections: Blog index, Blog post, "Retire" (blog items).
Order: post, then cover/OG, then index.

- **Post layout:** at `xl` and up, a left margin for sidenotes, a 65ch centre column at 17–18px /
  1.7, and a sticky right-hand TOC. This is wider than `max-w-wide`, so add a `post` width to
  `ui/Page` (additive). Below `xl`, sidenotes inline and collapsible, TOC in a `<details>` at the
  top. Add an MDX `<Note>` component for asides; GFM footnotes keep working (the quicksort post
  uses one).
- **Code:** replace the Tokyo Night import with a highlight.js theme built from tokens (ink,
  muted, accent and two quiet greys) in `src/styles/prose.css`, correct in both modes. Keep the
  copy button; show the language label in mono. Drop the per-language file glyphs (the label
  already names it; it also saves about 10 KB gzip on the post).
- **Details:** replace the ☕ divider with a short plain rule; use real tokens (no `--bg-primary`).
  Turn `ScrollIndicator` into `ReadingProgress`, a 2px bar mounted **only** on the post. Load Giscus
  lazily below the fold, following the site theme through `useTheme().theme`.
- **Covers and OG:** delete the rainbow gradient covers. Generate one flat cover from frontmatter
  (title, first tag, date) in token colours, used as the post header and as the OG image through an
  `ImageResponse` route (`pages/api/og`). Satori can't read woff2 and can't see CSS variables, so
  source a TTF/WOFF for Karla and resolve colours from the tokens without pasting hex into guarded
  paths (if you need a per-file pragma in `check-tokens`, add the smallest one and log it). Pass
  the image to `<Seo image=… type="article" />`. The emoji in frontmatter becomes a small glyph in
  the row.
- **Index (after B's Home PR lands, or build to the same pattern and say so):** designed for one
  post first. The latest post gets a feature layout (title, preview, tags, date, reading time).
  From two posts an Archive ledger appears. The search/tag/sort toolbar stays hidden until about
  six posts and is built from `Field` and `Select`. Retire `BlogCard`.
- Keep `getAllPosts()` and the other `@lib/mdx` exports working (additive only). Render both blog
  pages in `<Page>` and set `usesPageContainer = true` on each.

Done when: the post is readable and correct at 390/768/1280 in both modes with no horizontal
overflow (it overflows today), the one-post and thirty-post index states both look intentional
(make a throwaway thirty-post fixture, don't commit it), the OG image renders, and every file you
own is off the token baseline.

---

# Wave 2: integrator and Phase 4 (one agent, after A, B and C)

Branch `phase4-polish`. Merge A, then B, then C (or by readiness), re-running the Definition of
done after each.

1. **Merge hygiene:** regenerate `scripts/token-baseline.json` and `pnpm-lock.yaml`; resolve
   `pages/kit.jsx` by keeping both sides. Apply the requests in the three handoffs or ask the owner.
2. **Delete the legacy:** the `@variant dark` line, `--font-heading`/`--font-subheading`, every
   `--color-coffee-*` token, dead CSS from the plan's audit (`.glitch`, `.squircle`,
   `.spin-avatar-*`, `.gradient-heading`, `.text-circle`, `.overflow-small`), unused dependencies
   (check `react-tooltip`, `swr`, anything A/B/C orphaned). The baseline must end up empty: delete
   the file and make `check-tokens` strict.
3. **Accessibility sweep:** keyboard-only run of every page, visible focus everywhere, AA contrast
   everywhere (including states: hover, disabled, error), reduced motion honoured, an accessible
   name on every control, axe clean on every route in both modes at three widths.
4. **Performance:** every route's gzip first-load JS at or below the pre-Phase-1 numbers recorded in
   the plan (shared 158.5 KB; `/` 222.7; `/404` 215.6; `/aboutme` 214.8; `/blog` 221.2;
   `/blog/[id]` 270.3; `/projects` 179.1). Phase 1 added 8–14 KB per route, so find that
   saving (icon count, unused Framer Motion, dead dependencies). Lighthouse on mobile:
   LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
5. **Proof:** final screenshots at 390/768/1280 × light/dark of every route. Run the plan's blink
   test (cover the name: could this page belong to any other developer?) and the slop review;
   act on findings, and remove whatever failed.
6. **Integrity:** routes and nav labels unchanged against the `pre-redesign` tag (crawl both and
   diff titles and links); the owner's copy voice preserved (diff the visible strings and list every
   change for the owner); no hydration warnings; `grep -r "TODO(owner)"` lists exactly what the
   owner still has to write.
7. Tick Phases 2–4 in the plan's Status with notes, tag the release, and write
   `docs/agents/handoff-integrator.md`.

Done when: all of the plan's "How we will know it worked" checks pass or have a written reason,
and the only things left for the owner are the `TODO(owner)` items.