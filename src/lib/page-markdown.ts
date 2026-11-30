import { aboutDescription, selectedTalks } from "@/content/about";
import { sideProjectCaseStudies } from "@/content/work";
import { playDescription, playProjects } from "@/content/play";
import { projectIndex, workDescription } from "@/content/work";
import { publishedArticles } from "./journal";
import { archiveCanonical, archiveHref, archiveView } from "./journal-archive";

const projectLines = (projects: readonly { title: string; summary: string; contribution: string; status: string; href?: string }[], origin: string) =>
  projects.flatMap(project => [
    `## ${project.title}`, "", project.summary, "", `My contribution: ${project.contribution}`, `Status: ${project.status}`,
    ...(project.href ? [`[Explore ${project.title}](${new URL(project.href, origin).href})`] : ["No public link yet."]), "",
  ]);

export function pageMarkdown(page: string, origin: string, searchParams = new URLSearchParams()) {
  const canonical = new URL(`/${page}`, origin).href;
  const intro = (title: string, description: string) => [`# ${title}`, "", description, "", `Canonical: ${canonical}`, ""];
  switch (page) {
    case "work": return [...intro("Selected work", workDescription), ...projectLines(projectIndex, origin)].join("\n");
    case "blog": {
      const view = archiveView(publishedArticles(), Object.fromEntries(searchParams));
      return ["# Journal", "", "Notes from Miki Lombardi on software, architecture, open source and learning by making.", "",
      `Canonical: ${new URL(archiveCanonical(view), origin).href}`, "", "## From the archive", "",
      `${view.total} articles${view.q ? ` matching “${view.q}”` : ""}${view.tag ? ` tagged “${view.tag}”` : ""} · Page ${view.page} of ${view.totalPages}`, "",
      ...view.items.flatMap(article => [
        `### [${article.title}](${new URL(`/blog/${article.slug}`, origin).href})`, "", article.description, "", `Published ${article.date} · ${article.tags.join(", ")}`, "",
      ]),
      ...(view.page > 1 ? [`[Previous page](${new URL(archiveHref({ ...view, page: view.page - 1 }), origin).href})`, ""] : []),
      ...(view.page < view.totalPages ? [`[Next page](${new URL(archiveHref({ ...view, page: view.page + 1 }), origin).href})`, ""] : []),
      `[RSS feed](${new URL("/rss.xml", origin).href})`, ""].join("\n");
    }
    case "about": return [...intro("About Miki Lombardi", aboutDescription),
      "I’m Miki Lombardi, a Senior Software Engineer at Adobe. My work spans software development, architecture and open source. I like learning by building something I can use, then sharing the decisions and lessons behind it.", "",
      "## Software. People. Shared ideas.", "",
      "I’ve worked in product and consultancy teams, including Aperion, Plansoft and Growens, before joining Adobe. I co-founded Schrödinger Hat, where software and community meet.", "",
      "## Selected talks", "", ...selectedTalks.flatMap(talk => [`- [${talk.title}](${talk.href}) — ${talk.event}, ${talk.year}. ${talk.description}`]), "",
      "## Beyond the keyboard", "", "Cycling and photography are two of my other interests. I’m learning to make comic books and will share the process in the Journal.", "",
      `[Explore work](${new URL("/work", origin).href}) · [Explore Play](${new URL("/play", origin).href})`, ""].join("\n");
    case "play": return [...intro("Play", playDescription), "Side projects, community, and experiments.", "",
      ...projectLines(playProjects, origin), "## Learning to make comic books", "", "No drawings are published here yet. I’ll share the process in the Journal as it takes shape.", ""].join("\n");
    case "lab": return [...intro("Lab", "Side projects, open-source contributions, and experiments you can try."),
      ...projectLines(sideProjectCaseStudies, origin), "## A photograph, two palettes", "",
      "Slide between a 1921 hand-coloured photograph and the same image mapped to Nord by Chromatique.", "",
      `[Read the Chromatique project story](${new URL("/work/chromatique", origin).href})`, ""].join("\n");
    case "privacy": return [...intro("Privacy policy", "How this website collects, uses and protects personal information."),
      "Effective: November 27, 2026", "",
      "## Information we collect", "", "This website is operated by Miki Lombardi. It may collect information you provide directly, such as your email address when you subscribe to the newsletter or contact me. It may also collect limited technical and usage information, including browser or device data, approximate location, page visits and interactions. This can occur through hosting infrastructure and configured analytics services.", "",
      "## How it is used", "", "Information is used to operate and secure the website, respond to enquiries, send newsletter messages you explicitly request, measure site usage and improve content and functionality. Newsletter subscriptions use double opt-in. Confirmation is required before a subscription is considered active.", "",
      "## Services and analytics", "", "The website may use Google Analytics and Umami to understand aggregate usage. It may use Brevo to store and process newsletter subscriptions and confirmation emails. Hosting and delivery providers may process request logs and connection information needed to serve and protect the site. These providers have their own privacy practices. Information is shared with them only as needed to provide their services or comply with applicable law.", "",
      "## Cookies and similar technology", "", "Analytics and third-party services may use cookies or similar identifiers to recognize activity and produce usage measurements. Browser settings can block or remove cookies. Blocking analytics cookies may not affect core website functionality.", "",
      "## Sharing and retention", "", "Personal information is not sold. It may be disclosed to service providers, as required by law, or to protect the rights and safety of visitors and the website. Data is retained only as long as needed for the purpose collected, to maintain records where required, or while a newsletter subscription remains active. You can ask for newsletter data to be removed.", "",
      "## Your choices and rights", "", "Depending on where you live, you may have rights to access, correct, delete or transfer your personal information, object to or restrict certain processing, or withdraw consent. You may unsubscribe from newsletters using the confirmation or unsubscribe link supplied with them.", "",
      `To make a privacy request or ask a question, email [me@mikilombardi.com](mailto:me@mikilombardi.com). Identity verification may be required before sensitive requests are fulfilled.`, "",
      "## Security and updates", "", "Reasonable technical and organizational measures are used to protect personal information. No internet service can guarantee absolute security. This page may be updated as the website or applicable requirements change. The effective date above identifies the latest revision.", ""].join("\n");
    default: return undefined;
  }
}
