# Wave 0 handoff: contract and guardrails

Branch `wave0-contract`, merged to `main` at `6d24370`. Rollback point: tag `pre-redesign`.

## What changed

- **Page container.** `src/components/ui/Page.js` owns side padding (`px-4 sm:px-6`),
  vertical rhythm (`py-10 sm:py-16`, `space-y-14`) and the `wide` (64rem) / `measure`
  (65ch) widths. Exported from `@components/ui`.
- **Shell.** `src/components/shell/Shell.js` is the skip link, existing Header,
  `<main id="main">`, and existing Footer. `_app.jsx` renders it. Unmigrated pages
  still get the old `max-w-screen-lg p-5 md:w-10/12 lg:w-8/12` container; setting
  `Component.usesPageContainer = true` opts a page into its own `<Page>`. The old
  container is marked TEMPORARY and is Wave 2's to delete.
- **ScrollIndicator** is no longer mounted in `_app.jsx`; the blog post mounts it.
- **NowLine stub.** `src/components/NowLine.js` takes no props and renders static
  placeholder text. Agent A replaces the internals; Agent B renders it on Home.
- **Theme contract.** `ThemeContext.js` documents that `useTheme()` returns
  `{ theme: "light" | "dark" }` plus `toggleTheme()`.
- **Blog CSS split.** The legacy `.prose`, code-block, footnote, table and TOC rules
  moved from `globals.css` to `src/styles/prose.css`, imported from `_app.jsx`.
  Rules were moved, not rewritten. Agent C owns `prose.css`; Agent A owns
  `globals.css`.
- **Ownership check.** `docs/agents/ownership.json` maps the role table to globs.
  `pnpm check:ownership <shell|core|blog|integrator>` diffs the merge base with
  `main`, plus uncommitted and untracked files, and fails on files outside the role.
  Shared additive files, the generated token baseline, and the role's own handoff
  are allowed. `website.zip`, `verify-out/` and `.redesign/` are ignored.
- **Verify harness.** `pnpm verify <routes…> [--base-url URL] [--open <selector>]`
  captures 390/768/1280 in light and dark with reduced motion, runs axe with
  wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa and best-practice, and prints
  console errors and warnings. Output goes to `verify-out/` (git-ignored).
- **Dependencies.** `playwright` and `axe-core` are dev dependencies, used only by
  `pnpm verify`. No runtime dependency was added.
- **Worktrees.** `../site-shell` (`phase2-shell`), `../site-core` (`phase3-core`),
  `../site-blog` (`phase3-blog`), each with its own `pnpm install`.

## Decisions

- Footer is a sibling of `<main>`, not a child. The old markup nested it inside
  `<main>`; the shell fixes that without changing the visual order.
- The 7px border frame around the old main is gone. Wave 0 replaces the wrapper as
  specified, so this is an intended visual change on unmigrated pages.
- `pnpm check:tokens --write` was run after `_app.jsx` stopped using coffee/dark
  classes, so the baseline shrank from 17 to 16 files.
- `pnpm-lock.yaml` stays integrator-owned; only Wave 0 changed it, for the two
  verify-only dev dependencies.

## Verification

- `pnpm check` passes (all contrast pairs; token baseline 16 legacy files).
- `pnpm lint` passes in `../site-shell`.
- `pnpm build` passes in `../site-shell`; all seven routes prerender as before.
- `pnpm verify /kit` is axe-clean at 390/768/1280 in both modes. The one console
  error is the Vercel Analytics script 404 outside Vercel, not a page defect.
- Existing routes render in the old container inside Shell. Screenshots from the
  run are in the temp verification copy, not the repo.

## Requests

- **Agent A:** replace the `NowLine` internals and delete the legacy `LanyardStatus`
  bubble. Do not change the no-prop API. The shell's `Header`/`Footer` are yours.
- **Agent B:** render `<NowLine />` on Home and delete the Home GPG block; the footer
  will own it after A merges.
- **Agent C:** `src/styles/prose.css` is yours outright. Replace the Tokyo Night
  import with a token-built highlight theme, and keep the moved rules until the post
  layout is rebuilt.
- **Everyone:** run `pnpm check:ownership <role>` before the handoff. If a shared
  primitive needs a behaviour change rather than an addition, stop and ask.
