import { profile, seo, skills, experience, education, links } from "@/data/resume";

/**
 * schema.org structured data: tells Google/Bing (and AI search) that this page is the profile of a
 * specific person, with their job, employer, skills, school and verified social profiles (sameAs).
 * This is what powers name searches and knowledge-panel style results.
 */
export default function JsonLd() {
  const site = profile.website.replace(/\/$/, "");
  const current = experience[0];
  const city = profile.location.split(",")[0].trim();
  const country = profile.location.split(",").at(-1)?.trim();

  const person = {
    "@type": "Person",
    "@id": `${site}/#person`,
    name: profile.name,
    alternateName: seo.aliases,
    url: site,
    image: `${site}/opengraph-image`,
    email: `mailto:${profile.email}`,
    jobTitle: profile.title,
    description: seo.description,
    address: { "@type": "PostalAddress", addressLocality: city, addressCountry: country },
    worksFor: current && {
      "@type": "Organization",
      name: current.company,
      ...(current.url && { url: current.url }),
    },
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
    knowsAbout: [...new Set([...skills.flatMap((g) => g.items), "Travel technology", "Flight booking engines", "White-label platforms"])],
    knowsLanguage: ["English", "Bengali"],
    sameAs: links.map((l) => l.url),
  };

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebSite",
        "@id": `${site}/#website`,
        url: site,
        name: profile.name,
        alternateName: [profile.shortName, ...seo.aliases],
        inLanguage: "en",
        publisher: { "@id": `${site}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${site}/#profile`,
        url: site,
        name: seo.title,
        description: seo.description,
        inLanguage: "en",
        isPartOf: { "@id": `${site}/#website` },
        mainEntity: { "@id": `${site}/#person` },
        about: { "@id": `${site}/#person` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}
