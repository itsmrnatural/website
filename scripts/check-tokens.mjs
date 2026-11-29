#!/usr/bin/env node
/**
 * Design-token guardrail (docs/redesign-plan.md, "Guardrails").
 *
 * Fails when source in `src/` or `pages/` uses what the redesign replaced: raw palette
 * colours, `dark:` pairs, hex literals, `rounded-xl` and arbitrary `text-[…]` sizes.
 * Components should write `bg-paper text-ink border-rule`, which switch with the theme.
 *
 * Legacy files that have not been migrated yet are listed with their current violation
 * counts in scripts/token-baseline.json. That makes this a ratchet, not an exemption:
 *   - a file may never get worse, and a file not in the baseline must be clean;
 *   - when a file improves, run `pnpm check:tokens --write` to lower its entry;
 *   - the design system itself (PROTECTED below) can never be baselined.
 *
 *   node scripts/check-tokens.mjs           check (CI)
 *   node scripts/check-tokens.mjs --write   rewrite the baseline from current counts
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const baselinePath = join(root, "scripts", "token-baseline.json");

const SCAN_DIRS = ["src", "pages"];
const EXTENSIONS = /\.(?:jsx?|tsx?)$/;
const SKIP_DIRS = new Set(["node_modules", ".next", "fonts"]);

/** Paths that must always be clean: new work and the design system are never baselined. */
const PROTECTED = [
  "src/components/ui/",
  "src/components/Seo.js",
  "src/config/",
  "src/lib/",
  "pages/kit.jsx",
];

const rules = [
  {
    id: "dark",
    pattern: /(?<![\w-])dark:(?=[\w[!-])/g,
    hint: "use a semantic token (bg-paper, text-ink, border-rule); tokens switch per mode",
  },
  {
    id: "palette",
    pattern: /\b(?:neutral|gray|slate|zinc|stone)-(?:50|[1-9]00|950)\b/g,
    hint: "use ink / ink-muted / rule / surface",
  },
  {
    id: "coffee",
    pattern: /\bcoffee-(?:50|[1-9]00)\b/g,
    hint: "legacy palette; use paper / surface / ink / ink-muted / accent",
  },
  {
    id: "hex",
    pattern: /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g,
    hint: "no hex in components; add or use a token",
  },
  {
    id: "radius",
    pattern: /\brounded(?:-[trbl][lr]?)?-(?:xl|2xl|3xl)\b/g,
    hint: "use rounded-chip (4px) or rounded-control (8px)",
  },
  {
    id: "text-size",
    pattern: /\btext-\[/g,
    hint: "use text-meta / text-body / text-lead / text-h2 / text-display",
  },
];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(join(dir, entry.name));
    } else if (EXTENSIONS.test(entry.name)) {
      yield join(dir, entry.name);
    }
  }
}

/** Every violation in the tree: { file, line, column, rule, text }. */
function scan() {
  const found = [];
  for (const dir of SCAN_DIRS) {
    const base = join(root, dir);
    if (!existsSync(base)) continue;
    for (const path of walk(base)) {
      const file = relative(root, path).split(sep).join("/");
      readFileSync(path, "utf8")
        .split("\n")
        .forEach((text, index) => {
          for (const rule of rules) {
            for (const match of text.matchAll(rule.pattern)) {
              found.push({ file, line: index + 1, column: match.index + 1, rule, text: match[0] });
            }
          }
        });
    }
  }
  return found;
}

function countByFile(violations) {
  const counts = {};
  for (const { file, rule } of violations) {
    counts[file] ??= {};
    counts[file][rule.id] = (counts[file][rule.id] ?? 0) + 1;
  }
  return counts;
}

const sortedObject = (object) =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

const isProtected = (file) => PROTECTED.some((prefix) => file === prefix || file.startsWith(prefix));

const violations = scan();
const counts = countByFile(violations);

if (process.argv.includes("--write")) {
  const blocked = Object.keys(counts).filter(isProtected);
  if (blocked.length) {
    console.error("Cannot baseline protected files; fix these instead:");
    for (const file of blocked) console.error(`  ${file}`);
    process.exit(1);
  }
  const files = Object.fromEntries(
    Object.entries(sortedObject(counts)).map(([file, byRule]) => [file, sortedObject(byRule)]),
  );
  const note =
    "Legacy token violations per file. Counts may only go down. Regenerate with `pnpm check:tokens --write` after migrating a file; delete the file's entry when it reaches zero.";
  writeFileSync(baselinePath, `${JSON.stringify({ note, files }, null, 2)}\n`);
  console.log(`Wrote ${relative(root, baselinePath)} (${Object.keys(files).length} legacy files).`);
  process.exit(0);
}

const baseline = existsSync(baselinePath)
  ? JSON.parse(readFileSync(baselinePath, "utf8")).files ?? {}
  : {};

const failures = [];
for (const v of violations) {
  const allowed = baseline[v.file]?.[v.rule.id] ?? 0;
  const actual = counts[v.file][v.rule.id];
  if (isProtected(v.file) || actual > allowed) {
    failures.push(v);
  }
}

// Report each over-budget file once per rule, with every occurrence so it is easy to find.
const byLocation = new Map();
for (const v of failures) {
  const key = `${v.file}|${v.rule.id}`;
  if (!byLocation.has(key)) byLocation.set(key, []);
  byLocation.get(key).push(v);
}

if (byLocation.size) {
  console.error("Token guardrail failed:\n");
  for (const items of byLocation.values()) {
    const { file, rule } = items[0];
    const allowed = baseline[file]?.[rule.id] ?? 0;
    const budget = allowed ? ` (baseline allows ${allowed}, found ${counts[file][rule.id]})` : "";
    console.error(`  [${rule.id}] ${rule.hint}${budget}`);
    for (const v of items) console.error(`    ${v.file}:${v.line}:${v.column}  ${v.text}`);
  }
  console.error(
    "\nFix the new usages. Legacy files may not add violations; the design system may have none.",
  );
  process.exit(1);
}

// Passing. Say how much legacy is left, and whether the baseline has headroom to ratchet down.
const totals = {};
let legacyTotal = 0;
for (const byRule of Object.values(counts)) {
  for (const [id, n] of Object.entries(byRule)) {
    totals[id] = (totals[id] ?? 0) + n;
    legacyTotal += n;
  }
}
const baselineTotal = Object.values(baseline).reduce(
  (sum, byRule) => sum + Object.values(byRule).reduce((a, b) => a + b, 0),
  0,
);
const parts = Object.entries(totals).map(([id, n]) => `${id} ${n}`);
console.log(
  `Token guardrail passed. Legacy remaining: ${legacyTotal} in ${Object.keys(counts).length} files` +
    (parts.length ? ` (${parts.join(", ")}).` : "."),
);
if (baselineTotal > legacyTotal) {
  console.log(
    `Baseline has ${baselineTotal - legacyTotal} fewer violations to claim: run \`pnpm check:tokens --write\` to lock the improvement in.`,
  );
}
