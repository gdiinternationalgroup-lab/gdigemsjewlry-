import { CourseDetailClient } from "@/components/CourseDetailClient";
import { SEED_COURSES } from "@/data/fallback-catalog";

export function generateStaticParams() {
  const params = new Set<string>(["view"]);
  for (const course of SEED_COURSES) {
    params.add(course.id);
    if (course.slug) {
      params.add(course.slug);
    }
  }
  return Array.from(params).map((id) => ({ id }));
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CourseDetailClient id={id} />;
}
