import { MAIN_LECTURER, ACADEMY_LECTURERS, LEADERSHIP_PUBLICATION_NOTICE } from "@/lib/leadership-content";
import { LeadershipProfileCard } from "@/components/LeadershipProfileCard";
import { ProfilePortrait } from "@/components/ProfilePortrait";

export function AcademicTeamSection() {
  const fullBiographyParagraphs = MAIN_LECTURER.fullBiography?.split("\n\n") ?? [];

  return (
    <section className="leadership-section leadership-section--academic" id="academic-team" aria-labelledby="academic-team-heading">
      <header className="leadership-section__heading">
        <div>
          <p className="eyebrow">GDI Academy · academic team</p>
          <h2 id="academic-team-heading">Academic Team</h2>
          <p>Profile information supplied for review. Appointment status, qualifications and public-use permissions require owner confirmation.</p>
        </div>
      </header>

      <section className="main-lecturer-section" id="main-lecturer" aria-labelledby="main-lecturer-heading">
        <h3 id="main-lecturer-heading">Main Lecturer</h3>
        <article className="main-lecturer-card">
          <ProfilePortrait profile={MAIN_LECTURER} />
          <div className="main-lecturer-card__body">
            <p className="leadership-profile__eyebrow">Featured academic profile</p>
            <h4>{MAIN_LECTURER.name}</h4>
            <p className="main-lecturer-card__title">{MAIN_LECTURER.professionalTitle}</p>
            <p className="main-lecturer-card__biography">{MAIN_LECTURER.shortBiography}</p>

            <details className="main-lecturer-details">
              <summary>Full Profile</summary>
              <div className="main-lecturer-details__content">
                <section aria-labelledby="main-lecturer-biography-heading">
                  <h5 id="main-lecturer-biography-heading">Professional Biography</h5>
                  {fullBiographyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </section>
                {MAIN_LECTURER.education?.length ? (
                  <section aria-labelledby="main-lecturer-qualifications-heading">
                    <h5 id="main-lecturer-qualifications-heading">Academic and Professional Qualifications (as supplied)</h5>
                    <ul>{MAIN_LECTURER.education.map((qualification) => <li key={qualification}>{qualification}</li>)}</ul>
                  </section>
                ) : null}
                {MAIN_LECTURER.experience?.length ? (
                  <section aria-labelledby="main-lecturer-experience-heading">
                    <h5 id="main-lecturer-experience-heading">Experience</h5>
                    <ul>{MAIN_LECTURER.experience.map((item) => <li key={item}>{item}</li>)}</ul>
                  </section>
                ) : null}
                {MAIN_LECTURER.expertise?.length ? (
                  <section aria-labelledby="main-lecturer-expertise-heading">
                    <h5 id="main-lecturer-expertise-heading">Professional Expertise</h5>
                    <ul>{MAIN_LECTURER.expertise.map((item) => <li key={item}>{item}</li>)}</ul>
                  </section>
                ) : null}
                {MAIN_LECTURER.reviewNotes?.length ? (
                  <aside className="leadership-profile__verification-note" aria-label="Profile verification status">
                    <h5>Verification note</h5>
                    <ul>{MAIN_LECTURER.reviewNotes.map((note) => <li key={note}>{note}</li>)}</ul>
                  </aside>
                ) : null}
              </div>
            </details>
          </div>
        </article>
      </section>

      <section className="academic-lecturers-section" aria-labelledby="lecturers-heading">
        <div className="leadership-section__subheading">
          <div>
            <p className="eyebrow">Academic team</p>
            <h3 id="lecturers-heading">Lecturers</h3>
          </div>
        </div>
        {ACADEMY_LECTURERS.length ? (
          <div className="leadership-profile-grid leadership-profile-grid--lecturers">
            {ACADEMY_LECTURERS.map((profile) => <LeadershipProfileCard key={profile.id} profile={profile} />)}
          </div>
        ) : (
          <div className="lecturer-roster-empty" role="status">
            <h4>No additional lecturer profiles supplied</h4>
            <p>This roster remains unpopulated until GDI provides other approved academic team records.</p>
          </div>
        )}
      </section>

      <p className="leadership-section__review-note">{LEADERSHIP_PUBLICATION_NOTICE}</p>
    </section>
  );
}
