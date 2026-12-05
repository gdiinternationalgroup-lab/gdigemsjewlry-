"use client";

import { useEffect, useState } from "react";
import {
  isSupabaseConfigured,
  type LibraryItem as LibraryItemRow,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { LibraryItem } from "@/components/LibraryItem";
import { SEED_LIBRARY_ITEMS } from "@/data/fallback-catalog";

export default function LibraryPage() {
  const [items, setItems] = useState<LibraryItemRow[]>(SEED_LIBRARY_ITEMS);
  const [tier, setTier] = useState<"all" | "free" | "subscribed">("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createBrowserSupabaseClient();
    supabase
      .from("library_items")
      .select("*")
      .order("is_free", { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setItems(data);
        }
        setLoading(false);
      });
  }, []);

  const filtered = items.filter((item) => {
    if (tier === "free") return item.is_free;
    if (tier === "subscribed") return !item.is_free;
    return true;
  });

  return (
    <div className="surface-ash-blue min-h-screen py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
        <div className="gem-card grid items-center gap-8 p-7 lg:grid-cols-12 sm:p-10">
          <div className="space-y-3 lg:col-span-7">
            <Badge tone="sapphire">Shared Ecosystem Knowledge Vault</Badge>
            <SectionHeader
              eyebrow="Free Tier · Subscribed Tier"
              title="GDI Online Gemological Library"
              description="Open educational articles for the public alongside advanced FTIR, inclusion, and rough-valuation monographs for subscribed GDI students."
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

        <div className="flex flex-wrap gap-2.5">
          {[
            { id: "all", label: "All Publications" },
            { id: "free", label: "Free Public Tier" },
            { id: "subscribed", label: "Subscribed Student Tier" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTier(tab.id as "all" | "free" | "subscribed")}
              className={`rounded-xl px-4 py-2 font-body text-xs font-bold transition ${
                tier === tab.id
                  ? "btn-gem-blue !px-5 !py-2.5 !text-xs"
                  : "border border-sapphire/20 bg-white text-nearblack hover:border-sapphire/50 hover:text-sapphire-deep"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="gem-card p-10 text-center font-body text-sm text-steel">
            Loading library archive…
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
