/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx"],
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  // Vercel serves /_vercel/insights and /_vercel/speed-insights; anywhere else those
  // paths 404. Inline the deployment flag so local builds skip the scripts entirely
  // instead of logging a console error on every page.
  env: {
    NEXT_PUBLIC_ON_VERCEL: process.env.VERCEL ? "1" : "",
  },
};

export default nextConfig;
