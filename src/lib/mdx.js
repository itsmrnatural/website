import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

const contentDirectory = path.join(process.cwd(), "src/content/blog");

// Fixed zone: labels are built at build time and must match on the client.
const pad = (value) => String(value).padStart(2, "0");

/**
 * "2025.10.25". Call it in getStaticProps and pass the string down.
 * @param {string} date - ISO date from the post's frontmatter
 * @returns {string} The label, or "" if the date is not valid
 */
export function formatPostDate(date) {
  // Keep the literal frontmatter date: a timezone-less datetime would otherwise shift
  // to the previous day in some zones.
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(date));
  if (iso) {
    return `${iso[1]}.${iso[2]}.${iso[3]}`;
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return `${parsed.getUTCFullYear()}.${pad(parsed.getUTCMonth() + 1)}.${pad(parsed.getUTCDate())}`;
}

/**
 * A post trimmed to what the index renders. getAllPosts() returns the whole body in
 * `content`, and getStaticProps serialises everything it returns into the page.
 * @param {Object} post - A post from getAllPosts()
 * @returns {Object} Serialisable index entry (no undefined values)
 */
export function toIndexEntry(post) {
  return {
    slug: post.slug,
    title: post.title,
    date: post.date,
    dateLabel: formatPostDate(post.date),
    author: post.author,
    preview: post.preview,
    tags: post.tags,
    readingTime: post.readingTime,
  };
}

/**
 * Rehype plugin: collects the h1 to h5 headings (id, text, level) into `headings`, for the
 * table of contents. A body h1 is listed, and rendered, as an h2 (the post header owns the
 * page's h1; see mdxComponents). Run it after rehype-slug, so the ids are exactly the ones in the page,
 * and before rehype-autolink-headings, so the anchors are not part of the text. Footnote
 * references (<sup>) are left out of the text.
 * @param {Array} headings - Filled in place
 */
