#!/usr/bin/env node
/**
 * Visual + accessibility verification for a running production build.
 *
 * Start the build first, then pass the routes you touched:
 *
 *   pnpm build && pnpm exec next start -p 3101
 *   pnpm verify / /projects --base-url http://localhost:3101
 *
 * For each route it captures 390/768/1280 in light and dark with reduced
 * motion into verify-out/, runs axe (WCAG 2.0/2.1/2.2 A+AA and best practice)
 * and prints console errors and warnings. Pass --open <selector> to open a
 * popup before the second pass, e.g. --open 'button[aria-haspopup="listbox"]'.
 *
 * Headless UI marks everything outside an open popup inert, so axe can report
 * a missing h1 while a popup is open. That is the test, not the page: read the
 * closed-state run first.
 *
 * Exit code is non-zero on axe violations or uncaught page errors. Console
 * errors are printed but do not fail: a blocked Lanyard or GitHub request in a
 * sandbox is not a defect.
 */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");

const args = process.argv.slice(2);
const routes = [];
const openSelectors = [];
let baseUrl = process.env.VERIFY_BASE_URL ?? "http://localhost:3000";

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === "--base-url") {
    baseUrl = args[index + 1];
    index += 1;
  } else if (arg === "--open") {
    openSelectors.push(args[index + 1]);
    index += 1;
  } else if (arg === "--help" || arg === "-h") {
    console.log("Usage: pnpm verify <route…> [--base-url URL] [--open <selector>]");
    process.exit(0);
  } else if (arg.startsWith("-")) {
    console.error(`Unknown option: ${arg}`);
    process.exit(2);
  } else {
    routes.push(arg);
  }
}

if (routes.length === 0) {
  console.error("Pass at least one route, e.g. pnpm verify / /projects");
  process.exit(2);
}

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const WIDTHS = [390, 768, 1280];
const MODES = ["light", "dark"];
const outDir = join(process.cwd(), "verify-out");

function slugFor(route) {
  if (route === "/") {
    return "home";
  }
  return (
    route
      .replace(/[?#].*$/, "")
      .replaceAll(/^\/+|\/+$/g, "")
      .replaceAll(/[^a-zA-Z0-9]+/g, "-")
      .replaceAll(/^-+|-+$/g, "") || "home"
  );
}

async function runAxe(page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async (tags) => {
    const results = await window.axe.run(document, {
      runOnly: { type: "tag", values: tags },
    });
    return results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.length,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    }));
  }, AXE_TAGS);
}

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const report = { baseUrl, routes, results: [] };
let failures = 0;

for (const mode of MODES) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: mode,
      reducedMotion: "reduce",
    });
    await context.addInitScript((theme) => {
      try {
        localStorage.setItem("theme", theme);
      } catch {
        // Ignore storage failures; the inline theme script falls back.
      }
    }, mode);

    const page = await context.newPage();
    let consoleMessages = [];
    let pageErrors = [];
    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") {
        consoleMessages.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    for (const route of routes) {
      consoleMessages = [];
      pageErrors = [];
      const slug = slugFor(route);
      const dir = join(outDir, mode, String(width));
      mkdirSync(dir, { recursive: true });

      let status = null;
      try {
        const response = await page.goto(`${baseUrl}${route}`, {
          waitUntil: "load",
          timeout: 30_000,
        });
        status = response?.status() ?? null;
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        await page.waitForTimeout(400);
      } catch (error) {
        pageErrors.push(`navigation: ${error.message}`);
      }

      await page.screenshot({
        path: join(dir, `${slug}.png`),
        fullPage: true,
      });
      const violations = await runAxe(page);

      let openViolations = [];
      if (openSelectors.length > 0) {
        for (const selector of openSelectors) {
          try {
            await page.locator(selector).first().click({ timeout: 5000 });
            await page.waitForTimeout(300);
          } catch (error) {
            pageErrors.push(`open ${selector}: ${error.message}`);
          }
        }
        await page.screenshot({
          path: join(dir, `${slug}-open.png`),
          fullPage: true,
        });
        openViolations = await runAxe(page);
      }

      const entry = {
        route,
        mode,
        width,
        status,
        screenshot: join("verify-out", mode, String(width), `${slug}.png`),
        violations,
        openViolations,
        console: [...new Set(consoleMessages)],
        pageErrors: [...new Set(pageErrors)],
      };
      report.results.push(entry);

      const issueCount = violations.length + openViolations.length + entry.pageErrors.length;
      if (issueCount > 0 || (status !== null && status >= 500)) {
        failures += 1;
      }

      const badge = issueCount === 0 && (status ?? 0) < 500 ? "ok" : "FAIL";
      console.log(
        `${badge.padEnd(4)} ${mode.padEnd(5)} ${String(width).padEnd(4)} ${route}` +
          `  status=${status ?? "?"}  axe=${violations.length}` +
          `${openSelectors.length ? ` open-axe=${openViolations.length}` : ""}` +
          `  console=${entry.console.length}  pageerrors=${entry.pageErrors.length}`
      );

      for (const violation of [...violations, ...openViolations]) {
        console.log(
          `     axe ${violation.id} (${violation.impact}): ${violation.help} ` +
            `[${violation.nodes} node(s)]`
        );
        for (const target of violation.targets.slice(0, 3)) {
          console.log(`       ${target}`);
        }
      }
      for (const message of entry.console.slice(0, 5)) {
        console.log(`     ${message.slice(0, 300)}`);
      }
      for (const message of entry.pageErrors.slice(0, 5)) {
        console.log(`     pageerror: ${message.slice(0, 300)}`);
      }
    }

    await context.close();
  }
}

await browser.close();
writeFileSync(join(outDir, "report.json"), `${JSON.stringify(report, null, 2)}\n`);

console.log(`\nScreenshots and report: ${outDir}`);
if (failures > 0) {
  console.error(`${failures} run(s) failed.`);
  process.exit(1);
}
console.log("All runs clean.");
