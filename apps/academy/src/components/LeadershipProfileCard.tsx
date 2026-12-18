import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicPersonProfile } from "@/lib/leadership-content";
import { ProfilePortrait } from "@/components/ProfilePortrait";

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
        <p className="leadership-profile-card__biography">
          {profile.shortBiography ?? "A public biography was not supplied for this preview."}
        </p>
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
