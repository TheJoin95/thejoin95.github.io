import { homeMarkdown } from "@/lib/home-markdown";
import { markdownResponse } from "@/lib/markdown";
import { siteOrigin } from "@/lib/seo-config";

export function GET() {
  const origin = siteOrigin();
  return markdownResponse(homeMarkdown(origin), new URL("/", origin).href);
}
