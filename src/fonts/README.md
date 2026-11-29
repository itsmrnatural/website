# Fonts

Self-hosted variable fonts, loaded through `next/font/local` in `src/lib/fonts.js`.
Latin subset only. Both families are licensed under the SIL Open Font License 1.1
(see the `*-OFL.txt` files next to the fonts).

| File | Family | Source |
| --- | --- | --- |
| `karla-latin-wght-normal.woff2` | Karla (roman, 200-800) | `@fontsource-variable/karla` 5.3.0 |
| `karla-latin-wght-italic.woff2` | Karla (italic, 200-800) | `@fontsource-variable/karla` 5.3.0 |
| `jetbrains-mono-latin-wght-normal.woff2` | JetBrains Mono (roman, 100-800) | `@fontsource-variable/jetbrains-mono` 5.3.0 |

JetBrains Mono italic is left out on purpose: it would be preloaded on every
page for the sake of code-comment styling. The browser synthesises an oblique.
