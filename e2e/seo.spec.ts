import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import slugs from "../src/content/journal-routes.json";
const pages = ["/", "/work", "/about", "/blog", "/play", "/lab", "/privacy"];
const article = "/blog/2019-12-21-microfrontend-from-00-to-20s";

test("homepage Link header discovers a real JSON-LD profile and RSS feed", async ({ request }) => {
  const home = await request.get("/");
  const link = home.headers()["link"];
  expect(link).toContain('</.well-known/site-profile>; rel="describedby"; type="application/ld+json"');
  expect(link).toContain('</rss.xml>; rel="alternate"; type="application/rss+xml"');
  const profile = await request.get("/.well-known/site-profile");
  expect(profile.status()).toBe(200);
  expect(profile.headers()["content-type"]).toContain("application/ld+json");
  expect(profile.headers()["x-robots-tag"]).toContain("noindex");
  const data = await profile.json();
  expect(data["@graph"].some((entry: { "@type": string }) => entry["@type"] === "WebSite")).toBe(true);
});

test("Accept negotiation serves Markdown on canonical content URLs while browsers receive HTML", async ({ request }) => {
  for (const path of [...pages, article, "/work/imagegonord"]) {
    const markdown = await request.get(path, { headers: { Accept: "text/markdown" } });
    expect(markdown.status()).toBe(200);
    expect(markdown.headers()["content-type"]).toContain("text/markdown");
    expect(markdown.headers()["vary"]).toContain("Accept");
    expect(await markdown.text()).toContain(`Canonical: http://127.0.0.1:3109${path}`);
    const html = await request.get(path, { headers: { Accept: "text/html" } });
    expect(html.headers()["content-type"]).toContain("text/html");
  }
  expect((await request.get("/opengraph-image", { headers: { Accept: "text/markdown" } })).headers()["content-type"]).toContain("image/png");
});

test("agent search is advertised in HTML and Markdown and returns sourced Markdown results", async ({ page, request }) => {
  for (const path of ["/", "/blog/2019-12-21-microfrontend-from-00-to-20s", "/work/imagegonord"]) {
    await page.goto(path);
    await expect(page.locator('head meta[name="agent:endpoint"]')).toHaveAttribute("content", "http://127.0.0.1:3109/.well-known/search?q={query}");
    await expect(page.locator('head meta[name="agent:method"]')).toHaveAttribute("content", "GET");
    await expect(page.locator('head meta[name="agent:instructions"]')).toHaveAttribute("content", /Search published pages/);
    await expect(page.locator('head meta[name="agent:documentation"]')).toHaveAttribute("content", "http://127.0.0.1:3109/.well-known/search/docs");
    const markdown = await request.get(path, { headers: { Accept: "text/markdown" } });
    expect(await markdown.text()).toContain('endpoint: "http://127.0.0.1:3109/.well-known/search?q={query}"');
  }
  const search = await request.get("/.well-known/search?q=chromatique%20palette");
  expect(search.status()).toBe(200);
  expect(search.headers()["content-type"]).toContain("text/markdown");
  expect(await search.text()).toContain("# Search results for: \"chromatique palette\"");
  expect((await request.get("/.well-known/search?q=")).status()).toBe(400);
  expect((await request.get("/.well-known/search/docs")).headers()["content-type"]).toContain("text/markdown");
});

test("the branded favicon and home-screen icon are advertised and served", async ({ page, request }) => {
  await page.goto("/");
  const favicon = page.locator('head link[rel="icon"]');
  const appleIcon = page.locator('head link[rel="apple-touch-icon"]');
  await expect(favicon).toHaveAttribute("href", /^\/favicon\.ico(?:\?|$)/);
  await expect(appleIcon).toHaveAttribute("sizes", "180x180");
  const icon = await request.get((await favicon.getAttribute("href"))!);
  expect(icon.ok()).toBe(true);
  expect(icon.headers()["content-type"]).toMatch(/^image\/(x-icon|vnd.microsoft.icon)/);
  const bytes = await icon.body();
  expect(bytes.equals(readFileSync("src/app/favicon.ico"))).toBe(true);
  expect(bytes.readUInt16LE(4)).toBe(3);
  expect([bytes[6], bytes[22], bytes[38]]).toEqual([16, 32, 48]);
  const touch = await request.get((await appleIcon.getAttribute("href"))!);
  expect(touch.ok()).toBe(true);
  expect(touch.headers()["content-type"]).toContain("image/png");
  expect((await touch.body()).equals(readFileSync("src/app/apple-icon.png"))).toBe(true);
});

