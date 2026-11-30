import type { NextConfig } from "next";
import { seoConfiguration } from "./src/lib/seo-config";
import { homepageDiscoveryLinks } from "./src/lib/discovery-links";
const seo = seoConfiguration(process.env);

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SITE_URL: seo.origin, PORTFOLIO_INDEXABLE: String(seo.indexable) },
  images: {
    qualities: [70, 75],
    // Match the full-width stage at 1440px and its 1600px cap on 2× screens.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2880, 3200, 3840],
  },
  async redirects() {
    return [
      { source: "/experience", destination: "/play", permanent: true },
      { source: "/whoami", destination: "/about", permanent: true },
    ];
  },
  async headers() {
    return [
      ...(!seo.indexable ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] }] : []),
      { source: "/", headers: [{ key: "Link", value: homepageDiscoveryLinks }] },
      { source: "/media/previews/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
      { source: "/articles/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/rss.xml", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
