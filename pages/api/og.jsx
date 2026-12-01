import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@config/site";
import { formatPostDate, getPostBySlug } from "@lib/mdx";

/*
 * Open Graph image for a blog post: the same flat cover as the post header (first tag, date,
 * title), drawn with Satori through next/og.
 *
 *  - Colours are read from the light tokens in src/styles/globals.css at request time, so
 *    there is no second copy of any hex value here to drift from the design tokens.
 *  - Fonts are static TTF instances of the self-hosted Karla and JetBrains Mono (Satori reads
 *    TTF/OTF/WOFF, not woff2), in src/content/og/ next to their OFL licences.
 *  - It takes only `?slug=`, and everything shown comes from that post's frontmatter. The
 *    route cannot be used to put arbitrary text on an image from this domain.
 */

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_TITLE = 120;

const fontDirectory = path.join(process.cwd(), "src/content/og");
const tokensPath = path.join(process.cwd(), "src/styles/globals.css");

/** "rgb(24 24 27 / 14%)" is valid CSS but not valid Satori; "rgba(24, 24, 27, 0.14)" is. */
export function toSatoriColor(value) {
  const match = value.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/);
  if (!match) return value;
  const [, r, g, b, amount, percent] = match;
  const alpha = amount === undefined ? 1 : percent ? Number(amount) / 100 : Number(amount);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** The light theme's paper, ink and rule tokens, from globals.css. */
export function readColors(css) {
  const block = css.match(/:root,\s*\.light\s*\{([^}]*)\}/)?.[1];
  if (!block) throw new Error("og: could not find the :root token block in globals.css");

  const read = (name) => {
    const value = block.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();
    if (!value) throw new Error(`og: token --${name} not found in globals.css`);
    return toSatoriColor(value);
  };

  return { paper: read("paper"), ink: read("ink"), muted: read("ink-muted"), rule: read("rule") };
}

let assets;
function loadAssets() {
  if (!assets) {
    const font = (file) => fs.readFileSync(path.join(fontDirectory, file));
    assets = {
      colors: readColors(fs.readFileSync(tokensPath, "utf8")),
      fonts: [
        { name: "Karla", data: font("Karla-Bold.ttf"), weight: 700, style: "normal" },
        { name: "Karla", data: font("Karla-Medium.ttf"), weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: font("JetBrainsMono-Regular.ttf"), weight: 400, style: "normal" },
      ],
    };
  }
  return assets;
}

/** Longer titles get a smaller size so they stay within about four lines. */
const titleSize = (title) => (title.length <= 36 ? 88 : title.length <= 72 ? 72 : 58);

const truncate = (text) => (text.length > MAX_TITLE ? `${text.slice(0, MAX_TITLE - 1).trimEnd()}…` : text);

/**
 * The cover. Every element with children is a flex container, as Satori requires.
 * Exported so it can also be drawn in a browser to check the design.
 */
export function OgCard({ title, tag, date, colors }) {
  const host = new URL(site.url).host;
  const meta = [tag, date].filter(Boolean).join(" · ");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 72,
        background: colors.paper,
        color: colors.ink,
        fontFamily: "Karla",
      }}
    >
      <div
        style={{
          display: "flex",
          fontFamily: "JetBrains Mono",
          fontSize: 28,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: colors.muted,
        }}
      >
        {meta}
      </div>

      <div style={{ display: "flex", fontSize: titleSize(title), fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
        {truncate(title)}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 32,
          borderTop: `2px solid ${colors.rule}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 34, fontWeight: 500 }}>{site.name}</div>
        <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 26, color: colors.muted }}>{host}</div>
      </div>
    </div>
  );
}

export default async function handler(req, res) {
  const slug = typeof req.query.slug === "string" ? req.query.slug : "";
  const post = slug ? getPostBySlug(slug) : null;

  if (!post) {
    res.status(404).send("Not found");
    return;
  }

  try {
    const { colors, fonts } = loadAssets();
    const image = new ImageResponse(
      <OgCard title={post.title} tag={post.tags?.[0]} date={formatPostDate(post.date)} colors={colors} />,
      { width: WIDTH, height: HEIGHT, fonts }
    );

    res.setHeader("Content-Type", "image/png");
    // The image only changes with a deploy: let the CDN keep it, and browsers for an hour.
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400");
    res.status(200).end(Buffer.from(await image.arrayBuffer()));
  } catch (error) {
    console.error("og: could not render the image", error);
    res.status(500).send("Could not render the image");
  }
}
