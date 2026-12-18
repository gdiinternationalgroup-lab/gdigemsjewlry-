import type { PublicPersonProfile } from "@/lib/leadership-content";
import { OwnerSuppliedCopy } from "@/components/OwnerSuppliedCopy";

function ProfileDetailItem({ item }: { item: string }) {
  return (
    <li>
      <OwnerSuppliedCopy text={item} />
    </li>
  );
}

export function BusinessPartnerFullProfile({ profile }: { profile: PublicPersonProfile }) {
  const biographyParagraphs = profile.fullBiography?.split("\n\n").filter(Boolean) ?? [];
  const hasSections = biographyParagraphs.length > 0 || Boolean(
    profile.education?.length || profile.experience?.length || profile.expertise?.length,
  );

  if (!hasSections) return null;

  return (
    <details className="business-partner-full-profile">
      <summary>Full Profile</summary>
      <div className="business-partner-full-profile__content">
        {biographyParagraphs.length ? (
          <section aria-labelledby={`${profile.id}-full-biography-heading`}>
            <h4 id={`${profile.id}-full-biography-heading`}>Professional Biography</h4>
            {biographyParagraphs.map((paragraph) => (
              <p key={paragraph}>
                <OwnerSuppliedCopy text={paragraph} />
              </p>
            ))}
          </section>
        ) : null}
        {profile.education?.length ? (
          <section aria-labelledby={`${profile.id}-full-qualifications-heading`}>
            <h4 id={`${profile.id}-full-qualifications-heading`}>Academic and Professional Qualifications (as supplied)</h4>
            <ul>{profile.education.map((item) => <ProfileDetailItem key={item} item={item} />)}</ul>
          </section>
        ) : null}
        {profile.experience?.length ? (
          <section aria-labelledby={`${profile.id}-full-experience-heading`}>
            <h4 id={`${profile.id}-full-experience-heading`}>Experience</h4>
            <ul>{profile.experience.map((item) => <ProfileDetailItem key={item} item={item} />)}</ul>
          </section>
        ) : null}
        {profile.expertise?.length ? (
          <section aria-labelledby={`${profile.id}-full-expertise-heading`}>
            <h4 id={`${profile.id}-full-expertise-heading`}>{profile.expertiseHeading ?? "Professional Expertise"}</h4>
            <ul>{profile.expertise.map((item) => <ProfileDetailItem key={item} item={item} />)}</ul>
          </section>
        ) : null}
      </div>
    </details>
  );
}
