/**
 * Whether a nav item should be marked current for the given Next.js route pattern
 * (`router.pathname`, e.g. "/blog/[id]"). Sections stay active on their child routes, so
 * a blog post keeps "Blog" marked; "/" matches only itself.
 */
export function isActivePath(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
