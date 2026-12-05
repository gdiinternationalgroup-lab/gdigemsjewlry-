"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, Lock, Video } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import {
  isSupabaseConfigured,
  type LibraryItem as LibraryItemRow,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";
import { SEED_LIBRARY_ITEMS } from "@/data/fallback-catalog";

export function LibraryItemDetailClient({ id }: { id: string }) {
  const { user, loading: authLoading } = useSupabaseAuth();
  const cleanId = decodeURIComponent(id).replace(/\/$/, "");
  const fallbackItem =
    SEED_LIBRARY_ITEMS.find(
      (i) =>
        i.id === cleanId ||
        i.content_url === `/library/${cleanId}`
    ) ?? null;

  const [item, setItem] = useState<LibraryItemRow | null>(
    fallbackItem?.is_free ? fallbackItem : null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setItem(fallbackItem);
      setLoading(false);
      return;
    }

    const supabase = createBrowserSupabaseClient();
    supabase
      .from("library_items")
      .select("*")
      .or(`id.eq.${cleanId},content_url.eq./library/${cleanId}`)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setItem(data);
        } else if (fallbackItem && (fallbackItem.is_free || user)) {
          setItem(fallbackItem);
        } else {
          setItem(null);
        }
        setLoading(false);
      });
  }, [cleanId, fallbackItem, user]);

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center font-body text-sm text-steel">
        Loading publication…
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <div className="gem-card space-y-5 p-10 text-center">
          <Lock className="mx-auto h-10 w-10 text-cherry" />
          <h1 className="font-display text-2xl font-bold text-nearblack">
            Subscribed Student Access Required
          </h1>
          <p className="font-body text-sm leading-relaxed text-steel">
            This library publication is either part of the Subscribed Student
            Tier or could not be found. Sign in with your GDI student account to
            unlock full laboratory monographs and recorded lectures.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login" className="btn-gem-blue">
              Sign In
            </Link>
            <Link href="/register" className="btn-gem-red">
              Register Student Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ash-light py-14 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-6 px-6">
        <Link
          href="/library"
          className="inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-wider text-sapphire hover:text-sapphire-deep"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Online Library
        </Link>

        <article className="gem-card space-y-6 p-8 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={item.is_free ? "emerald" : "cherry"}>
              {item.is_free ? "Free Tier" : "Subscribed Tier"}
            </Badge>
            <Badge tone="silver">{item.type}</Badge>
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight text-nearblack">
            {item.title}
          </h1>

          {item.summary ? (
            <p className="border-l-2 border-sapphire pl-4 font-body text-base font-medium text-sapphire-deep">
              {item.summary}
            </p>
          ) : null}

          <div className="space-y-4 font-body text-[15px] leading-[1.7] text-nearblack/85">
            {(item.body ?? item.summary ?? "")
              .split("\n")
              .filter(Boolean)
              .map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {item.file_url || item.content_url ? (
              <a
                href={item.file_url ?? item.content_url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="btn-gem-blue"
              >
                <FileText className="h-4 w-4" />
                <span>Open Reference Document</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}

            {item.video_url ? (
              <a
                href={item.video_url}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
              >
                <Video className="h-4 w-4" />
                <span>Watch Video Module</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </article>
      </div>
    </div>
  );
}
