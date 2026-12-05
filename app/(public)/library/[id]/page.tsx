import { LibraryItemDetailClient } from "@/components/LibraryItemDetailClient";
import { SEED_LIBRARY_ITEMS } from "@/data/fallback-catalog";

export function generateStaticParams() {
  const params = new Set<string>(["view"]);
  for (const item of SEED_LIBRARY_ITEMS) {
    params.add(item.id);
    if (item.content_url?.startsWith("/library/")) {
      params.add(item.content_url.replace("/library/", ""));
    }
  }
  return Array.from(params).map((id) => ({ id }));
}

export default async function LibraryItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LibraryItemDetailClient id={id} />;
}
