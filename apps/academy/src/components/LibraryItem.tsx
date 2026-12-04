import Link from "next/link";
import { BookOpen, Lock } from "lucide-react";
import type { LibraryItem as LibraryItemRow } from "@gdi/supabase";
import { Badge } from "@gdi/ui";

export function LibraryItem({ item }: { item: LibraryItemRow }) {
  return (
    <article className="gem-card gem-card-interactive flex flex-col justify-between p-6">
      <div>
        <div className="flex items-center justify-between gap-2">
          <Badge tone={item.is_free ? "emerald" : "cherry"}>
            {item.is_free ? "Free Tier" : "Subscribed Tier"}
          </Badge>
          <span className="font-body text-xs font-semibold uppercase tracking-wider text-steel">
            {item.type}
          </span>
        </div>
        <h3 className="mt-4 font-body text-[19px] font-semibold leading-snug text-nearblack">
          {item.title}
        </h3>
        {item.summary ? (
          <p className="mt-2 font-body text-[15px] leading-relaxed text-steel">
            {item.summary}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-ash-light pt-4 font-body text-xs">
        <span className="inline-flex items-center gap-1.5 text-steel">
          {item.is_free ? (
            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Lock className="h-3.5 w-3.5 text-cherry" />
          )}
          {item.is_free ? "Open public access" : "Student login required"}
        </span>
        <Link
          href={`/library/${item.id}`}
          className="font-bold uppercase tracking-wider text-sapphire hover:text-sapphire-deep"
        >
          {item.is_free ? "Read Guide →" : "Unlock →"}
        </Link>
      </div>
    </article>
  );
}
