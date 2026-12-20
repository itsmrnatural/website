export const site = {
  name: "Natural",
  realName: "Dhananjay Rajput",
  firstName: "Dhananjay",
  handle: "itsmrnatural",
  url: "https://itsmrnatural.vercel.app",
  titleTemplate: (title) => (title ? `${title} · Natural` : "Natural"),
  description: "Student, programmer, and severe coffee addict.",
  email: "itsmrnatural[at]duck[dot]com",
  githubUsername: "itsmrnatural",
  ogImage: "https://itsmrnatural.vercel.app/og.png",
  nav: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "About Me", href: "/aboutme" },
    { label: "Blog", href: "/blog" },
    { label: "TIL", href: "/til" },
  ],
  socials: [
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/itsmrnatural",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://linkedin.com/in/imdhananjay",
    },
    {
      id: "discord",
      label: "Discord",
      href: "https://discord.com/users/624572769484668938",
    },
    // {
    //   id: "lastfm",
    //   label: "Last.fm",
    //   href: "https://last.fm/user/itsmrnatural",
    // },
    {
      id: "leetcode",
      label: "LeetCode",
      href: "https://leetcode.com/u/dhhananjays/",
    },
    {
      id: "source",
      label: "Source",
      href: "https://github.com/itsmrnatural/website",
    },
  ],
  signOff: "Thanks for stopping by, nerd.",
  license: {
    name: "ISC",
    url: "https://github.com/itsmrnatural/website/blob/main/LICENSE",
  },
  gpg: {
    fingerprint: "92eA 052e 2457 66b4 d849 4d5b 3d28 0550 b702 cbb9",
    // The key file served from /public (the download link).
    keyPath: "/public-key.asc",
    compactFingerprint: "92EA052E245766B4D8494D5B3D280550B702CBB9",
    keyUrl: "https://raw.githubusercontent.com/itsmrnatural/itsmrnatural/main/public-key.asc",
    keyserver: "keys.openpgp.org",
    keyserverUrl:
      "https://keys.openpgp.org/search?q=92EA052E245766B4D8494D5B3D280550B702CBB9",
  },
};

/** Discord snowflake, read from the profile URL so there is one source of truth. */
export const discordUserId = site.socials
  .find((social) => social.id === "discord")
  ?.href.split("/")
  .filter(Boolean)
  .pop();
