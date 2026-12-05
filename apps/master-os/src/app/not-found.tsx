"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StudentDetailClient } from "@/components/StudentDetailClient";

export default function MasterOsNotFoundPage() {
  const pathname = usePathname() ?? "";
  const studentMatch = pathname.match(/^\/students\/([^/]+)\/?$/);

  if (studentMatch?.[1]) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <StudentDetailClient id={studentMatch[1]} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4 px-6 py-24 text-center">
      <h1 className="font-display text-2xl font-bold text-nearblack">
        Module Not Found
      </h1>
      <p className="font-body text-sm text-steel">
        Return to the GDI Master OS command dashboard.
      </p>
      <Link href="/dashboard" className="btn-gem-blue">
        Open Dashboard
      </Link>
    </div>
  );
}
