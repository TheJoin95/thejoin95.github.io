import { publishedCaseStudies } from "@/content/case-studies";
import { publishedArticles } from "@/lib/journal-server";
import { searchCorpus, searchResultsMarkdown } from "@/lib/agent-search";
import { siteOrigin } from "@/lib/seo-config";

const headers = { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex, follow", "Cache-Control": "no-store" };
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  if (!q || q.length > 160) return new Response("# Search request error\n\nProvide a `q` query of 1–160 characters.\n", { status: 400, headers });
  const documents = searchCorpus(await publishedArticles(), publishedCaseStudies, siteOrigin());
  return new Response(searchResultsMarkdown(q, documents), { headers });
}
