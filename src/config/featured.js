import { site } from "./site";

/**
 * Featured projects, in display order. Home and /projects both read this list.
 *
 * The blurbs are the owner's: what it is, why it exists, one thing learned. `stack` is
 * the owner's to confirm.
 *
 * Optional per entry:
 *  - `owner`: the GitHub account that owns a collaborated repo. Defaults to the site
 *    owner, so only repos owned by someone else need it.
 *  - `status`: a short word such as "Active" or "Archived". It is left unset because
 *    only the owner knows it; the row shows it when present.
 */
export const featured = [
  {
    name: "vm-simulator",
    owner: "Axyz7",
    blurb: "Course project: a 16-bit virtual machine in C and a two-pass assembler in C++, built from scratch as a complete write-assemble-run toolchain.",
    stack: ["C", "C++"],
  },
  {
    name: "health-centre-rfid",
    blurb: "Course project: aims to replace the handwritten health centre register at our institute: students tap an RFID ID card, staff log the issue and remedy. With admin reports, audit log, FHIR exports for individuals and all visits.",
    stack: ["PostgreSQL", "Mongo"],
  },
];

/** GitHub URL for a repo, defaulting to the site owner's account. */
export const repoUrl = (name, owner = site.githubUsername) => `https://github.com/${owner}/${name}`;
