import { agentDiscovery } from "@/lib/agent-discovery";
import { siteOrigin } from "@/lib/seo-config";

export function GET() {
  const endpoint = agentDiscovery(siteOrigin())["agent:endpoint"];
  return new Response(`# Site search for agents\n\nSend a GET request to \`${endpoint}\`, replacing \`{query}\` with a URL-encoded keyword or short question.\n\nThe response is Markdown with up to eight matching published pages, article excerpts and project stories. Each result links to its HTML source. Search uses keyword matching; it does not generate an answer or imply semantic relevance. Empty or overlong queries return HTTP 400.\n`,
    { headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex, follow" } });
}
