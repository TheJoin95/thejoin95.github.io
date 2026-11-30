import { pageMarkdown } from "@/lib/page-markdown";
import { markdownResponse } from "@/lib/markdown";
import { siteOrigin } from "@/lib/seo-config";
import { archiveCanonical, archiveView } from "@/lib/journal-archive";
import { publishedArticles } from "@/lib/journal-server";

export function generateStaticParams() { return ["work", "blog", "about", "play", "lab", "privacy"].map(page => ({ page })); }
export async function GET(request: Request, { params }: { params: Promise<{ page: string }> }) {
  const page = (await params).page;
  const origin = siteOrigin();
  const searchParams = new URL(request.url).searchParams;
  const markdown = pageMarkdown(page, origin, searchParams);
  if (!markdown) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  const path = page === "blog" ? archiveCanonical(archiveView(await publishedArticles(), Object.fromEntries(searchParams))) : `/${page}`;
  return markdownResponse(markdown, new URL(path, origin).href);
}
