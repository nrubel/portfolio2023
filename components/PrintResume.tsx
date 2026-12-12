import {
  profile,
  skills,
  experience,
  projects,
  education,
  schooling,
  tools,
  cms,
  links,
  interests,
} from "@/data/resume";

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const items = (group: string) => skills.find((s) => s.group === group)?.items.join(", ") ?? "";

/**
 * The resume that "Save PDF" prints. Hidden on screen; in print it replaces the whole page.
 * Layout mirrors the classic light resume: navy name, blue date/label column, slate headings.
 */
export default function PrintResume() {
  const phone = (profile as { phone?: string }).phone;

  const skillRows: { label: string; groups: { title: string; text: string }[] }[] = [
    { label: "Languages", groups: [{ title: "Programming, Markup, Styles & Scripting", text: items("Languages") }] },
    {
      label: "Frameworks",
      groups: [
        { title: "Frontend & Mobile", text: [items("Frontend"), items("Mobile")].filter(Boolean).join(", ") },
        { title: "Backend & APIs", text: items("Backend") },
      ],
    },
    { label: "AI", groups: [{ title: "AI-assisted development", text: items("AI-assisted") }] },
    { label: "CMS", groups: [{ title: "Theming", text: cms }] },
    { label: "Tools", groups: tools.map((t) => ({ title: t.group, text: t.items })) },
  ];

  return (
    <article className="print-resume" aria-hidden>
      <header className="pr-head">
        <div>
          <h1>{profile.name}</h1>
          <p className="pr-title">
            {profile.title} · {profile.subtitle}
          </p>
        </div>
        <address>
          {phone && <span className="pr-phone">{phone}</span>}
          <span>{profile.email}</span>
          <span>{host(profile.website)}</span>
          <span>{profile.location}</span>
        </address>
      </header>

      <div className="pr-summary">
        {profile.summary.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="pr-cols">
        <section>
          <h2>Technology Skills</h2>
          {skillRows.map((row) => (
            <div key={row.label} className="pr-row">
              <span className="pr-label">{row.label}</span>
              <div>
                {row.groups.map((g) => (
                  <div key={g.title} className="pr-group">
                    <h3>{g.title}</h3>
                    <p>{g.text}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section>
          <h2>Education</h2>
          {[...education, ...schooling].map((e) => (
            <div key={e.degree} className="pr-group pr-edu">
              <h3>
                {e.degree} @{e.school}
              </h3>
              <p>{e.note}</p>
              <p>{e.period}</p>
            </div>
          ))}
        </section>
      </div>

      <section>
        <h2>Experiences</h2>
        {experience.map((job) => (
          <div key={job.company + job.period} className="pr-row pr-job">
            <span className="pr-label">{job.period.replace("—", "-")}</span>
            <div>
              <h3>
                {job.role} @{job.company}
                {job.url && <span className="pr-host"> ({host(job.url)})</span>}
              </h3>
              <p className="pr-lead">{job.summary}</p>
              <ul>
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              {(job.stack.length > 0 || job.links) && (
                <p className="pr-meta">
                  {job.stack.length > 0 && <>Tech: {job.stack.join(", ")}</>}
                  {job.stack.length > 0 && job.links && "  ·  "}
                  {job.links && <>Live: {job.links.map((l) => `${l.label} (${host(l.url)})`).join(", ")}</>}
                </p>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="pr-keep">
        <h2>Experiments</h2>
        {projects.map((p) => (
          <div key={p.name} className="pr-row">
            <span className="pr-label pr-label-lg">{p.name}</span>
            <div>
              <p>{p.description}</p>
              <p className="pr-meta">
                Tech: {p.stack.join(", ")} · Live: {host(p.live)}
                {p.source && <> · Source: {host(p.source)}</>}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="pr-cols pr-keep">
        <section>
          <h2>Links</h2>
          <table className="pr-links">
            <tbody>
              <tr>
                <th>Portfolio</th>
                <td>{host(profile.website)}</td>
              </tr>
              {links.map((l) => (
                <tr key={l.url}>
                  <th>{l.label}</th>
                  <td>{host(l.url)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2>Interests</h2>
          <ul className="pr-interests">
            {interests.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