test("all public pages serve consistent metadata, noindex and social PNGs to crawlers without JavaScript", async ({ browser, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of [...pages, article]) {
    const response = await page.goto(`http://127.0.0.1:3109${path}`);
    expect(response!.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    expect(new URL((await page.locator('link[rel="canonical"]').getAttribute("href"))!).href).toBe(`http://127.0.0.1:3109${path}`);
    expect(new URL((await page.locator('meta[property="og:url"]').getAttribute("content"))!).href).toBe(`http://127.0.0.1:3109${path}`);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", path === article ? "article" : "website");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
    await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute("content", "image/png");
    const image = path === article ? `http://127.0.0.1:3109${article}/share` : "http://127.0.0.1:3109/opengraph-image";
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", image);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", image);
    expect(await page.locator('meta[property="og:image:alt"]').getAttribute("content")).toBeTruthy();
    await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute("href", "http://127.0.0.1:3109/rss.xml");
    const png = await request.get(image!);
    expect(png.status()).toBe(200); expect(png.headers()["content-type"]).toContain("image/png");
    const bytes = await png.body(); expect(bytes.readUInt32BE(16)).toBe(1200); expect(bytes.readUInt32BE(20)).toBe(630);
  }
  for (const userAgent of ["Twitterbot", "facebookexternalhit/1.1", "Googlebot", "OAI-SearchBot", "PerplexityBot"]) {
    const response = await request.get(article, { headers: { "User-Agent": userAgent } });
    const html = await response.text();
    expect(html).toContain('property="og:url"'); expect(html).toContain('application/ld+json');
    expect(html).toContain("Micro Frontends"); expect(response.headers()["x-robots-tag"]).toContain("noindex");
    expect(html).toContain("Cite this article");
    expect(html).toContain(`href="http://127.0.0.1:3109${article}"`);
  }
  await context.close();
});
test("RSS parses as XML, contains all public articles and prelaunch sitemap stays empty", async ({ page, request }) => {
  const rss = await request.get("/rss.xml");
  expect(rss.headers()["content-type"]).toContain("application/rss+xml");
  expect(rss.headers()["x-robots-tag"]).toContain("noindex");
  const parsed = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    return { errors: doc.querySelectorAll("parsererror").length, links: [...doc.querySelectorAll("item > link")].map(item => item.textContent), dates: [...doc.querySelectorAll("item > pubDate")].map(item => item.textContent) };
  }, await rss.text());
  expect(parsed.errors).toBe(0); expect(parsed.links).toHaveLength(slugs.length);
  expect(parsed.links.every(link => link?.startsWith("http://127.0.0.1:3109/blog/"))).toBe(true);
  expect(parsed.dates.every(date => Number.isFinite(Date.parse(date!)))).toBe(true);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200); expect(await sitemap.text()).not.toContain("<loc>");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Allow: /"); expect(await robots.text()).not.toContain("Sitemap:");
  await page.goto("/blog"); await expect(page.getByRole("link", { name: "Subscribe via RSS" })).toHaveAttribute("href", "/rss.xml");
  for (const path of ["/newsletter/confirmed", "/missing-page", "/articles/2017-02-16-how-to-backup-all-collections-from-mongodb-on-raspberry.md"]) {
    expect((await request.get(path)).headers()["x-robots-tag"]).toContain("noindex");
  }
});
test("long-form pages expose Markdown alternates while HTML remains canonical", async ({ page, request }) => {
  for (const path of [article, "/work/imagegonord"]) {
    await page.goto(path);
    await expect(page.locator('head link[rel="alternate"][type="text/markdown"]')).toHaveAttribute("href", `http://127.0.0.1:3109${path}/markdown`);
    await expect(page.getByRole("link", { name: "Read as Markdown" })).toHaveAttribute("href", `${path}/markdown`);
    const markdown = await request.get(`${path}/markdown`);
    expect(markdown.status()).toBe(200);
    expect(markdown.headers()["content-type"]).toContain("text/markdown");
    expect(markdown.headers()["x-robots-tag"]).toContain("noindex");
    expect(markdown.headers()["link"]).toBe(`<http://127.0.0.1:3109${path}>; rel="canonical"`);
    expect(await markdown.text()).toContain(`Canonical: http://127.0.0.1:3109${path}`);
  }
});
test("three specific project cards and the missing-project fallback return real PNGs", async ({ request, page }) => {
  const defaultCard = await request.get("/opengraph-image");
  expect(defaultCard.ok()).toBe(true);
  const defaultBytes = await defaultCard.body();
  for (const id of ["imagegonord", "supermarket", "chromatique", "missing-project"]) {
    const response = await request.get(`/share/projects/${id}`);
    expect(response.status()).toBe(200); expect(response.headers()["content-type"]).toContain("image/png");
    const bytes = await response.body(); expect(bytes.readUInt32BE(16)).toBe(1200); expect(bytes.readUInt32BE(20)).toBe(630);
    expect(bytes.equals(defaultBytes)).toBe(id === "missing-project");
    writeFileSync(`/tmp/mic25-share-${id}.png`, bytes);
  }
  await page.goto("/work");
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(schema.hasPart).toHaveLength(3);
  for (const project of schema.hasPart) expect(project.image).toMatch(/^http:\/\/127.0.0.1:3109\/share\/projects\//);
});
