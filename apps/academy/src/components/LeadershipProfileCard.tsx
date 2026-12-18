import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicPersonProfile } from "@/lib/leadership-content";
import { ProfilePortrait } from "@/components/ProfilePortrait";
import { OwnerSuppliedCopy } from "@/components/OwnerSuppliedCopy";

export function LeadershipProfileCard({
  profile,
  className = "",
  children,
  profileLink,
}: {
  profile: PublicPersonProfile;
  className?: string;
  children?: ReactNode;
  profileLink?: { href: string; label: string };
}) {
  return (
    <article className={`leadership-profile-card ${className}`.trim()}>
      <ProfilePortrait profile={profile} />
      <div className="leadership-profile-card__body">
        <ul className="leadership-profile-card__roles" aria-label={`${profile.name} public roles`}>
          {profile.roles.map((role) => <li key={role}>{role}</li>)}
        </ul>
        <h3>{profile.name}</h3>
        {profile.professionalTitle ? <p className="leadership-profile-card__title">{profile.professionalTitle}</p> : null}
        {profile.focus?.length ? <p className="leadership-profile-card__focus"><strong>Focus:</strong> {profile.focus.join(" · ")}</p> : null}
        {profile.shortBiographyHeading ? (
          <p className="leadership-profile-card__biography-heading">{profile.shortBiographyHeading}</p>
        ) : null}
        {profile.shortBiographyAttribution ? (
          <p className="leadership-profile-card__biography-attribution">
            <OwnerSuppliedCopy text={profile.shortBiographyAttribution} />
          </p>
        ) : null}
        <p className="leadership-profile-card__biography">
          <OwnerSuppliedCopy
            text={profile.shortBiography ??
              (profile.groupCompanies?.length
                ? "Owner-supplied GDI Group business associations are listed below."
                : "A public biography was not supplied for this preview.")}
          />
        </p>
        {profile.groupCompanies?.length ? (
          <section
            className="leadership-profile-facts leadership-profile-card__organizations"
            aria-labelledby={`${profile.id}-group-companies`}
          >
            <h4 id={`${profile.id}-group-companies`}>GDI Group companies</h4>
            <p className="leadership-profile-facts__note">Owner-supplied business associations</p>
            <ul aria-label={`${profile.name} associated GDI Group businesses`}>
              {profile.groupCompanies.map((company) => <li key={company}>{company}</li>)}
            </ul>
          </section>
        ) : null}
        {children}
        {profile.reviewNotes?.length ? (
          <ul className="leadership-profile-card__review-notes" aria-label={`${profile.name} review notes`}>
            {profile.reviewNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        ) : null}
        {profileLink ? (
          <Link href={profileLink.href} className="leadership-profile-card__link">
            {profileLink.label}<ArrowRight aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
