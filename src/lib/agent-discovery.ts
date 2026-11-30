export const agentInstructions = "Search published pages with keywords or a short question. Results contain matching excerpts and source links in Markdown.";

export function agentDiscovery(origin: string) {
  return {
    "agent:instructions": agentInstructions,
    "agent:endpoint": new URL("/.well-known/search?q={query}", origin).href,
    "agent:method": "GET",
    "agent:documentation": new URL("/.well-known/search/docs", origin).href,
  };
}

export function agentMarkdownFrontmatter(origin: string) {
  const discovery = agentDiscovery(origin);
  return ["---", "agent:",
    `  instructions: ${JSON.stringify(discovery["agent:instructions"])}`,
    `  endpoint: ${JSON.stringify(discovery["agent:endpoint"])}`,
    `  method: ${JSON.stringify(discovery["agent:method"])}`,
    `  documentation: ${JSON.stringify(discovery["agent:documentation"])}`,
    "---", ""].join("\n");
}
