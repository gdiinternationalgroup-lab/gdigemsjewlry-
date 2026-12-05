import { StudentDetailClient } from "@/components/StudentDetailClient";

export function generateStaticParams() {
  return [{ id: "preview" }];
}

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudentDetailClient id={id} />;
}
