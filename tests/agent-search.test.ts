import { expect, test } from "bun:test";
import { GET as searchGET } from "@/app/.well-known/search/route";
import { GET as docsGET } from "@/app/.well-known/search/docs/route";
import { agentDiscovery, agentMarkdownFrontmatter } from "@/lib/agent-discovery";
import { searchCorpus, searchResultsMarkdown, searchSite } from "@/lib/agent-search";
import { publishedArticles } from "@/lib/journal";
import { publishedCaseStudies } from "@/content/case-studies";
import searchIndex from "@/content/search-index.json";
import { siteOrigin } from "@/lib/seo-config";

const origin = "https://example.com";

test("agent discovery metadata and Markdown front matter describe the local GET endpoint", () => {
  const discovery = agentDiscovery(origin);
  expect(discovery["agent:endpoint"]).toBe(`${origin}/.well-known/search?q={query}`);
  expect(discovery["agent:method"]).toBe("GET");
  expect(discovery["agent:documentation"]).toBe(`${origin}/.well-known/search/docs`);
  expect(agentMarkdownFrontmatter(origin)).toContain(`endpoint: "${origin}/.well-known/search?q={query}"`);
  const docs = docsGET();
  expect(docs.headers.get("content-type")).toContain("text/markdown");
  expect(docs.status).toBe(200);
});

test("search ranks published source pages, covers static and project content, and hides drafts", () => {
  const articles = publishedArticles();
  const documents = searchCorpus([...articles, { ...articles[0], slug: "private-draft", draft: true }, { ...articles[0], slug: "future-post", date: "2999-01-01" }], publishedCaseStudies, origin);
  expect(documents.some(document => document.url.endsWith("/private-draft") || document.url.endsWith("/future-post"))).toBe(false);
  expect(documents.some(document => document.url.endsWith("/privacy"))).toBe(true);
  expect(searchSite("Chromatique palette", documents)[0].document.url).toBe(`${origin}/work/chromatique`);
  expect(searchSite("Micro Frontends", documents).some(result => result.document.url.includes("microfrontend-from-00-to-20s"))).toBe(true);
  expect(searchSite("unsubscribe", documents).some(result => result.document.url === `${origin}/privacy`)).toBe(true);
  const response = searchResultsMarkdown("<script>bad</script> Chromatique", documents);
  expect(response).toStartWith('# Search results for: "\\<script\\>bad\\</script\\> Chromatique"');
  expect(response).toContain(`${origin}/work/chromatique`);
  expect(searchResultsMarkdown("xyznomatchterm", documents)).toContain("No matching public pages");
});

test("generated search index preserves every published page and story", () => {
  const expected = searchCorpus(publishedArticles(), publishedCaseStudies, siteOrigin());
  expect(new Set(searchIndex.map(document => document.url))).toEqual(new Set(expected.map(document => new URL(document.url).pathname)));
  expect(searchIndex.some(document => document.url.endsWith("/privacy") && document.body.includes("unsubscribe"))).toBe(true);
  expect(searchIndex.some(document => document.url.includes("microfrontend-from-00-to-20s"))).toBe(true);
});

test("search route returns Markdown results and clear Markdown errors", async () => {
  const response = await searchGET(new Request(`${origin}/.well-known/search?q=supermarket%20redis`));
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/markdown");
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
  expect(response.headers.get("cache-control")).toBe("no-store");
  const body = await response.text();
  expect(body).toStartWith('# Search results for: "supermarket redis"');
  expect(body).toContain(`${siteOrigin()}/work/supermarket`);
  for (const q of ["", "x".repeat(161)]) {
    const invalid = await searchGET(new Request(`${origin}/.well-known/search?q=${q}`));
    expect(invalid.status).toBe(400);
    expect(invalid.headers.get("content-type")).toContain("text/markdown");
    expect(await invalid.text()).toContain("Search request error");
  }
});
