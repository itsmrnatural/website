import fs from "fs";
import path from "path";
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
  if (iso) return `${iso[1]}.${iso[2]}.${iso[3]}`;

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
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
    emoji: post.emoji,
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
    if (node.type === "text") return node.value;
    if (node.type === "element" && node.tagName === "sup") return "";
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
      if (match) code.properties = { ...code.properties, dataTitle: match[1] ?? match[2] };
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
      if (match) code.properties = { ...code.properties, dataHighlight: match[1] ?? match[2] };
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
        emoji: data.emoji || null,
        preview: data.preview || data.description || "",
        tags: data.tags || [],
        content,
        readingTime: readingTime(content).text,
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

/**
 * Get posts by tag
 * @param {string} tag - The tag to filter by
 * @returns {Array} Array of blog posts with the specified tag
 */
export function getPostsByTag(tag) {
  const posts = getAllPosts();
  return posts.filter((post) => post.tags && post.tags.includes(tag));
}