export function rehypeCollectHeadings(headings) {
  const textOf = (node) => {
    if (node.type === "text") {
      return node.value;
    }
    if (node.type === "element" && node.tagName === "sup") {
      return "";
    }
    return (node.children || []).map(textOf).join("");
  };

  const visit = (node) => {
    if (node.type === "element" && /^h[1-5]$/.test(node.tagName) && node.properties?.id) {
      headings.push({
        id: String(node.properties.id),
        text: textOf(node).trim(),
        level: Math.max(2, Number(node.tagName[1])),
      });
    }
    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Rehype plugin: lets a fence carry a title, as in ```c title="partition.c". The text after
 * the language (the fence's "meta") is not kept by MDX, so the title is copied onto the
 * <code> element as `data-title`, which CodeBlock shows in its header bar. Put the language
 * first: the title is only read when the fence has one.
 * @returns {Function} Rehype transformer
 */
export function rehypeCodeTitle() {
  const visit = (node) => {
    if (node.type === "element" && node.tagName === "pre") {
      const code = (node.children || []).find((child) => child.type === "element" && child.tagName === "code");
      const meta = code?.data?.meta;
      const match = typeof meta === "string" && meta.match(/\btitle=(?:"([^"]*)"|'([^']*)')/);
      if (match) {
        code.properties = { ...code.properties, dataTitle: match[1] ?? match[2] };
      }
    }
    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Rehype plugin: lets a fence highlight lines, as in ```c highlight="2,4-6". The ranges are
 * copied onto the <code> element as `data-highlight`, which CodeBlock reads.
 * @returns {Function} Rehype transformer
 */
export function rehypeCodeHighlight() {
  const visit = (node) => {
    if (node.type === "element" && node.tagName === "pre") {
      const code = (node.children || []).find((child) => child.type === "element" && child.tagName === "code");
      const meta = code?.data?.meta;
      const match = typeof meta === "string" && meta.match(/\bhighlight=(?:"([^"]*)"|'([^']*)')/);
      if (match) {
        code.properties = { ...code.properties, dataHighlight: match[1] ?? match[2] };
      }
    }
    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

const FUNCTION_CALL = /\b([A-Za-z_]\w*)(?=\s*\()/g;
const NOT_CALLS = new Set([
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "return",
  "goto",
  "sizeof",
  "typeof",
  "alignof",
  "_Alignof",
  "_Generic",
  "catch",
  "throw",
  "new",
  "delete",
  "function",
  "def",
  "with",
]);

function splitText(node) {
  const parts = [];
  let last = 0;

  for (const match of node.value.matchAll(FUNCTION_CALL)) {
    const name = match[1];
    if (NOT_CALLS.has(name)) {
      continue;
    }
    const start = match.index;
    if (start > last) {
      parts.push({ type: "text", value: node.value.slice(last, start) });
    }
    parts.push({
      type: "element",
      tagName: "span",
      properties: { className: ["hljs-title", "function_"] },
      children: [{ type: "text", value: name }],
    });
    last = start + name.length;
  }

  if (last === 0) {
    return node;
  }
  if (last < node.value.length) {
    parts.push({ type: "text", value: node.value.slice(last) });
  }
  return parts;
}

/**
 * Rehype plugin: gives plain function calls (a name followed by "(") the same
 * `hljs-title function_` token highlight.js uses for declarations, so calls and definitions
 * share the function colour. Run it after rehype-highlight. Only plain text directly inside a
 * highlighted code block is touched; comments, strings, and already-tagged tokens are left be.
 * @returns {Function} Rehype transformer
 */
export function rehypeFunctionCalls() {
  const visit = (node) => {
    if (node.type === "element" && node.tagName === "code") {
      const classes = node.properties?.className || [];
      if (!classes.includes("hljs")) {
        return;
      }
      if (classes.includes("language-plaintext") || classes.includes("language-text")) {
        return;
      }
      node.children = node.children.flatMap((child) =>
        child.type === "text" ? splitText(child) : child
      );
      return;
    }

    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Rehype plugin: opens the links in a post's Citations section in a new tab. The backref
 * arrows stay in the same tab so they can return the reader to the marker. Run it after
 * rehypeCitationLabel; the footnote section is the one with `data-footnotes`.
 * @returns {Function} Rehype transformer
 */
export function rehypeCitationTargets() {
  const visit = (node) => {
    if (
      node.type === "element" &&
      node.tagName === "section" &&
      node.properties?.dataFootnotes !== undefined
    ) {
      const tagLinks = (child) => {
        if (
          child.type === "element" &&
          child.tagName === "a" &&
          child.properties?.dataFootnoteBackref === undefined
        ) {
          child.properties = {
            ...child.properties,
            target: "_blank",
            rel: ["noopener", "noreferrer"],
          };
        }
        (child.children || []).forEach(tagLinks);
      };
      (node.children || []).forEach(tagLinks);
      return;
    }

    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Rehype plugin: shortens the ids mdast-util-to-hast gives footnotes. It prefixes them with
 * `user-content-` so generated ids cannot clash with page ids, but the posts are ours and the
 * prefix only makes the URL longer: `#citation-1` and `#citation-ref-1`. Run it after
 * rehypeCitationLabel, which still looks for the original `footnote-label` id.
 * @returns {Function} Rehype transformer
 */
export function rehypeCitationIds() {
  const prefixes = [
    ["user-content-fnref-", "citation-ref-"],
    ["user-content-fn-", "citation-"],
    ["footnote-label", "citation-label"],
  ];

  const rename = (value) => {
    const hash = value.startsWith("#") ? "#" : "";
    const name = hash ? value.slice(1) : value;
    const match = prefixes.find(([from]) => name.startsWith(from));
    return match ? hash + match[1] + name.slice(match[0].length) : value;
  };

  const visit = (node) => {
    if (node.type === "element" && node.properties) {
      for (const key of ["id", "href", "aria-describedby", "ariaDescribedBy"]) {
        const value = node.properties[key];
        if (typeof value === "string") {
          node.properties[key] = rename(value);
        } else if (Array.isArray(value)) {
          node.properties[key] = value.map((item) => (typeof item === "string" ? rename(item) : item));
        }
      }
    }
    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Rehype plugin: renames the GFM-generated "Footnotes" heading to "Citations". The heading
 * is visually hidden, but it names the section for screen readers and the table of contents.
 * @returns {Function} Rehype transformer
 */
export function rehypeCitationLabel() {
  const visit = (node) => {
    if (
      node.type === "element" &&
      node.tagName === "h2" &&
      node.properties?.id === "footnote-label"
    ) {
      node.children = [{ type: "text", value: "Citations" }];
    }
    (node.children || []).forEach(visit);
  };

  return (tree) => visit(tree);
}

/**
 * Drops fenced code blocks from a post before counting reading time: code listings are
 * skimmed or copied, not read like prose. Inline code stays, since it sits in sentences.
 * @param {string} content - MDX body
 * @returns {string}
 */
function proseForReadingTime(content) {
  const lines = content.split("\n");
  const prose = [];
  let fence = null;

  for (const line of lines) {
    if (!fence) {
      const opening = line.match(/^[ \t]*(`{3,}|~{3,})/);
      if (opening) {
        fence = opening[1];
        continue;
      }
      prose.push(line);
      continue;
    }

    const closing = line.match(/^[ \t]*(`{3,}|~{3,})[ \t]*$/);
    if (closing && closing[1][0] === fence[0] && closing[1].length >= fence.length) {
      fence = null;
    }
  }

  return prose.join("\n");
}

/**
 * Get all blog posts from the content directory
 * @returns {Array} Array of blog post objects with metadata
 */
export function getAllPosts() {
  // Create content directory if it doesn't exist
  if (!fs.existsSync(contentDirectory)) {
    return [];
  }

  const files = fs.readdirSync(contentDirectory);

  const posts = files
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.mdx?$/, "");
      const filePath = path.join(contentDirectory, file);
      const fileContents = fs.readFileSync(filePath, "utf8");
      const { data, content } = matter(fileContents);

      return {
        slug,
        title: data.title || "Untitled",
        date: data.date || new Date().toISOString(),
        author: data.author || "Unknown",
        image: data.image || null,
        preview: data.preview || data.description || "",
        tags: data.tags || [],
        content,
        readingTime: readingTime(proseForReadingTime(content)).text,
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return posts;
}

/**
 * Get a single blog post by slug
 * @param {string} slug - The slug of the blog post
 * @returns {Object|null} Blog post object with metadata and content
 */
export function getPostBySlug(slug) {
  const posts = getAllPosts();
  return posts.find((post) => post.slug === slug) || null;
}

/**
 * Get all unique tags from all posts
 * @returns {Array} Array of tag objects with counts
 */
export function getAllTags() {
  const posts = getAllPosts();
  const tagCount = {};

  posts.forEach((post) => {
    if (post.tags && Array.isArray(post.tags)) {
      post.tags.forEach((tag) => {
        tagCount[tag] = (tagCount[tag] || 0) + 1;
      });
    }
  });

  return Object.entries(tagCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

