import Link from "next/link";
import { BookOpen, Lock } from "lucide-react";
import type { LibraryItem as LibraryItemRow } from "@gdi/supabase";
import { Badge } from "@gdi/ui";

function getLibraryVisual(item: LibraryItemRow): string {
  const t = item.title.toLowerCase();
  if (t.includes("sapphire") || t.includes("corundum")) {
    return "/images/gem-blue-sapphire.webp";
  }
  if (t.includes("ftir") || t.includes("heat") || t.includes("spectro")) {
    return "/images/gem-spectroscopy-tech.webp";
  }
  if (t.includes("cut") || t.includes("rough") || t.includes("yield")) {
    return "/images/gem-cutting-lapidary.webp";
  }
  return "/images/academy-lab.webp";
}

export function LibraryItem({ item }: { item: LibraryItemRow }) {
  const thumb = getLibraryVisual(item);

  return (
    <article className="gem-card gem-card-interactive group flex flex-col justify-between sm:flex-row">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-48">
        <img
          src={thumb}
          alt={item.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge tone={item.is_free ? "emerald" : "cherry"}>
            {item.is_free ? "Free Tier" : "Subscribed"}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <span className="font-body text-[11px] font-extrabold uppercase tracking-[0.14em] text-sapphire">
            {item.type} · GDI Research Vault
          </span>
          <h3 className="mt-1.5 font-display text-[18px] font-bold leading-snug text-nearblack">
            {item.title}
          </h3>
          {item.summary ? (
            <p className="mt-2 line-clamp-2 font-body text-[14px] leading-relaxed text-steel">
              {item.summary}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-sapphire/12 pt-3.5 font-body text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-steel">
            {item.is_free ? (
              <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-cherry" />
            )}
            {item.is_free ? "Open public guide" : "Student login required"}
          </span>
          <Link
            href={`/library/${item.id}`}
            className="font-extrabold uppercase tracking-wider text-sapphire hover:text-cherry"
          >
            {item.is_free ? "Read Now →" : "Unlock →"}
          </Link>
        </div>
      </div>
    </article>
  );
}
