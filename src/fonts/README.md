# Fonts

Self-hosted variable fonts, loaded through `next/font/local` in `src/lib/fonts.js`.
Latin subset only. Both families are licensed under the SIL Open Font License 1.1
(see the `*-OFL.txt` files next to the fonts).

| File | Family | Source |
| --- | --- | --- |
| `karla-latin-wght-normal.woff2` | Karla (roman, 200-800) | `@fontsource-variable/karla` 5.3.0 |
| `karla-latin-wght-italic.woff2` | Karla (italic, 200-800) | `@fontsource-variable/karla` 5.3.0 |
| `lilex-latin-wght-normal.woff2` | Lilex (roman, 100-700) | `@fontsource-variable/lilex` 5.3.0 |

Lilex italic is left out on purpose: it would be preloaded on every page for the
sake of code-comment styling. The browser synthesises an oblique.
