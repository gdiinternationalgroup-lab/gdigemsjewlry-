import type { ReactNode } from "react";
import Link from "next/link";
import { admissionsContactHref, studentRegistrationEnabled } from "@/lib/features";

type AdmissionsLinkProps = {
  href?: string;
  className?: string;
  children: ReactNode;
  disabledLabel?: string;
};

/** Fail closed to published contact details until registration is explicitly approved. */
export function AdmissionsLink({
  href = "/register",
  className,
  children,
  disabledLabel = "View published contact information",
}: AdmissionsLinkProps) {
  return (
    <Link
      href={studentRegistrationEnabled ? href : admissionsContactHref}
      className={className}
      aria-label={studentRegistrationEnabled ? undefined : disabledLabel}
    >
      {studentRegistrationEnabled ? children : disabledLabel}
    </Link>
  );
}
