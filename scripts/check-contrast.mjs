#!/usr/bin/env node
/**
 * Checks the colour tokens in src/styles/globals.css against WCAG 2.x contrast.
 * The CSS is the source of truth: change a token there and this fails if a pair drops
 * below its threshold. Run with `pnpm check:contrast`.
 *
 *   text pairs                4.5:1  (1.4.3)
 *   borders and focus ring    3:1    (1.4.11 non-text contrast)
 *
 * `rule` and `leader` are decorative (hairlines, dot leaders) and are not checked.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "src", "styles", "globals.css"),
  "utf8",
);

const blocks = {
  light: /:root,\s*\.light\s*\{([^}]*)\}/,
  dark: /^\.dark\s*\{([^}]*)\}/m,
};

function readTokens(mode) {
  const match = css.match(blocks[mode]);
  if (!match) throw new Error(`Could not find the ${mode} token block in globals.css`);
  const tokens = {};
  for (const [, name, value] of match[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    tokens[name] = value.trim();
  }
  return tokens;
}

/** Parses #rgb, #rrggbb and rgb(r g b [/ a]) into { rgb: [r, g, b], alpha }. */
function parseColor(value) {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), alpha: 1 };
  }
  const fn = value.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+)(%?))?\s*\)$/i);
  if (fn) {
    let alpha = fn[4] === undefined ? 1 : parseFloat(fn[4]);
    if (fn[5] === "%") alpha /= 100;
    return { rgb: [fn[1], fn[2], fn[3]].map(Number), alpha };
  }
  throw new Error(`Unsupported colour value: ${value}`);
}

const blend = (fg, bg) => fg.rgb.map((c, i) => c * fg.alpha + bg[i] * (1 - fg.alpha));

function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground token, background token, minimum ratio, what it is for]
const pairs = [
  ["ink", "paper", 4.5, "body text"],
  ["ink", "surface", 4.5, "text on raised surfaces"],
  ["ink-muted", "paper", 4.5, "secondary text"],
  ["ink-muted", "surface", 4.5, "secondary text on surfaces"],
  ["accent", "paper", 3, "focus ring"],
  ["accent", "surface", 3, "focus ring on surfaces"],
  ["accent-ink", "accent", 4.5, "text on accent"],
  ["rule-strong", "paper", 3, "control border on page"],
  ["rule-strong", "surface", 3, "control border on field fill"],
];

let failed = 0;

for (const mode of Object.keys(blocks)) {
  const tokens = readTokens(mode);
  const colors = Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, parseColor(v)]));
  console.log(`\n${mode}`);

  for (const [fgName, bgName, min, use] of pairs) {
    const fg = colors[fgName];
    const bg = colors[bgName];
    if (!fg || !bg) {
      console.log(`  ✖ ${fgName} / ${bgName}: token missing from the ${mode} block`);
      failed += 1;
      continue;
    }
    // Translucent foregrounds are composited over the background they sit on.
    const bgRgb = bg.rgb;
    const value = ratio(blend(fg, bgRgb), bgRgb);
    const ok = value >= min;
    if (!ok) failed += 1;
    console.log(
      `  ${ok ? "✔" : "✖"} ${`${fgName} on ${bgName}`.padEnd(26)} ${value.toFixed(2).padStart(5)}:1  (need ${min})  ${use}`,
    );
  }
}

if (failed) {
  console.error(`\n${failed} contrast check(s) failed. Adjust the token in src/styles/globals.css.`);
  process.exit(1);
}
console.log("\nAll token contrast checks pass.");
