import { caseStudyPath, findCaseStudy, publishedCaseStudies } from "@/content/case-studies";
import { markdownResponse, projectMarkdown } from "@/lib/markdown";
import { siteOrigin } from "@/lib/seo-config";

export function generateStaticParams() { return publishedCaseStudies.map(({ project }) => ({ slug: project.id })); }
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const story = findCaseStudy((await params).slug);
  if (!story) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  const canonical = new URL(caseStudyPath(story.project), siteOrigin()).href;
  return markdownResponse(projectMarkdown(story, siteOrigin()), canonical);
}
