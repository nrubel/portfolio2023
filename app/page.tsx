import Starfield from "@/components/Starfield";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Section, { Reveal, Rich } from "@/components/Section";
import Timeline from "@/components/Timeline";
import CopyButton from "@/components/CopyButton";
import PrintResume from "@/components/PrintResume";
import {
  profile,
  skills,
  experience,
  projects,
  education,
  links,
  interests,
  sections,
  process,
  principle,
  navItems,
} from "@/data/resume";

export default function Home() {
  return (
    <>
      <Starfield />
      <Nav />
      <Hero />

      <main id="main">
        <Section id="about" index="01" {...sections.about}>
          <div className="about">
            <Reveal className="about-text">
              {profile.summary.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Reveal>
            <Reveal delay={0.1} className="stats">
              {profile.stats.map((s) => (
                <div key={s.label} className="stat">
                  <strong>{s.value}</strong>
                  <span className="mono">{s.label}</span>
                </div>
              ))}
            </Reveal>
          </div>
        </Section>

        <Section id="skills" index="02" {...sections.skills}>
          <Reveal className="grid-cells">
            {skills.map((g, i) => (
              <div key={g.group} className="cell">
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <h3>{g.group}</h3>
                <p>{g.desc}</p>
                <ul className="tags">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        </Section>

        <Section id="experience" index="03" {...sections.experience}>
          <Timeline jobs={experience} />
        </Section>

        <Section id="process" index="04" {...sections.process}>
          <ol className="steps">
            {process.map((p, i) => (
              <Reveal as="li" key={p.step} delay={i * 0.06} className="step">
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.step}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </Section>

        <section className="sec principle" aria-label="Principle">
          <Reveal className="wrap narrow">
            <p className="mono eyebrow">Principle</p>
            <h2>
              <Rich text={principle.title} />
            </h2>
            <p className="lead">{principle.text}</p>
          </Reveal>
        </section>

        <Section id="lab" index="05" {...sections.lab}>
          <div className="cards">
            {projects.map((p) => (
              <Reveal as="article" key={p.name} className="card">
                <p className="mono eyebrow">Side project</p>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <ul className="tags">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p className="card-links">
                  <a href={p.live} target="_blank" rel="noreferrer" className="arrow">Live <span aria-hidden>↗</span></a>
                  <a href={p.source} target="_blank" rel="noreferrer" className="arrow">Source <span aria-hidden>↗</span></a>
                </p>
              </Reveal>
            ))}
            {education.map((e) => (
              <Reveal as="article" key={e.degree} delay={0.08} className="card">
                <p className="mono eyebrow">Education</p>
                <h3>{e.degree}</h3>
                <p>{e.school}</p>
                <p className="mono muted small">
                  {e.period} · {e.note}
                </p>
              </Reveal>
            ))}
            <Reveal as="article" delay={0.16} className="card">
              <p className="mono eyebrow">Off-duty</p>
              <h3>Interests</h3>
              <ul className="dots">
                {interests.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Section>

        <Section id="contact" index="06" {...sections.contact}>
          <Reveal className="contact">
            <div className="rows">
              <div className="row">
                <span className="mono">Email</span>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <CopyButton value={profile.email} />
              </div>
              <div className="row">
                <span className="mono">Web</span>
                <a href={profile.website} target="_blank" rel="noreferrer">
                  {profile.website.replace(/^https?:\/\//, "")}
                </a>
                <CopyButton value={profile.website} />
              </div>
              <div className="row">
                <span className="mono">Based in</span>
                <span>{profile.location}</span>
              </div>
            </div>
            <ul className="social">
              {links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="btn">
                    {l.label} <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p className="sign">
            {profile.name}, <em>{profile.location.split(",")[0]}</em> · {new Date().getFullYear()}
          </p>
          <nav className="foot-nav mono" aria-label="Footer">
            {navItems.slice(1).map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>
          <p className="mono muted small">
            © {new Date().getFullYear()} {profile.name} · {profile.title} · {profile.location}
          </p>
        </div>
      </footer>

      <PrintResume />
    </>
  );
}
