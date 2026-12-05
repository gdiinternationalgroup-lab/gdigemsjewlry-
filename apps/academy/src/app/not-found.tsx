"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CourseDetailClient } from "@/components/CourseDetailClient";
import { LibraryItemDetailClient } from "@/components/LibraryItemDetailClient";

export default function NotFoundPage() {
  const pathname = usePathname() ?? "";

  const courseMatch = pathname.match(/^\/courses\/([^/]+)\/?$/);
  if (courseMatch?.[1]) {
    return <CourseDetailClient id={courseMatch[1]} />;
  }

  const libraryMatch = pathname.match(/^\/library\/([^/]+)\/?$/);
  if (libraryMatch?.[1]) {
    return <LibraryItemDetailClient id={libraryMatch[1]} />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-6 py-24 text-center">
      <img
        src="/images/gdi-logo.png"
        alt="GDI Academy Emblem"
        className="mx-auto h-20 w-auto object-contain"
      />
      <h1 className="font-display text-3xl font-bold text-nearblack">
        Page Not Found
      </h1>
      <p className="font-body text-sm text-steel">
        The requested academic resource could not be found. Return to the GDI
        Academy home page or explore our accredited courses.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/" className="btn-gem-blue">
          <ArrowLeft className="h-4 w-4" /> Home Page
        </Link>
        <Link href="/courses" className="btn-gem-red">
          Explore Courses
        </Link>
      </div>
    </div>
  );
}
