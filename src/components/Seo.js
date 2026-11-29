import Head from "next/head";
import { useRouter } from "next/router";
import { site } from "../config/site";

/**
 * Builds the title, description, canonical and OG/Twitter tags for a page.
 * Render it once per page in place of a hand-written <Head>.
 *
 * `path` is optional: the canonical URL defaults to the current route, so a page
 * that forgets it never claims to be the homepage.
 */
export default function Seo({
  title,
  description = site.description,
  path,
  image = site.ogImage,
  type = "website",
  noindex = false,
  children,
}) {
  const { asPath } = useRouter();
  const fullTitle = site.titleTemplate(title);
  const pathname = path ?? asPath.split(/[?#]/)[0];
  const canonical =
    !pathname || pathname === "/"
      ? site.url
      : `${site.url}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
  const imageUrl = image?.startsWith("http") ? image : `${site.url}${image}`;

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <link rel="canonical" href={canonical} />
      )}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      {children}
    </Head>
  );
}
