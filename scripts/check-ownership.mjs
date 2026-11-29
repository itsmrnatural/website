#!/usr/bin/env node
/**
 * Ownership guardrail (docs/agent-prompts.md, "Ownership and merging").
 *
 * Fails when a branch touches a file its role does not own. A role may also
 * touch the shared, additive-only list, the generated token baseline, and its
 * own handoff file.
 *
 *   pnpm check:ownership shell
 *   pnpm check:ownership core
 *   pnpm check:ownership blog
 *   pnpm check:ownership integrator
 *
 * The diff is taken from the merge base with `main` through HEAD, plus any
 * uncommitted and untracked files, so a mistake is caught before the handoff.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "docs", "agents", "ownership.json"), "utf8"));

const role = process.argv[2];
if (!role || role.startsWith("-")) {
  console.error("Usage: pnpm check:ownership <shell|core|blog|integrator>");
  process.exit(2);
}

const roleGlobs = config.roles[role];
if (!roleGlobs) {
  console.error(`Unknown role "${role}". Known roles: ${Object.keys(config.roles).join(", ")}`);
  process.exit(2);
}

/** Converts a POSIX glob (`**`, `*`, `?`) to an anchored regular expression. */
function globToRegExp(glob) {
  let source = "";
  for (let index = 0; index < glob.length; index += 1) {
    const char = glob[index];
    if (char === "*" && glob[index + 1] === "*") {
      source += ".*";
      index += 1;
    } else if (char === "*") {
      source += "[^/]*";
    } else if (char === "?") {
      source += "[^/]";
    } else {
      source += char.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`^${source}$`);
}

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" })
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

const base = git(["merge-base", "HEAD", "main"])[0];
if (!base) {
  console.error("Could not find the merge base with main.");
  process.exit(2);
}

const changed = [
  ...new Set([
    ...git(["diff", "--name-only", `${base}..HEAD`]),
    ...git(["diff", "--name-only", "HEAD"]),
    ...git(["ls-files", "--others", "--exclude-standard"]),
  ]),
];

const ignored = (config.ignore ?? []).map(globToRegExp);
const shared = (config.shared ?? []).map(globToRegExp);
const generated = (config.generated ?? []).map(globToRegExp);
const owned = roleGlobs.map(globToRegExp);
const handoff = globToRegExp(`docs/agents/handoff-${role}.md`);

const allowed = (file) =>
  owned.some((pattern) => pattern.test(file)) ||
  shared.some((pattern) => pattern.test(file)) ||
  generated.some((pattern) => pattern.test(file)) ||
  handoff.test(file);

const ownerOf = (file) =>
  Object.entries(config.roles).find(([, globs]) =>
    globs.some((glob) => globToRegExp(glob).test(file))
  )?.[0];

const violations = changed
  .filter((file) => !ignored.some((pattern) => pattern.test(file)))
  .filter((file) => !allowed(file));

console.log(`Role: ${role}`);
console.log(`Merge base: ${base.slice(0, 7)}`);
console.log(`Changed files: ${changed.length}`);

if (violations.length === 0) {
  console.log("Ownership check passed.");
  process.exit(0);
}

console.error(`\n${violations.length} file(s) outside this role:\n`);
for (const file of violations) {
  const owner = ownerOf(file);
  console.error(`  ${file}${owner ? `  (owned by ${owner})` : ""}`);
}
console.error("\nMove the change to its owner's branch, or ask before editing.");
process.exit(1);
