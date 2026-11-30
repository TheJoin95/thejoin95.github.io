import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { publishedArticles } from "@/lib/journal";
import { articleMarkdown, projectMarkdown } from "@/lib/markdown";
import { publishedCaseStudies } from "@/content/case-studies";
import { articleMetadata } from "@/lib/seo";
import { GET as articleGET, generateStaticParams as articleParams } from "@/app/blog/[slug]/markdown/route";
import { GET as projectGET, generateStaticParams as projectParams } from "@/app/work/[slug]/markdown/route";
import { ReadingTemplate } from "@/components/journal/reader";
import { CaseStudyPage } from "@/components/work/case-study";

const origin = "https://example.com";

test("published articles have readable Markdown with the same canonical title, dates and prepared archival media", async () => {
  expect((await articleParams()).map(item => item.slug)).toEqual(publishedArticles().map(item => item.slug));
  const article = publishedArticles().find(item => item.slug === "2019-12-21-microfrontend-from-00-to-20s")!;
  const markdown = articleMarkdown(article, origin);
  expect(markdown).toStartWith(`# ${article.title}\n`);
  expect(markdown).toContain(`Published ${article.date}`);
  expect(markdown).toContain(`Canonical: ${origin}/blog/${article.slug}`);
  expect(markdown).not.toContain("source.unsplash.com");
  expect(markdown).not.toContain("{% highlight");
  expect(markdown.match(/^# /gm)).toHaveLength(1);
  const response = await articleGET(new Request(origin), { params: Promise.resolve({ slug: article.slug }) });
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/markdown");
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
  expect(response.headers.get("link")).toBe(`<${origin}/blog/${article.slug}>; rel="canonical"`);
  expect((await response.text())).toContain(article.description);
  expect(articleMetadata(article).alternates?.types).toHaveProperty("text/markdown", `${origin}/blog/${article.slug}/markdown`);
  expect(renderToStaticMarkup(<ReadingTemplate article={article} html="" contents={[]} related={[]} />)).toContain(`href="/blog/${article.slug}/markdown"`);
  expect((await articleGET(new Request(origin), { params: Promise.resolve({ slug: "missing" }) })).status).toBe(404);
});

test("project Markdown preserves the published story and evidence links", async () => {
  expect(projectParams().map(item => item.slug)).toEqual(publishedCaseStudies.map(item => item.project.id));
  const story = publishedCaseStudies[0];
  const markdown = projectMarkdown(story, origin);
  expect(markdown).toStartWith(`# ${story.project.title}\n`);
  expect(markdown).toContain(`Canonical: ${origin}/work/${story.project.id}`);
  expect(markdown).toContain(`My contribution: ${story.project.contribution}`);
  for (const section of story.sections) {
    expect(markdown).toContain(`## ${section.title}`);
    for (const paragraph of section.paragraphs) expect(markdown).toContain(paragraph);
    for (const link of section.links ?? []) expect(markdown).toContain(`](${new URL(link.href, origin).href})`);
  }
  const response = await projectGET(new Request(origin), { params: Promise.resolve({ slug: story.project.id }) });
  expect(response.status).toBe(200);
  expect(response.headers.get("link")).toBe(`<${origin}/work/${story.project.id}>; rel="canonical"`);
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
  const body = await response.text();
  expect(body).toContain('agent:\n  instructions:');
  expect(body).toContain('endpoint: "https://example.com/.well-known/search?q={query}"');
  expect(body.endsWith(markdown)).toBe(true);
  expect(renderToStaticMarkup(<CaseStudyPage story={story} />)).toContain(`href="/work/${story.project.id}/markdown"`);
  expect((await projectGET(new Request(origin), { params: Promise.resolve({ slug: "missing" }) })).status).toBe(404);
});
