import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { serialize } from "next-mdx-remote/serialize";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { formatPostDate, rehypeCodeHighlight, rehypeCodeTitle, rehypeFunctionCalls } from "@lib/mdx";

const contentDirectory = path.join(process.cwd(), "src/content/til");

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}(?=$|[T\s])/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = ["title", "date", "tags"];

/**
 * Throws with the file name first, so a bad entry fails the build and says which one.
 * Unlike the blog loader, nothing here falls back to a default: an undated entry would
 * look newest, and a missing title would be published as "Untitled".
 */
function fail(file, message, cause) {
  throw new Error(`src/content/til/${file}: ${message}`, cause ? { cause } : undefined);
}

/**
 * The calendar day of a `date` value, as YYYY-MM-DD. gray-matter turns an unquoted
 * `date: 2026-12-05` into a Date, which Next cannot serialise in props; a quoted one stays
 * a string. The time of day is not kept: entries are labelled and sorted by day.
 */
function toDay(file, value) {
  let day;

  if (Object.prototype.toString.call(value) === "[object Date]") {
    if (!Number.isNaN(value.getTime())) {
      day = value.toISOString().slice(0, 10);
    }
  } else if (typeof value === "string" && DATE_PREFIX.test(value.trim())) {
    day = value.trim().slice(0, 10);
  }

  // Also rejects days that do not exist, such as 2026-13-45 (an invalid Date has no ISO string).
  let real = false;
  if (day !== undefined && DAY.test(day)) {
    const parsed = new Date(`${day}T00:00:00Z`);
    real = !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day;
  }

  if (!real) {
    const got = JSON.stringify(value) ?? "nothing";
    fail(file, `"date" must be a real day written YYYY-MM-DD, got ${got}`);
  }
  return day;
}

/**
 * Reads and checks one entry. Pure apart from the error it throws, so it is easy to test.
 * @param {string} file - File name inside src/content/til, such as "my-note.mdx"
 * @param {string} source - The file's text
 * @returns {{ slug: string, title: string, date: string, tags: string[], content: string }}
 */
export function parseTilFile(file, source) {
  const slug = file.replace(/\.mdx$/, "");

  if (!SLUG.test(slug)) {
    fail(
      file,
      `the file name is the slug, so it must be kebab-case (a-z, 0-9, single hyphens), got "${slug}"`
    );
  }

  let parsed;
  try {
    parsed = matter(source);
  } catch (error) {
    fail(file, `the frontmatter is not valid YAML: ${error.message}`, error);
  }

  const { data, content } = parsed;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    fail(file, "the frontmatter must be a YAML mapping with title, date and optional tags");
  }

  for (const key of Object.keys(data)) {
    if (!KEYS.includes(key)) {
      fail(file, `unknown frontmatter key "${key}" (the only keys are ${KEYS.join(", ")})`);
    }
  }

  if (typeof data.title !== "string" || data.title.trim() === "") {
    fail(file, `"title" is required and must be a non-empty string`);
  }

  const date = toDay(file, data.date);

  let tags = [];
  if (data.tags !== undefined) {
    const valid =
      Array.isArray(data.tags) &&
      data.tags.every((tag) => typeof tag === "string" && tag.trim() !== "");
    if (!valid) {
      fail(file, `"tags" must be a list of non-empty strings`);
    }
    if (new Set(data.tags).size !== data.tags.length) {
      fail(file, `"tags" lists a tag twice`);
    }
    tags = data.tags;
  }

  if (content.trim() === "") {
    fail(file, "the entry has no body");
  }

  return { slug, title: data.title.trim(), date, tags, content };
}

/**
 * Remark plugin: TIL entries do not use footnotes. GFM parses them, and the footnote label's
 * id would collide across entries, so an entry that has one fails the build instead.
 * @returns {Function} Remark transformer
 */
function remarkNoFootnotes() {
  const visit = (node) => {
    if (node.type === "footnoteDefinition" || node.type === "footnoteReference") {
      throw new Error("footnotes are not used in TIL entries");
    }
    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Every TIL entry, newest first (ties by slug, so a build is deterministic). A page of
 * these is all one `getStaticProps`, so each entry carries its compiled MDX and nothing else.
 * @returns {Promise<Array<{ slug: string, title: string, date: string, dateLabel: string,
 *   tags: string[], mdxSource: Object }>>}
 */
export async function getAllTilEntries() {
  if (!fs.existsSync(contentDirectory)) {
    return [];
  }

  const files = fs
    .readdirSync(contentDirectory, { withFileTypes: true })
    .filter((item) => item.isFile() && !item.name.startsWith("."))
    .map((item) => item.name)
    .sort();

  for (const file of files) {
    if (file.endsWith(".md")) {
      fail(file, "TIL entries are .mdx only; rename the file");
    }
  }

  const parsed = files
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => parseTilFile(file, fs.readFileSync(path.join(contentDirectory, file), "utf8")));

  const entries = await Promise.all(
    parsed.map(async ({ slug, title, date, tags, content }) => {
      let mdxSource;
      try {
        mdxSource = await serialize(content, {
          mdxOptions: {
            remarkPlugins: [remarkGfm, remarkNoFootnotes],
            // No rehype-slug, autolink or heading collection: there is no table of contents,
            // and heading ids from different entries would collide.
            rehypePlugins: [
              rehypeCodeTitle, // ```c title="x.c" -> data-title, read by CodeBlock
              rehypeCodeHighlight, // ```c highlight="2,4-6" -> data-highlight
              rehypeHighlight,
              rehypeFunctionCalls,
            ],
          },
          parseFrontmatter: false,
          scope: {},
          // Same trust as a post: this is repo content, not user input.
          blockJS: false,
        });
      } catch (error) {
        fail(`${slug}.mdx`, `the entry did not compile: ${error.message}`, error);
      }

      return { slug, title, date, dateLabel: formatPostDate(date), tags, mdxSource };
    })
  );

  return entries.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    return a.slug < b.slug ? -1 : 1;
  });
}
