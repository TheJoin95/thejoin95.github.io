import { featuredWriting, homeIdentity } from "@/content/home";
import { selectedProjects } from "@/content/selected-projects";

export function homeMarkdown(origin: string) {
  const url = (path: string) => new URL(path, origin).href;
  return [
    `# ${homeIdentity.name}`, "", homeIdentity.description, "",
    "I’m Miki, a Senior Software Engineer at Adobe. I build software, contribute to open source, and write about what I learn.", "",
    `Canonical: ${url("/")}`, "", "## Selected work", "",
    ...selectedProjects.flatMap(project => [
      `### ${project.title}`, "", project.summary, "", project.contribution, "",
      `[Read the project story](${url(`/work/${project.id}`)})`, "",
    ]),
    "## Notes and experiments", "", `### ${featuredWriting.title}`, "", featuredWriting.summary, "",
    `Published ${featuredWriting.published} · [Read the article](${url(featuredWriting.href)})`, "",
    `[All work](${url("/work")}) · [Journal](${url("/blog")}) · [About Miki](${url("/about")}) · [RSS feed](${url("/rss.xml")})`, "",
  ].join("\n");
}
