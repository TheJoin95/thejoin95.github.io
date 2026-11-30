import { expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import slugs from "@/content/journal-routes.json";
import { publishedArticles } from "@/lib/journal";
import { acceptsMarkdown, negotiatedMarkdownPath } from "@/lib/markdown-negotiation";
import { GET as homeMarkdown } from "@/app/markdown/route";
import { GET as pageMarkdownGET, generateStaticParams as pageMarkdownParams } from "@/app/markdown/[page]/route";
test("the build route inventory admits published articles and rejects unknown/private routes before streaming", () => {
  expect(slugs).toEqual(publishedArticles().map(article => article.slug));
  expect(proxy(new NextRequest(`https://example.com/blog/${slugs[0]}`)).status).toBe(200);
  for (const slug of ["missing", "draft", "future"]) {
    const response = proxy(new NextRequest(`https://example.com/blog/${slug}`));
    expect(response.status).toBe(404);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
  }
});
test("the preserved supermarket alias redirects before the unpublished route guard", () => {
  const oldPath = "/blog/2021-04-16-covid19-supermarket-waiting-times-2020-recap";
  const newPath = "/blog/2021-04-17-covid19-supermarket-waiting-times-2020-recap";
  const response = proxy(new NextRequest(`https://preview.netlify.app${oldPath}?source=legacy`));
  expect(response.status).toBe(308);
  expect(response.headers.get("Location")).toBe(`https://preview.netlify.app${newPath}?source=legacy`);
  expect(response.headers.get("X-Robots-Tag")).toBe("noindex, follow");
  expect(proxy(new NextRequest(`https://example.com${newPath}`)).status).toBe(200);
  expect(proxy(new NextRequest(`https://example.com${oldPath}/share`)).status).toBe(404);
});
test("indexing headers follow the build decision and canonical host, independently of article visibility", () => {
  const previous = process.env.PORTFOLIO_INDEXABLE;
  try {
    process.env.PORTFOLIO_INDEXABLE = "false";
    expect(proxy(new NextRequest("https://example.com/about")).headers.get("X-Robots-Tag")).toBe("noindex, follow");
    process.env.PORTFOLIO_INDEXABLE = "true";
    expect(proxy(new NextRequest("https://example.com/about")).headers.get("X-Robots-Tag")).toBeNull();
    expect(proxy(new NextRequest("http://localhost/about", { headers: { Host: "example.com" } })).headers.get("X-Robots-Tag")).toBeNull();
    expect(proxy(new NextRequest("https://preview.netlify.app/about")).headers.get("X-Robots-Tag")).toBe("noindex, follow");
  } finally { process.env.PORTFOLIO_INDEXABLE = previous; }
});
test("explicit Markdown requests rewrite canonical public pages", async () => {
  expect(acceptsMarkdown(null)).toBe(false);
  expect(acceptsMarkdown("text/html, application/xhtml+xml")).toBe(false);
  expect(acceptsMarkdown("text/markdown;q=0")).toBe(false);
  expect(acceptsMarkdown("text/markdown, text/html;q=0.5")).toBe(true);
  expect(negotiatedMarkdownPath("/missing")).toBeUndefined();
  for (const [path, target] of [["/", "/markdown"], ...pageMarkdownParams().map(({ page }) => [`/${page}`, `/markdown/${page}`]), [`/blog/${slugs[0]}`, `/blog/${slugs[0]}/markdown`], ["/work/imagegonord", "/work/imagegonord/markdown"]]) {
    const markdown = proxy(new NextRequest(`https://example.com${path}`, { headers: { Accept: "text/markdown" } }));
    expect(markdown.headers.get("x-middleware-rewrite")).toBe(`https://example.com${target}`);
    expect(markdown.headers.get("vary")).toBe("Accept");
    expect(proxy(new NextRequest(`https://example.com${path}`, { headers: { Accept: "text/html" } })).headers.get("x-middleware-rewrite")).toBeNull();
  }
  expect(proxy(new NextRequest("https://example.com/blog/unknown", { headers: { Accept: "text/markdown" } })).status).toBe(404);
  const response = homeMarkdown();
  expect(response.headers.get("content-type")).toContain("text/markdown");
  expect(response.headers.get("vary")).toBe("Accept");
  expect(response.headers.get("link")).toBe('<https://example.com/>; rel="canonical"');
  const body = await response.text();
  expect(body).toContain("# Miki Lombardi");
  expect(body).toContain("## Selected work");
  expect(body).toContain("https://example.com/blog/2019-12-21-microfrontend-from-00-to-20s");
  for (const { page } of pageMarkdownParams()) {
    const response = await pageMarkdownGET(new Request(`https://example.com/${page}`), { params: Promise.resolve({ page }) });
    expect(response.headers.get("content-type")).toContain("text/markdown");
    expect(response.headers.get("vary")).toBe("Accept");
    expect(await response.text()).toContain(`Canonical: https://example.com/${page}`);
  }
  const secondPage = proxy(new NextRequest("https://example.com/blog?page=2", { headers: { Accept: "text/markdown" } }));
  expect(secondPage.headers.get("x-middleware-rewrite")).toBe("https://example.com/markdown/blog?page=2");
  const paged = await pageMarkdownGET(new Request("https://example.com/markdown/blog?page=2"), { params: Promise.resolve({ page: "blog" }) });
  expect(paged.headers.get("link")).toBe('<https://example.com/blog?page=2>; rel="canonical"');
  expect(await paged.text()).toContain("Page 2 of");
  expect((await pageMarkdownGET(new Request("https://example.com/missing"), { params: Promise.resolve({ page: "missing" }) })).status).toBe(404);
});
