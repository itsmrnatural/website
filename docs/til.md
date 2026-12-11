# TIL (`/til`)

One static page of short dated notes, newest first, every entry shown in full. There are no
per-entry pages and no search box: the browser's Ctrl-F is the search, and an entry's date links
to `/til#slug`. Entries are MDX files compiled by the same pipeline as blog posts, so code blocks
behave exactly as they do there.

## Add an entry

1. Create `src/content/til/<slug>.mdx`. The file name is the slug: kebab-case (`a-z`, `0-9`,
   single hyphens), no date prefix, `.mdx` only. It becomes the entry's HTML id and the
   `/til#slug` link, so renaming a file breaks links people already have.
2. Start it with this frontmatter and write the entry underneath:

```mdx
---
title: "A short, specific title"
date: 2026-12-05
tags: ["optional", "tags"]
---

What I learned, in a few lines.
```

3. Run `pnpm build` (or `pnpm dev`) and open `/til`. A redeploy publishes it; the page has no
   `revalidate`.

### Frontmatter

| Key | Required | Notes |
|---|---|---|
| `title` | yes | Non-empty string. |
| `date` | yes | `YYYY-MM-DD`, quoted or not. The day is all that is kept; entries are sorted by it, and two on the same day by slug. |
| `tags` | no | A list of non-empty strings, none repeated. |

Nothing else is allowed. A typo such as `tag:` fails the build instead of quietly vanishing, and
so does a missing title, a date that is not a real day, a bad slug, an empty body, or a `.md` file in
the folder. The error starts with the file name.

### Writing inside an entry

- Everything from the blog works: links, lists, quotes, tables, inline code, and fenced
  code with a language first, then `title="…"` and `highlight="2,4-6"`. A block over 15 lines
  starts collapsed.
- `#` and `##` render as `h3`, because the entry's title is the `h2`.
- There is no `<Note>` (it needs a margin column this page does not have). Using it fails the
  build.
- Footnotes are not used. Using one fails the build.
- Images: put the file at `public/til/<slug>/name.png` and use
  `<PostImage src="/til/<slug>/name.png" width={1200} height={800} alt="…" />`.

## House rules

- **A TIL is a first-person claim ("I learned…"), so you write every entry.** The page is built
  separately and ships with an empty state until you add real ones. Fixtures used for testing
  are throwaway and never committed.
- **The intro line is a placeholder.** It sits in `pages/til/index.jsx`, tagged `TODO(owner)`.
  Rewrite it in your voice.
- **The nav link goes in once there are five real entries.** Add `{ label: "TIL", href: "/til" }`
  after Blog in `src/config/site.js`. `Header` and `MobileSheet` both read `site.nav`. Check the
  header at 768 px (the first width where the links show) and the mobile sheet with five items.

## Not built yet, and when to build it

| What | Build it when |
|---|---|
| RSS | You want it. Add `public/til.xml` from a build script, and do the blog's feed in the same pass. Slugs and dates are already stable. |
| Tag filter | About 15 entries. (The blog's toolbar appears at 6 posts, but entries are smaller and Ctrl-F covers search.) |
| Split by year (`/til/[year]`) | The 40-entry `til.json` page data passes about 100 KB gzip (a starting guess; tune it with the numbers you measure), or the page is too long to scroll. |
| A "Latest TIL" row on Home, per-entry OG images, comments | Nobody has asked for them. |
