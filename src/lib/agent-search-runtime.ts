export type SearchDocument = { title: string; url: string; description: string; body: string; kind: string; date?: string };
const stopWords = new Set(["a", "an", "and", "are", "at", "by", "do", "for", "from", "how", "i", "in", "is", "it", "me", "my", "of", "on", "or", "the", "to", "was", "what", "when", "where", "who", "with"]);
const normalized = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const escapeMarkdown = (value: string) => value.replace(/\\/g, "\\\\").replace(/([`*_\[\]<>])/g, "\\$1").replace(/[\r\n]+/g, " ");
const plain = (value: string) => value.replace(/```[\s\S]*?```/g, " ").replace(/<[^>]*>/g, " ")
  .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[#*`]/g, " ").replace(/\s+/g, " ").trim();

export function searchSite(query: string, documents: readonly SearchDocument[], limit = 8) {
  const terms = [...new Set((normalized(query).match(/[\p{L}\p{N}]+/gu) || []).filter(term => term.length > 1 && !stopWords.has(term)))];
  if (!terms.length) return [];
  return documents.map(document => {
    const title = normalized(document.title);
    const description = normalized(document.description);
    const body = plain(document.body);
    const searchable = normalized(body);
    const score = terms.reduce((total, term) => total + (title.includes(term) ? 12 : 0) + (description.includes(term) ? 5 : 0) + (searchable.includes(term) ? 1 : 0), 0);
    if (!score) return null;
    const index = Math.min(...terms.map(term => searchable.indexOf(term)).filter(position => position >= 0));
    const start = Number.isFinite(index) ? Math.max(0, index - 80) : 0;
    const excerpt = `${start ? "…" : ""}${body.slice(start, start + 300)}${start + 300 < body.length ? "…" : ""}`;
    return { document, score, excerpt };
  }).filter((result): result is NonNullable<typeof result> => result !== null)
    .sort((a, b) => b.score - a.score || a.document.title.localeCompare(b.document.title)).slice(0, limit);
}

export function searchResultsMarkdown(query: string, documents: readonly SearchDocument[]) {
  const results = searchSite(query, documents);
  const lines = [`# Search results for: "${escapeMarkdown(query)}"`, "", `${results.length} result${results.length === 1 ? "" : "s"} from published pages.`, ""];
  if (!results.length) return [...lines, "No matching public pages. Try a more specific term or browse the Journal and Work pages.", ""].join("\n");
  for (const { document, excerpt } of results) lines.push(`## [${escapeMarkdown(document.title)}](${document.url})`, "",
    `${document.kind}${document.date ? ` · Published ${document.date}` : ""}`, "", escapeMarkdown(excerpt), "");
  return lines.join("\n");
}
