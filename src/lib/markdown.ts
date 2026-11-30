import type { CaseStudy } from "@/content/case-studies";
import { caseStudyPath } from "@/content/case-studies";
import { preparedReadingMarkdown, type JournalArticle } from "./journal";
import { agentMarkdownFrontmatter } from "./agent-discovery";

export function markdownResponse(body: string, canonicalUrl: string) {
  return new Response(`${agentMarkdownFrontmatter(new URL(canonicalUrl).origin)}\n${body}`, { headers: {
    "Content-Type": "text/markdown; charset=utf-8",
    "X-Robots-Tag": "noindex, follow",
    Vary: "Accept",
    Link: `<${canonicalUrl}>; rel="canonical"`,
  } });
}

export function articleMarkdown(article: JournalArticle, origin: string) {
  const canonical = new URL(`/blog/${article.slug}`, origin).href;
  const body = preparedReadingMarkdown(article.body, article.archival).trim().replace(/^# [^\n]+\n+/, "").trim();
  return [`# ${article.title}`, "", article.description, "", `By Miki Lombardi · Published ${article.date}${article.updated ? ` · Updated ${article.updated}` : ""}`,
    `Canonical: ${canonical}`, "", body, ""].join("\n");
}

export function projectMarkdown(story: CaseStudy, origin: string) {
  const canonical = new URL(caseStudyPath(story.project), origin).href;
  const sections = story.sections.flatMap(section => [
    `## ${section.title}`, "", ...section.paragraphs.flatMap(paragraph => [paragraph, ""]),
    ...(section.code ? ["```", section.code, "```", ""] : []),
    ...(section.links?.map(link => `- [${link.label}](${new URL(link.href, origin).href})`) ?? []), "",
  ]);
  return [`# ${story.project.title}`, "", story.introduction, "", "By Miki Lombardi", `Canonical: ${canonical}`, "",
    `Status: ${story.project.status || "Open-source project"}`, "", `My contribution: ${story.project.contribution}`, "",
    `Project context: ${story.team}`, "", ...sections].join("\n");
}
