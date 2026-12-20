# Website Redesign Plan: Personality Without the Clichés

For itsmrnatural/website · Next.js Pages Router, Tailwind v4 · Nov 28, 2026

> Saved as the working source of truth. Update the **Status** section as phases land.
> Do not sand down the copy voice. Preserve routes, slugs and nav labels.

## Decision log

- **Name:** wordmark, page titles and OG use **Natural**; the Home H1 (`Hey, I'm Dhananjay`)
  and the footer copyright keep the **real name** ("real name in important places").
  `itsmrnatural` stays as the mono handle.
- **Look:** minimal and near-monochrome. Coffee palette and roast dial are dropped; coffee
  survives only as a wink in microcopy (Cheers! toast, 404 line).
- **GPG key:** moves from Home to a footer "Verify me" row.
- **Now line:** live Spotify track in the hero (via Lanyard).
- **About:** the owner writes the paragraphs; the layout is built around them.

## The short version

The site has a voice (self-deprecating, nerdy, coffee-obsessed) but no system that lets it
show. Personality lives in scattered emoji, rainbow-pastel blog covers and a bobbing coffee
cup, while the structure is near-identical bordered cards, five corner radii and ~360
hand-written `dark:` overrides. That reads as "coffee-themed template", not "Natural".

Five moves:

1. Fix what is actually broken (click-blocking overlay, dark-mode flash, invalid links, no
   favicon). ~half a day.
2. Replace 386 `coffee-*`, 137 `neutral-*` and ~360 `dark:` uses with a handful of semantic
   tokens, one type system, one radius rule and a dozen shared components.
3. Add two signature moves only, on a minimal near-monochrome look: ledger lists with dot
   leaders, and a live "Now" line.
4. Recompose Home, Projects, Blog, About around those moves; keep every route, nav label and
   the copy voice.
5. Prove it with a blink test, a design-review pass on screenshots, and an accessibility sweep.

**Design read:** developer portfolio and blog for recruiters, peers and fellow students, in a
minimal, editorial-technical language, built on native Tailwind v4 tokens, Headless UI and
restrained motion. Redesign mode: preserve brand and information architecture, overhaul the
visual language.

**Dials:** current ≈ variance 3 / motion 5 / density 3. Target: **variance 6 / motion 3 /
density 4**. More asymmetry, less motion (and purposeful), denser lists.

## Audit

### Keep and amplify

- The copy voice: "Me, while alone and bored.", "Looks like this page took a break and never
  came back.", "I'll fix this section one day, hopefully." Do not sand these down.
- The Cheers! toast when switching theme.
- Nerd details: Ctrl+/ search hint, copy-the-GPG-fingerprint, copy buttons on code blocks.
- Live Discord and Spotify presence through Lanyard.
- Footnotes and chatty asides in the quicksort post. The writing wants margin notes.
- Coffee as a wink, not a theme.

### Retire: generic tells

