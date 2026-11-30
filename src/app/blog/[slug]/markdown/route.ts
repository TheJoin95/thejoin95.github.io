import { findArticle, publishedArticles } from "@/lib/journal-server";
import { articleMarkdown, markdownResponse } from "@/lib/markdown";
import { siteOrigin } from "@/lib/seo-config";

export async function generateStaticParams() { return (await publishedArticles()).map(({ slug }) => ({ slug })); }
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const article = await findArticle((await params).slug);
  if (!article) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  const canonical = new URL(`/blog/${article.slug}`, siteOrigin()).href;
  return markdownResponse(articleMarkdown(article, siteOrigin()), canonical);
}
