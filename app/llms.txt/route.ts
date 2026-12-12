import { profile, seo, skills, experience, projects, education, links } from "@/data/resume";

// /llms.txt: a plain-text summary for AI search and assistants (ChatGPT, Claude, Perplexity, Copilot).
export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${seo.description}`,
    "",
    `Also known as: ${seo.aliases.join(", ")}.`,
    `Role: ${profile.title} (${profile.subtitle}). Based in ${profile.location}.`,
    `Website: ${profile.website} · Email: ${profile.email}`,
    "",
    "## About",
    ...profile.summary.map((p) => `${p}\n`),
    "## Skills",
    ...skills.map((g) => `- ${g.group}: ${g.items.join(", ")}`),
    "",
    "## Experience",
    ...experience.map(
      (j) => `- ${j.role}, ${j.company}${j.url ? ` (${j.url})` : ""}, ${j.period.replace("—", "-")}: ${j.summary}`,
    ),
    "",
    "## Projects",
    ...projects.map((p) => `- [${p.name}](${p.live}): ${p.description}`),
    "",
    "## Education",
    ...education.map((e) => `- ${e.degree}, ${e.school} (${e.period.replace("—", "-")})`),
    "",
    "## Profiles",
    ...links.map((l) => `- [${l.label}](${l.url})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
