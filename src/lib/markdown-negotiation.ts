import { articleMarkdownPath, projectMarkdownPath } from "./markdown-paths";

export function acceptsMarkdown(accept: string | null) {
  if (!accept) return false;
  const markdown = accept.split(",").map(item => item.trim()).find(item => /^text\/markdown(?:\s*;|$)/i.test(item));
  if (!markdown) return false;
  const quality = /(?:^|;)\s*q\s*=\s*([\d.]+)/i.exec(markdown)?.[1];
  return quality === undefined || (Number(quality) > 0 && Number(quality) <= 1);
}

export function negotiatedMarkdownPath(pathname: string) {
  if (pathname === "/") return "/markdown";
  if (["work", "blog", "about", "play", "lab", "privacy"].some(page => pathname === `/${page}`)) return `/markdown${pathname}`;
  const article = /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pathname);
  if (article) return articleMarkdownPath(article[1]);
  const project = /^\/work\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pathname);
  if (project) return projectMarkdownPath(project[1]);
  return undefined;
}
