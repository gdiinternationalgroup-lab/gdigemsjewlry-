"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Lock, Video } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import {
  getSafeHttpsUrl,
  isSupabaseConfigured,
  type LibraryItem as LibraryItemRow,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge } from "@gdi/ui";
import { LibraryDownloadButton } from "@/components/LibraryDownloadButton";

export default function LibraryItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, loading: authLoading } = useSupabaseAuth();
  const supabaseConfigured = isSupabaseConfigured();
  const [item, setItem] = useState<LibraryItemRow | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [loadError, setLoadError] = useState(!supabaseConfigured);

  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured()) {
      setLoading(false);
      setLoadError(true);
      return () => { cancelled = true; };
    }

    async function loadItem() {
      setLoading(true);
      setLoadError(false);
      try {
        const supabase = createBrowserSupabaseClient();
        const { data, error } = await supabase
          .from("library_items")
          .select("*")
          .eq("id", id)
          .eq("is_free", true)
          .maybeSingle();
        if (error) throw error;
        if (!cancelled) setItem(data?.is_free ? data : null);
      } catch {
        if (!cancelled) {
          setItem(null);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadItem();
    return () => { cancelled = true; };
  }, [id, user]);

  if ((loading || authLoading) && !loadError) {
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
            Publication Unavailable
          </h1>
          <p className="font-body text-sm leading-relaxed text-steel">
            {loadError
              ? "Public library information could not be loaded. Please retry later or contact Admissions."
              : "Only free public resources are currently available here. Restricted publications and file links are paused while private-content access is verified."}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/library" className="btn-gem-blue">
              Back to Public Library
            </Link>
            <a href="mailto:admissions@gdigems.lk" className="btn-gem-red">
              Contact Admissions
            </a>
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
              <LibraryDownloadButton fileRef={item.file_url ?? item.content_url} />
            ) : null}

            {getSafeHttpsUrl(item.video_url) ? (
              <a
                href={getSafeHttpsUrl(item.video_url)!}
                target="_blank"
                rel="noopener noreferrer"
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
