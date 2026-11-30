import type { CaseStudy } from "@/content/case-studies";
import { caseStudyPath } from "@/content/case-studies";
import type { JournalArticle } from "./journal";
import { visibleArticles } from "./journal";
import { publicPages } from "./seo";
import { homeMarkdown } from "./home-markdown";
import { pageMarkdown } from "./page-markdown";
import { articleMarkdown, projectMarkdown } from "./markdown";

import type { SearchDocument } from "./agent-search-runtime";
export { searchSite, searchResultsMarkdown } from "./agent-search-runtime";
const titles: Record<string, string> = { "/": "Miki Lombardi", "/work": "Selected work", "/blog": "Journal", "/about": "About Miki Lombardi", "/play": "Play", "/lab": "Lab", "/privacy": "Privacy policy" };

export function searchCorpus(articles: JournalArticle[], stories: readonly CaseStudy[], origin: string, now = new Date()): SearchDocument[] {
  const pages = publicPages.map(path => ({ title: titles[path], url: new URL(path, origin).href,
    description: path === "/" ? "Software engineering, open source and writing by Miki Lombardi." : titles[path],
    body: path === "/" ? homeMarkdown(origin) : pageMarkdown(path.slice(1), origin) || "", kind: "Page" }));
  const writing = visibleArticles(articles, now).map(article => ({ title: article.title, url: new URL(`/blog/${article.slug}`, origin).href,
    description: `${article.description} ${article.tags.join(" ")}`, body: articleMarkdown(article, origin), kind: "Article", date: article.date }));
  const projects = stories.filter(story => story.published).map(story => ({ title: story.project.title, url: new URL(caseStudyPath(story.project), origin).href,
    description: `${story.introduction} ${story.project.contribution}`, body: projectMarkdown(story, origin), kind: "Project story" }));
  return [...pages, ...writing, ...projects];
}
