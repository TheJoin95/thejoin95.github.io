import { expect, test } from "bun:test";
import { GET as siteProfile } from "@/app/.well-known/site-profile/route";
import { homeStructuredData } from "@/content/home";
import { homepageDiscoveryLinks } from "@/lib/discovery-links";

test("the homepage advertises real machine-readable resources with registered link relations", async () => {
  expect(homepageDiscoveryLinks).toBe('</.well-known/site-profile>; rel="describedby"; type="application/ld+json", </rss.xml>; rel="alternate"; type="application/rss+xml", </.well-known/search/docs>; rel="service-doc"; type="text/markdown"');
  const response = siteProfile();
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("application/ld+json");
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
  expect(await response.json()).toEqual(homeStructuredData("https://example.com"));
});
