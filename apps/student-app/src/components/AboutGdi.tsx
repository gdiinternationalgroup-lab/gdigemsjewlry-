import Image from "next/image";
import { BOARD_OF_DIRECTORS, BUSINESS_PARTNERS, LEADERSHIP_PUBLICATION_NOTICE, type PublicPersonProfile } from "@gdi/academy-content/leadership";
import { publicWebsiteUrl } from "@/lib/config";

const plain = (text: string) => text.replace(/\*\*/g, "").replace(/(?<!\*)\*(?!\*)/g, "");
function List({ title, items }: { title: string; items?: readonly string[] }) {
  return items?.length ? <div><h4>{title}</h4><ul>{items.map((item) => <li key={item}>{plain(item)}</li>)}</ul></div> : null;
}
function Person({ person }: { person: PublicPersonProfile }) {
  return <article className="person-card panel">
    {person.portrait.status === "approved" && <Image src={person.portrait.src} alt={person.portrait.alt} width={600} height={700} className="person-photo" />}
    <div className="person-content"><p className="eyebrow">{person.roles.join(" · ")}</p><h3>{person.name}</h3>
      {person.professionalTitle && <p><strong>{person.professionalTitle}</strong></p>}
      {person.shortBiography && <p>{plain(person.shortBiography)}</p>}
      <List title="GDI Group companies · owner-supplied business associations" items={person.groupCompanies} />
      {person.fullBiography && <details><summary>Full profile</summary><h4>Professional Biography</h4>{person.fullBiography.split("\n\n").map((paragraph) => <p key={paragraph}>{plain(paragraph)}</p>)}
        <List title="Academic and Professional Qualifications (as supplied)" items={person.education} /><List title="Experience" items={person.experience} /><List title={person.expertiseHeading ?? "Professional Expertise"} items={person.expertise} />
      </details>}
      {person.reviewNotes && <List title="For review" items={person.reviewNotes} />}
    </div></article>;
}
export function AboutGdi({ onCourses }: { onCourses: () => void }) {
  return <section className="about-page"><p className="eyebrow">ABOUT GDI · PUBLIC INFORMATION AND PROFILE PREVIEWS</p><h1>About GDI</h1>
    <div className="about-grid"><article className="panel"><h2>GDI International Academy of Gem and Jewellery</h2><p>The supplied guide presents twelve proposed learning outlines. Leadership profiles below are owner-supplied for review; institutional history, official vision and mission, and campus information remain unconfirmed.</p><button className="glass-blue" onClick={onCourses}>Explore the course guide →</button></article><article className="panel"><h2>Contact the Academy</h2><p>No. 265, Akkaravita, Gampaha, Sri Lanka.</p><a href="mailto:gdiinternationalgroup@gmail.com">gdiinternationalgroup@gmail.com</a>{publicWebsiteUrl && <p><a href={publicWebsiteUrl} target="_blank" rel="noopener noreferrer">Visit the Academy website ↗</a></p>}</article></div>
    <div className="about-review-grid">{[
      ["Vision and mission", "No owner-approved vision or mission statement was supplied in the materials reviewed."],
      ["Institutional history", "A verified founding date, history and institutional profile were not supplied."],
      ["People and campus", "Selected leadership profiles are owner-supplied for review; biographies, qualifications, affiliations, campus information and facility access await confirmation."],
      ["Qualifications", "The course guide states that certification terms were not supplied; no accreditation or qualification is claimed."],
    ].map(([title, text]) => <article className="panel" key={title}><h3>{title}</h3><p>{text}</p><small>Owner review required</small></article>)}</div>
    <section className="people-section"><p className="eyebrow">GDI GROUP · LEADERSHIP</p><h2>Board of Directors</h2><p>Director names, roles, supplied portraits and GDI Group business associations are presented for review. No biographies or credentials have been added.</p><div className="people-grid directors">{BOARD_OF_DIRECTORS.map((person) => <Person key={person.id} person={person} />)}</div><p className="review-notice">{LEADERSHIP_PUBLICATION_NOTICE}</p></section>
    <section className="people-section"><p className="eyebrow">GDI GROUP · PARTNER PROFILES</p><h2>Business Partners and lecturer information</h2><p>Two owner-supplied profiles are shown for review. Sathyajith’s Main Lecturer profile is also shared with the Academy page.</p><div className="people-grid partners">{BUSINESS_PARTNERS.map((person) => <Person key={person.id} person={person} />)}</div></section>
    <section className="panel about-learning"><Image src="/images/academy-lab.webp" alt="Illustrative gem-learning scene with a loupe and microscope; not GDI staff or premises." width={800} height={600} /><div><p className="eyebrow">EDUCATIONAL THEMES · PROPOSED ONLY</p><h2>A field that moves from observation to making</h2><p>Course titles and draft outlines span gemstone observation and responsible disclosure, trading documentation, lapidary concepts, manual and digital jewellery design, production, setting and decorative finishes. This is a summary of the supplied guide, not a verified description of current teaching or facilities.</p><p>The guide proposes supervised observation, reference comparisons, worksheets, case studies, design exercises and instructor-led demonstrations for selected outlines. Lecturer approval, delivery, equipment access, entry requirements, assessment and certification terms are not yet confirmed.</p><small>Illustrative image; not GDI premises.</small></div></section>
  </section>;
}
