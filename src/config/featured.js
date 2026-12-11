import { site } from "./site";

/**
 * Featured projects, in display order. Home and /projects both read this list.
 *
 * The blurbs are the owner's to write: what it is, why it exists, one thing learned.
 * Until then they are visible TODO(owner) placeholders. Nothing here is guessed:
 * `stack` is read from this repo's package.json (website) and from the plan's own
 * example (c-problems); confirm both when writing the blurbs.
 *
 * Optional per entry: `status`, a short word such as "Active" or "Archived". It is
 * left unset because only the owner knows it; the row shows it when present.
 */
export const featured = [
  {
    name: "website",
    blurb: "TODO(owner): what it is, why it exists, one thing I learned.",
    stack: ["React"],
  },
  {
    name: "c-problems",
    blurb: "It's a rough collection of programs I wrote while learning C for the first time, learned a quite bit while making this, now C is the language I feel comfortable in.",
    stack: ["C"],
  },
];

export const featuredNames = featured.map((project) => project.name);

/** GitHub URL for a repo of the site owner. */
export const repoUrl = (name) => `https://github.com/${site.githubUsername}/${name}`;
