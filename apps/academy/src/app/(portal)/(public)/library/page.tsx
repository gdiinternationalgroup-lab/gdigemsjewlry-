"use client";

import { useEffect, useState } from "react";
import {
  isSupabaseConfigured,
  type LibraryItem as LibraryItemRow,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { LibraryItem } from "@/components/LibraryItem";

export default function LibraryPage() {
  const supabaseConfigured = isSupabaseConfigured();
  const [items, setItems] = useState<LibraryItemRow[]>([]);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [loadError, setLoadError] = useState(!supabaseConfigured);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured()) {
      setLoading(false);
      setLoadError(true);
      return () => { cancelled = true; };
    }

    async function loadPublicItems() {
      setLoading(true);
      setLoadError(false);
      try {
        const supabase = createBrowserSupabaseClient();
        const { data, error } = await supabase
          .from("library_items")
          .select("*")
          .eq("is_free", true)
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!cancelled) setItems(data ?? []);
      } catch {
        if (!cancelled) {
          setItems([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadPublicItems();
    return () => { cancelled = true; };
  }, [reload]);

  const filtered = items.filter((item) => item.is_free);

  return (
    <div className="surface-ash-blue min-h-screen py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
        <div className="gem-card grid items-center gap-8 p-7 lg:grid-cols-12 sm:p-10">
          <div className="space-y-3 lg:col-span-7">
            <Badge tone="sapphire">Shared Ecosystem Knowledge Vault</Badge>
            <SectionHeader
              eyebrow="Public learning resources"
              title="GDI Online Gemological Library"
              description="Browse free educational resources. Restricted publications and downloads are temporarily hidden while private-content access controls are verified."
            />
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/gem-spectroscopy-tech.jpg"
              alt="GDI Spectroscopy and Research Library"
              className="aspect-[16/10] w-full rounded-2xl object-cover shadow-card"
            />
          </div>
        </div>

        <p className="inline-flex rounded-xl border border-sapphire/20 bg-white px-4 py-2.5 font-body text-xs font-bold text-sapphire-deep">
          Free Public Tier
        </p>

        {loading ? (
          <div role="status" className="gem-card p-10 text-center font-body text-sm text-steel">
            Loading public resources…
          </div>
        ) : loadError ? (
          <div className="gem-card space-y-4 p-10 text-center">
            <p role="alert" className="font-body text-sm text-steel">
              Public library information is temporarily unavailable.
            </p>
            <div className="flex justify-center gap-3">
              <button type="button" onClick={() => setReload((value) => value + 1)} className="btn-gem-blue">Retry</button>
              <a href="mailto:admissions@gdigems.lk" className="btn-ghost">Contact Admissions</a>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="gem-card p-10 text-center font-body text-sm text-steel">
            No free public resources are currently available.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {filtered.map((item) => (
              <LibraryItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
