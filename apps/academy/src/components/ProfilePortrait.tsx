import Image from "next/image";
import { UserRound } from "lucide-react";
import type { PublicPersonProfile } from "@/lib/leadership-content";

export function ProfilePortrait({ profile }: { profile: PublicPersonProfile }) {
  return (
    <figure className="leadership-portrait">
      <div className="leadership-portrait__frame">
        {profile.portrait.status === "approved" ? (
          <Image
            src={profile.portrait.src}
            alt={profile.portrait.alt}
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1080px) 38vw, 30vw"
            className="leadership-portrait__image"
            loading="lazy"
          />
        ) : (
          <div
            className="leadership-portrait__placeholder"
            role="img"
            aria-label={`Approved professional portrait for ${profile.name} is pending`}
          >
            <span className="leadership-portrait__placeholder-icon"><UserRound aria-hidden="true" /></span>
            <span>Portrait pending</span>
          </div>
        )}
      </div>
      <figcaption>
        {profile.portrait.status === "approved" ? "Owner-approved professional portrait" : "Neutral placeholder · approved portrait not supplied"}
      </figcaption>
    </figure>
  );
}
