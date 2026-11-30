import { writeFileSync } from "node:fs";
import { publishedCaseStudies } from "../src/content/case-studies";
import { searchCorpus } from "../src/lib/agent-search";
import { publishedArticles } from "../src/lib/journal";
import { seoConfiguration } from "../src/lib/seo-config";

// Bundle public search content with the server route. Runtime functions need no
// access to the repository's Markdown files or working directory.
const origin = seoConfiguration(process.env).origin;
const documents = searchCorpus(publishedArticles(), publishedCaseStudies, origin).map(document => ({
  ...document,
  url: new URL(document.url).pathname,
  body: document.body.replaceAll(origin, ""),
}));
writeFileSync("src/content/search-index.json", `${JSON.stringify(documents)}\n`);
