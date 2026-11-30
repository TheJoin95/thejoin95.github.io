import { homeStructuredData } from "@/content/home";
import { siteOrigin } from "@/lib/seo-config";

export function GET() {
  return new Response(JSON.stringify(homeStructuredData(siteOrigin())), { headers: {
    "Content-Type": "application/ld+json; charset=utf-8",
    "X-Robots-Tag": "noindex, follow",
  } });
}