- Cream/brown palette (#faf8f5 page, #f5f0e8 cards) — the most common "warm craft" look.
  Dark mode is pure #000 with white/5 overlays; tooltips #040404.
- Every section a bordered rounded card, many with `backdrop-blur-sm` doing nothing. Home has
  hero card, quote card, GPG card. About has three cards scaling 1.02 on hover though not
  clickable.
- Blog covers: five Tailwind pastel gradients with a giant blurred emoji; none of the colors
  exist in the palette.
- Emoji as UI: ☕/🌙 theme icons, 👋 in H1, ☕ prose divider.
- Custom blend-mode cursor that does not hide the native cursor (visitors see two).
- Gradient-text eyebrow, glow drop-shadows on 404, ~a dozen infinite loops (About placeholder
  photo and tape, 404 and error pages, dead CSS).
- Five corner radii, arbitrary text sizes (`text-[10px]`, `text-[0.7rem]`, `text-[0.775rem]`),
  7px border above/below `<main>`.
- Tokyo Night code theme (#1e1e2e blue/violet) on a warm site.

### Retire: defects

- Loading overlay: full-screen black 75% + "Loading…" + spinner on first load and every route
  change, with `pointer-events: none` on `<html>` while it shows. Navigation ignores clicks.
- Theme read from localStorage in a state initializer, `dark` class applied in an effect →
  light flash for dark visitors; toggle likely hydrates with mismatched icon. No inline script
  in `_document`.
- Four font families requested (Inter, Lora, Karla, JetBrains Mono), but `* { font-family:
  Karla }` overrides them all. Inter and Lora never render; `font-heading` and
  `font-subheading` are both Karla; code needs `!important` to escape.
- 404 and `_error` put `<a>` inside `<Link>` (invalid nested markup, React/Next warnings).
- `public/` has no favicon and no OG image; OG image points at an imgur GIF.
- Name drift: "Dhananjay • Home" (twice), "Mr. Natural • …", header "Natural", footer
  "Dhananjay Rajput". Header has four social links; footer a different three.
- Dead weight: `react-tooltip` installed but unused, `preloadPages` defined and never called,
  `.glitch`, `.squircle`, `.spin-avatar-*`, `.gradient-heading`, `.text-circle`,
  `.overflow-small` unused, cursor CSS pasted twice, `prose-coffee`/`dark:prose-dark` are not
  real classes, `--bg-primary` used but never defined (☕ divider has no background).
- Font Awesome Pro CSS loads render-blocking from a CDN for ~63 icon uses.
- Contrast (WCAG AA needs 4.5:1): blog search placeholder 2.5:1; red error text on light page
  2.6:1. Many at 10–12px, which makes borderline contrast worse.

### UX problems

- **Header:** two rows that animate scale, hide labels and collapse to icon-only on scroll. On
  phone the expanded state eats a large share of the screen; collapsed mobile nav is four
  icon-only links with no accessible names.
- **Home is a dead end:** hero, quote, GPG key, lone "Read more on my blog" button. Recent-work
  section is commented out; projects are not mentioned. Content fades in with delays up to 1s.
- **About** says there is not much to write, shows a pulsing placeholder user icon, and has a
  disabled résumé button. The page a recruiter clicks first is the emptiest.
- **Blog** has one post but ships search, tag filter and sort — designed for thirty posts. A
  scroll-driven parallax fade (React state every scroll, opacity down to 0.2) is duplicated on
  About and Blog.
- **Projects** re-fetches every 60s, ships raw GitHub objects (every field of up to 100 repos),
  shows a circular spinner then a grid of equal cards. Default sort is stars, burying recent work.
- **Dropdowns** on Blog and Projects are hand-built twice: click-outside only, no Escape, no
  arrow keys, no `aria-expanded`. Headless UI is already a dependency.
- **Lanyard bubble** floats bottom-right over content, only on Home, hidden until loaded, status
  by dot color alone, avatar alt "Discord".
- Padding inconsistent (blog `py-20`, about `py-8` inside an already padded container, projects
  `py-6`); 404/error use `min-h-screen` inside `<main>`.

## Direction

**Principle:** personality in the margins, clarity in the controls. Nav, buttons, forms and
headings stay plain and predictable. Playfulness lives in microcopy, empty/error states, the
toast and the footer.

### The look: minimal and near-monochrome

- Theme toggle becomes a plain labelled control (Light, Dark) with a simple SVG icon (Phosphor
  or Tabler), no emoji. Keep Cheers! when switching to dark, rotate a few lines of copy,
  respect reduced motion.
- True neutrals in both modes (off-white, off-black, greys) and one restrained accent used
  only for focus rings, the active nav mark and the Now line's live dot. No tinted paper, no
  gradients, no shadows beyond a hairline border.
- Space and type do the work: generous spacing, one display weight set large, mono metadata.
  If a page feels flat, add a rule or ledger row before adding color.

### Signature move 1: ledger lists

Projects, blog archive, About experience/education become ledger rows with dot leaders:
name, dotted rule, mono metadata. Example: `c-problems ········· C · 3d ago`.
No card chrome. Scans fast, works for 1 or 30 items, typographic personality rather than
decoration. Headings stay plain: Featured, All Projects, Archive.

### Signature move 2: the Now line

Under the hero, one live line: current Spotify track (Lanyard) with a tiny equalizer glyph,
falling back to last played from Last.fm or a joke offline state ("offline, probably asleep").
The equalizer is the only permitted infinite animation, only while playing, off under reduced
motion. Replaces the floating avatar bubble. Discord status lives on as a small dot and word in
the footer.

One detail ties it together: the active nav item is marked by a thin underline that draws in
with CSS when the route changes. The only decorative motion in the shell.

### Deliberately not doing

No gradient/mesh hero, no glassmorphism, no emoji as icons, no illustrations, no tinted/brown
paper, no three equal feature cards, no centered hero, no custom cursor, no glows, no pure
black, no Inter, no rainbow covers, no infinite loops beyond the equalizer, no filler copy
("elevate", "seamless").

## The system

### 1. Tokens

Semantic color variables once in `globals.css`, exposed with `@theme inline`: `paper`, `ink`,
`ink-muted`, `rule`, `accent`, `accent-ink`, plus `surface` for the rare raised element (menus,
code blocks). Values switch under `:root` and `.dark`; components write `bg-paper text-ink
border-rule` and never a `dark:` pair. Deletes ~360 overrides and the off-palette drift.

Starter values (contrast computed; tune by eye; accent hue is a placeholder — ink alone works):

- Light: paper `#F4F4F5`, ink `#18181B` (16.1:1), ink-muted `#52525B` (7.0:1), accent
  `#2447D6` (6.5:1 on paper; white on accent 7.1:1).
- Dark: paper `#111113`, ink `#E8E8EA` (15.4:1), ink-muted `#A1A1AA` (7.4:1), accent
  `#8EA2FF` (7.9:1; dark text on accent 7.9:1).
- `rule`: ink at ~14% opacity in both modes.
- Set `color-scheme` per mode; shadows are a hairline border or nothing.

### 2. Type

- Display: Karla at 600–700, tight tracking, set large. Two families total (Karla + Lilex).
  Preview Bricolage Grotesque / Familjen Grotesk / Schibsted Grotesk on the H1 before adding a
  third family.
- Body: Karla 17px, 1.65 line height, max 65ch.
- Mono: Lilex 13px for metadata (dates, reading time, language, fingerprint, labels).
- Drop Inter and Lora, delete global `* { font-family }`, set families on body via `@theme`.
  Load with `next/font` (self-hosted, no layout shift), not a Google CSS link.
- Five size steps (meta, body, lead, h2, fluid h1), no more arbitrary `text-[…]`. Emphasize
  with italic/bold of the same family, never a stray serif.

### 3. Shape, space, motion

- Radius: 4px chips/kbd/inline code; 8px controls and few panels; full only avatar/status dots.
  Delete `rounded-xl`.
- Space: 4/8 scale. Three widths (wide 64rem for lists, reading measure 65ch, post shell 83rem
  with a 48rem column and its margins) and one vertical rhythm; pages stop choosing their own
  padding.
- Motion tokens: 120/200/320ms, one easing curve. One entry reveal per page (opacity + 8px,
  240ms, no 1s delays). Global `prefers-reduced-motion`. Delete both scroll-parallax handlers.
- Pressed buttons move 1px.

### 4. Components (`src/components/ui`, one file each)

Button (primary/secondary/ghost/icon-only with required label), Chip, Field (search with
Ctrl+/ hint), Select and Menu on Headless UI Listbox/Menu, PageHeader, Section (title + rule),
Ledger and LedgerRow, Meta (mono line), Icon wrapper, Skeleton, EmptyState, ErrorState, Toast,
ErrorScreen (merges 404 and `_error`).

### 5. One source of truth

`src/config/site.js`: display name, handle, title pattern, nav items, social links, email.
Header, footer, meta tags and OG read from it. Settles the name as **Natural** (handle
`itsmrnatural`); the H1 and copyright keep **Dhananjay** per the decision above. A small
`<Seo>` component builds titles ("Page · Natural"), descriptions and OG tags.

### 6. Icons

One SVG icon set imported per icon (Phosphor or Tabler for UI; Phosphor GitHub, LinkedIn,
Discord logos; Last.fm from Simple Icons or local SVG). Drops the Font Awesome Pro CDN.

### 7. Guardrails

- Pre-commit or CI grep failing on raw `neutral-`, `gray-`, `#hex`, `rounded-xl`, `text-[` in
  `src` and `pages`.
- Delete dead code listed in the audit.
- A small `noindex` `/kit` page rendering every component in both modes for screenshots/review.

## Page by page

Routes, slugs and nav labels stay exactly: `/`, `/projects`, `/aboutme`, `/blog`, `/blog/[id]`.

### Shell and header

- One 56px sticky row: Natural wordmark left, four text nav links (Home, Projects, About Me,
  Blog) with sliding underline marker, theme toggle right. No collapse, no scale, no nav icons.
- Mobile: same row + menu button opening a sheet of four large text links (Headless UI Dialog
  or Disclosure).
- Socials leave the header for a Contact row on Home: one list, one place.
- Route loading: 2px accent bar driven by router events replaces the overlay; no pointer-events
  hack. Scroll progress bar only on blog posts.
- Footer: sign-off line, then one quiet row with the copyright, licence and source. Contact
  links live once, on Home; the GPG "Verify me" row lives on About.
- Remove the 7px frame and doubled containers.

### Home

Left-aligned, asymmetric. Large H1 in display face (keep "Hey, I'm Dhananjay", drop 👋), mono
eyebrow "Student · Programmer · Coffee addict" without gradient text, intro at 65ch, small
portrait. Then the Now line. Then three ledger blocks: Featured projects (the two already
featured), Latest post, and "Me, while alone and bored." as typography, not a boxed quote.
GPG key moves to the footer. "Read more on my blog" becomes the ledger's "All posts →".

### Projects

- Data: `getStaticProps` with hourly revalidate, mapping each repo to used fields (name,
  description, language, stars, forks, pushed date, url, homepage, topics, contributor flag).
  Removes spinner, 60s polling and most payload. If client fetching stays, add `s-maxage` and
  trim fields.
- Featured: two larger rows with hand-written blurb (what it is, why it exists, one thing
  learned), stack and status in a small `featured.js` rather than repo descriptions.
- Index: ledger rows, default sort "Recently updated", language chips. Search only above ~12
  repos; "Show more" replaces numbered pagination until there are enough repos.
- States: skeleton rows, inline error with retry at readable contrast, honest empty state.

### Blog index

Design for one post first. Latest post gets a feature layout (title, preview, tags, date,
reading time). From two posts, an Archive ledger appears. Search/tag/sort toolbar is
progressive: hidden until ~6 posts, built from shared Field and Select. Covers: delete rainbow
gradients; generate one flat cover from frontmatter (title, tag, date) in token colors, reused
as post header and OG image via an ImageResponse API route. Emoji frontmatter becomes a small
glyph in the row.

### Blog post

- xl+: left margin for sidenotes, 48rem (768px) center column at 17–18px / 1.7, right sticky TOC. Below
  xl, sidenotes inline and collapsible, TOC in a `<details>` at top. Add an MDX `<Note>`
  component for asides; GFM footnotes keep working.
- Code: custom highlight.js theme from tokens (ink, muted, accent + two quiet greys). Keep copy
  button; show language label in mono.
- Divider: replace ☕ with a plain short rule; define the missing `--bg-primary`.
- 2px progress bar here only. Giscus lazy below the fold, follows site theme.

### About

Content first. Short intro in display face, a real photo or deliberately none (no placeholder
icon, no tape, no pulse), a résumé link that works or no button, then Experience and Education
as ledger rows. Remove 1.02 hover scale on non-interactive blocks and scroll parallax.

### 404 and error

One ErrorScreen inside the shell. Keep the copy line, set the status code large, drop glowing
emoji/illustration, fix the Link, offer real exits to Home, Projects and Blog.

## Content: the lever CSS cannot pull

- About: three short paragraphs with specifics (what you build, what you are learning at NIT
  Delhi, what you read and listen to). Humor stays.
- Two featured-project blurbs (my-website and c-problems).
- A lighter post format (notes/TIL) so Blog can have several entries sooner.
- A real avatar, or a deliberately illustrated one, self-hosted. The imgur GIF is a third-party
  dependency and heavy for 150px.

## Roadmap

~a week of focused work, or two to three weekends.

### Phase 0: hygiene and safety (3–4 h)

- Capture baseline: screenshots both modes at 390/768/1280, Lighthouse, bundle-analyzer snapshot.
- Remove loading overlay and pointer-events hack. Add no-flash theme script to `_document`.
  Fix both `<Link><a>` cases. Add favicon and real OG image. Unify title pattern and name.
  Remove Inter, Lora and the global font rule. Remove custom cursor. Delete dead CSS and unused
  dependencies. Define `--bg-primary`. Give mobile icon links accessible names. Fix placeholder
  and error contrast.
- Done when: navigation never blocks clicks, no theme flash, no console/hydration warnings,
  `/favicon.ico` stops 404ing.

### Phase 1: tokens and primitives (1–1.5 days)

- Semantic tokens both modes, fonts via `next/font`, radius/motion/type tokens, `site.js`,
  `<Seo>`, icon swap, extracted components (Button, Chip, Field, Select/Menu, PageHeader,
  Section, LedgerRow, Meta, states). Add `/kit` and the CI grep.
- Done when: no `dark:` pairs and no `neutral-`, `gray-` or hex in components; `/kit` clean in
  both modes.

### Phase 2: shell and signature moves (1 day)

- New header + mobile sheet, sliding nav underline, theme toggle + toast, route loading bar,
  footer with Verify me, Now line (replacing LanyardStatus bubble).
- Done when: header never changes height, every control keyboard/AT accessible, Now line
  degrades gracefully when Lanyard is down.

### Phase 3: pages (2–3 days)

- Order: Home (sets the pattern), Projects (static generation + ledger), About, Blog index,
  Blog post (sidenotes, code theme, cover/OG), then ErrorScreen.
- Done when: every page uses PageHeader/Section/Ledger, no page picks its own padding, both
  one-post and thirty-post blog states look intentional.

### Phase 4: polish and proof (1 day)

- Accessibility sweep, performance pass, final screenshots, design review, remove anything that
  failed review. Tag a release first so you can roll back.

## How we will know it worked

- **Blink test:** cover the name. Could this page belong to any other developer? If yes, not done.
- **Design review:** check the final screenshots (both modes, three widths). Aim for
  0–29, but act on findings rather than the number.
- **Accessibility:** keyboard-only run of every page, visible focus, AA contrast everywhere,
  reduced motion honored, accessible name on every control.
- **Performance:** mobile Core Web Vitals good (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1); less JS per
  route than the Phase 0 baseline.
- **Integrity:** routes/nav labels unchanged, copy voice preserved, no hydration warnings.

## Status

- [x] Phase 0 — baseline captured; hygiene fixes
  - The hygiene items are in the code (favicon, no-flash theme script, no loading overlay, no
    `<Link><a>`, Inter/Lora gone). Baseline screenshots at 390/768/1280 in both modes are in
    `.redesign/baseline/` (untracked). Lighthouse and a bundle-analyzer snapshot were not run;
    the Phase 1 numbers below are the stand-in until they are.
- [x] Phase 1 — tokens, fonts, site config, primitives, /kit, guardrail
  - **Tokens:** semantic, both modes (`paper surface ink ink-muted rule rule-strong leader accent
    accent-ink`), plus type, radius, width and motion tokens. `rule-strong` is new: `rule` is a
    hairline at about 1.3:1, which fails the 3:1 non-text minimum for control borders.
  - **Fonts:** self-hosted through `next/font/local` (`src/fonts`, OFL texts alongside), with the
    variable classes on `<html>` so portaled UI inherits them. This also fixes an old bug:
    `--font-karla` was never defined, so Karla was never applied.
  - **Icons:** Phosphor through the `Icon` wrapper; Last.fm is a local SVG. The Font Awesome Pro
    CDN link is gone and nothing references `fa-`.
  - **Config and SEO:** `site.js` feeds `<Seo>`, Header, Footer, the GPG block and Lanyard.
    Every page uses `<Seo>`; titles are unchanged. Canonicals come from the route.
    `/404`, `_error` and `/kit` are noindex.
  - **Primitives:** reviewed and fixed rather than rewritten (accessible names on Select and
    Field, control borders moved to `rule-strong`, no infinite skeleton pulse, token durations
    and widths, focus handling, Menu width). The global `:focus-visible` rule moved into
    `@layer base`, because an unlayered rule beat every `focus:outline-none` and drew a second
    ring inside Field.
  - **/kit:** both modes side by side, every primitive and state. axe (wcag2a/aa, 2.1, 2.2 AA,
    best-practice) reports zero violations in both page themes, with toasts shown. With a Select
    or Menu open it reports only `page-has-heading-one`, because Headless UI marks the rest of
    the page `inert`; that is the test, not the page.
  - **Guardrail:** `pnpm check` runs `scripts/check-tokens.mjs` and `scripts/check-contrast.mjs`,
    and the deploy workflow runs both before building. The token check is a ratchet:
    `scripts/token-baseline.json` records any legacy hits that remain. It is now empty, so a file
    not in the baseline must be clean, and the design system (`ui/`, `Seo`, `config/`, `lib/`,
    `/kit`) can never be baselined. After migrating a file run `pnpm check:tokens --write`. The
    contrast script reads the token values from `globals.css`.
  - **Done when, read honestly:** every component, page and stylesheet is on the semantic tokens,
    `pnpm check` proves it, and `pnpm lint`, `pnpm build` and `pnpm verify` pass. The coffee
    palette, the `dark:` variant, the legacy font aliases and the typography plugin are gone.
  - **Bundle (gzip first-load JS, before → after):** shared 158.5 → 166.0 KB; `/` 222.7 → 234.5;
    `/projects` 179.1 → 193.5; `/blog` 221.2 → 233.8; `/blog/[id]` 270.3 → 293.5. That is
    +8 to +14 KB per route, +23 KB on the post. Phosphor ships all six weights per icon, and
    the post page carries about 20 code-block language glyphs. The CDN stylesheet and webfonts
    are no longer requested, which this table does not count. Consider dropping the per-language
    glyphs in Phase 3, since the language label already names the language.
  - **Noticed then, fixed in Phase 3:** blog posts overflowed horizontally on narrow screens;
    `--font-heading` / `--font-subheading` were legacy aliases. Still open: the Pages workflow
    uploads `./out` but the app has no static export; the CI step guards deploys from `main`
    only, since no pull-request workflow exists.
- [x] Phase 2 — header, footer, Now line, route bar
  - Merged from the `phase2-shell` branch in `da2641a`; build, lint and verify pass.
- [x] Phase 3 — Home, Projects, About, Blog index, Blog post, errors
  - Core pages merged from `phase3-core` in `cb5f7c9`; blog merged from `phase3-blog` in
    `faa3c31`. The token baseline is empty: every file is on the semantic tokens.
- [x] Phase 4 — a11y, perf, screenshots, design review
  - **Rollback point:** `phase3-done` was tagged before the pass.
  - **Cleanup:** deleted the unused `LanyardStatus` stub, the unreferenced 512px icon, the
    `use-lanyard` dependency, the framer-motion dependency, the dead `Shell` fallback and the
    legacy imgur/Discord image hosts. The avatar is now a self-hosted 6KB WebP still. `files.zip`
    and `website.zip` moved to `~/Developer/website-archives/` outside the repo.
  - **Bundle:** the build now runs `next build --webpack` because Turbopack emitted a second copy
    of the shared Headless UI/icon and React DOM chunks for the app and page entries. First-load
    JS (gzip, from `build-manifest.json`; local build without the Vercel analytics scripts):
    Home 165.2 KB (Phase 0 222.7), `/projects` 155.6 (179.1), `/aboutme` 155.9, `/blog` 154.1
    (221.2), post 163.3 (270.3); shared 153.3 (158.5).
  - **Performance:** Lighthouse 12, mobile, simulated throttling: Home 99 / LCP 2.3s, `/projects`
    98 / 2.3s, `/aboutme` 99 / 2.3s, `/blog` 98 / 2.5s, post 98 / 2.5s; CLS 0 and TBT 10–90ms
    everywhere, accessibility 100. With DevTools throttling Home is 99 / 1.8s / 20ms.
  - **Accessibility:** axe reports zero violations on every route, both themes, 390/768/1280,
    including `/kit`. The keyboard run checks the skip link, 24 tab stops per page, the mobile
    menu opening and closing on Escape, accessible names and reduced motion. The pass also fixed
    the footnote target size, long-title wrapping and the Now line sr-only overflow.
  - **Screenshots:** `verify-out/{light,dark}/{390,768,1280}` for every route.
  - **Design review:** passed. The only visibly unfinished thing is the owner copy below; the
    layout, type and density are specific to this site. No structural change survived review.
  - **Integrity:** routes and labels unchanged; `pnpm lint`, `pnpm check`, `pnpm build` and
    `pnpm verify` are clean. No 200 page logs a console error or page error; the six
    `/nonexistent` runs log the intentional 404 response itself. Vercel analytics loads only
    when the deployment flag is present, so local builds no longer request the two missing
    `/_vercel/*` scripts.
  - **Owner inputs still outstanding:** the two `src/config/featured.js` blurbs (shown on Home
    and `/projects`) and the three `pages/aboutme.jsx` paragraphs. `grep -rn "TODO(owner)" src`
    lists exactly those files.

### Working notes

- `/kit`, the design-system review page, was removed before launch so it is not public.
- Baseline screenshots live in `.redesign/baseline/` (untracked).
- The work is merged on `main`; `pre-redesign` is the original rollback point and `phase3-done`
  marks the start of the Phase 4 pass.
- The original `files.zip` and `website.zip` live in `~/Developer/website-archives/`. A newer
  14MB `website.zip` appeared in the repo root on Dec 2 and is left untracked.
