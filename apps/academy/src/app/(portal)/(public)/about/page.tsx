import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, MapPin, ShieldAlert, Users } from "lucide-react";
import { LeadershipProfileCard } from "@/components/LeadershipProfileCard";
import { COURSE_CATEGORIES } from "@/lib/courses";
import {
  BOARD_OF_DIRECTORS,
  BUSINESS_PARTNERS,
  LEADERSHIP_PUBLICATION_NOTICE,
  SATHYAJITH_PROFILE,
} from "@/lib/leadership-content";

export const metadata: Metadata = {
  title: "About GDI",
  description:
    "About GDI International Academy of Gem and Jewelry, including owner-supplied Board of Directors and Business Partners profile previews awaiting confirmation.",
};

const reviewItems = [
  { title: "Vision and mission", text: "No owner-approved vision or mission statement was supplied in the materials reviewed." },
  { title: "Institutional history", text: "A verified founding date, history and institutional profile were not supplied." },
  { title: "People and campus", text: "Selected leadership profiles are owner-supplied for review; biographies, qualifications, affiliations, campus information and facility access await confirmation." },
  { title: "Qualifications", text: "The course guide states that certification terms were not supplied; no accreditation or qualification is claimed." },
];

export default function AboutPage() {
  return (
    <main className="academy-page">
      <section className="about-hero">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_280px] lg:items-center lg:px-12 lg:py-24">
          <div>
            <p className="eyebrow">About GDI · public information and profile previews</p>
            <h1 className="mt-4 max-w-4xl font-editorial text-4xl leading-[1.05] text-nearblack sm:text-6xl">
              An academy identity, presented with care.
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-steel sm:text-lg">
              The supplied guide presents twelve proposed learning outlines for GDI International Academy of Gem and Jewelry. Leadership profiles below are included from owner-supplied information for review; institutional history, official vision and mission, and campus information remain unconfirmed.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-jewel">Explore course outlines <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="/#contact" className="btn-jewel btn-jewel--light">Contact information</Link>
            </div>
          </div>
          <div className="about-crest-frame">
            <span className="about-preview__orbit" aria-hidden="true" />
            <Image src="/images/gdi-logo.webp" alt="GDI International Academy of Gem and Jewellery" width={1254} height={1254} className="relative z-10 w-56 object-contain sm:w-64" />
            <span className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-sapphire-deep">Official GDI identity</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid gap-5 md:grid-cols-2">
          {reviewItems.map((item, index) => (
            <article key={item.title} className="about-review-card">
              <span className="about-review-card__index">0{index + 1}</span>
              <h2 className="mt-5 font-editorial text-2xl text-nearblack">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-steel">{item.text}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-sapphire-deep"><ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />Owner review required</span>
            </article>
          ))}
        </div>
      </section>

      <section className="leadership-section leadership-section--about" aria-labelledby="board-of-directors-heading">
        <div className="leadership-section__heading">
          <div>
            <p className="eyebrow">GDI Group · leadership</p>
            <h2 id="board-of-directors-heading">Board of Directors</h2>
            <p>Director names, roles, supplied portraits and GDI Group business associations are presented for review. No biographies or credentials have been added.</p>
          </div>
          <span className="leadership-section__count">{BOARD_OF_DIRECTORS.length} directors</span>
        </div>
        <div className="leadership-profile-grid leadership-profile-grid--directors">
          {BOARD_OF_DIRECTORS.map((profile) => (
            <LeadershipProfileCard key={profile.id} profile={profile} className="leadership-profile-card--director" />
          ))}
        </div>
        <p className="leadership-section__review-note">{LEADERSHIP_PUBLICATION_NOTICE}</p>
      </section>

      <section className="leadership-section leadership-section--about" aria-labelledby="business-partners-heading">
        <div className="leadership-section__heading">
          <div>
            <p className="eyebrow">GDI Group · partner profiles</p>
            <h2 id="business-partners-heading">Business Partners</h2>
            <p>Two owner-supplied profiles are shown for review. The Main Lecturer profile is shared with the Academy page.</p>
          </div>
          <span className="leadership-section__count">{BUSINESS_PARTNERS.length} profiles</span>
        </div>
        <div className="leadership-profile-grid leadership-profile-grid--partners">
          {BUSINESS_PARTNERS.map((profile) => (
            <LeadershipProfileCard
              key={profile.id}
              profile={profile}
              className="leadership-profile-card--partner"
              profileLink={profile.id === SATHYAJITH_PROFILE.id ? { href: "/academy#main-lecturer", label: "View Main Lecturer profile" } : undefined}
            >
              {profile.id !== SATHYAJITH_PROFILE.id && (profile.education?.length || profile.expertise?.length) ? (
                <section className="leadership-profile-facts" aria-labelledby={`${profile.id}-education-expertise`}>
                  <h4 id={`${profile.id}-education-expertise`}>Education &amp; Professional Expertise</h4>
                  {profile.education?.length ? (
                    <div>
                      <h5>Education (owner-supplied)</h5>
                      <ul>{profile.education.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  ) : null}
                  {profile.expertise?.length ? (
                    <div>
                      <h5>Areas of professional expertise</h5>
                      <ul>{profile.expertise.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  ) : null}
                </section>
              ) : null}
            </LeadershipProfileCard>
          ))}
        </div>
      </section>

      <section className="bg-blueash py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:items-start lg:px-12">
          <div>
            <p className="eyebrow">Educational themes in the supplied guide</p>
            <h2 className="mt-3 font-editorial text-3xl leading-tight text-nearblack sm:text-4xl">A field that moves from observation to making.</h2>
            <p className="mt-4 text-sm leading-7 text-steel">
              Course titles and draft outlines span gemstone observation and responsible disclosure, trading documentation, lapidary concepts, manual and digital jewellery design, production, setting and decorative finishes. This is a summary of the supplied guide, not a verified description of current teaching or facilities.
            </p>
          </div>
          <div className="about-theme-grid">
            {COURSE_CATEGORIES.map((category, index) => (
              <div key={category} className="about-theme-item">
                <span>0{index + 1}</span>
                <h3>{category}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-12">
        <div className="about-image-frame">
          <Image
            src="/images/academy-lab.webp"
            alt="Illustrative gem-learning scene with a loupe and microscope; not GDI staff or premises."
            fill
            sizes="(max-width: 1023px) 100vw, 40vw"
            className="object-cover"
          />
          <span className="course-photo-label">Illustrative image</span>
        </div>
        <div>
          <div className="flex items-center gap-3"><BookOpen className="h-5 w-5 text-sapphire" aria-hidden="true" /><p className="eyebrow">Practical learning · proposed only</p></div>
          <h2 className="mt-3 font-editorial text-3xl leading-tight text-nearblack sm:text-4xl">What the guide says—and what it does not.</h2>
          <p className="mt-4 text-sm leading-7 text-steel">
            The document proposes supervised observation, reference comparisons, worksheets, case studies, design exercises and instructor-led demonstrations for selected outlines. It explicitly says lecturer approval is required and that delivery, equipment access, entry requirements, assessment and certification terms are not yet confirmed.
          </p>
          <p className="mt-3 text-sm leading-7 text-steel">
            No separate lesson sequence, online or in-person delivery method, language of instruction, official learning philosophy or recognized qualification is supplied. Those details remain for GDI owner review.
          </p>
        </div>
      </section>

      <section className="bg-midnight py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-12">
          <div>
            <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-sapphire-ice" aria-hidden="true" /><p className="eyebrow eyebrow--on-dark">Published postal address</p></div>
            <address className="mt-3 not-italic font-editorial text-2xl text-white sm:text-3xl">No. 265, Akkaravita, Gampaha, Sri Lanka.</address>
            <p className="mt-2 text-xs leading-5 text-white/60">The existing site uses “Akkaravita,” and the handover identifies the postal address as the only verified public contact. The supplied PDF spells the locality “Akarawita”; ask the owner to reconcile this discrepancy before changing the address. The PDF phone, email and website details are not verified for publication.</p>
          </div>
          <div className="flex items-center gap-3 text-white/60"><Users className="h-5 w-5 text-sapphire-ice" aria-hidden="true" /><span className="max-w-48 text-xs leading-5">Owner-supplied portraits are shown for all three GDI Group directors and the two Business Partners; confirm names, roles and company associations before public release.</span></div>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <p className="text-sm leading-6 text-steel">Institutional statements and course delivery details should be added only after owner approval.</p>
        <Link href="/courses" className="btn-jewel btn-jewel--light shrink-0">Review the course guide <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
