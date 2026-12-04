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
  const [items, setItems] = useState<LibraryItemRow[]>([]);
  const [tier, setTier] = useState<"all" | "free" | "subscribed">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const supabase = createBrowserSupabaseClient();
    supabase
      .from("library_items")
      .select("*")
      .order("is_free", { ascending: false })
      .then(({ data }) => {
        setItems(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = items.filter((item) => {
    if (tier === "free") return item.is_free;
    if (tier === "subscribed") return !item.is_free;
    return true;
  });

  return (
    <div className="bg-hero py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="sapphire">Shared Ecosystem Knowledge Vault</Badge>
          <SectionHeader
            eyebrow="Free Tier · Subscribed Tier"
            title="GDI Online Gemological Library"
            description="Open educational articles for the public alongside advanced FTIR, inclusion, and rough-valuation monographs for subscribed GDI students."
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Publications" },
            { id: "free", label: "Free Tier" },
            { id: "subscribed", label: "Subscribed Tier" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTier(tab.id as "all" | "free" | "subscribed")}
              className={`rounded-lg px-4 py-2 font-body text-xs font-semibold transition ${
                tier === tab.id
                  ? "bg-gem-blue text-white shadow-gem-blue"
                  : "border border-ash-mid bg-white text-steel hover:border-sapphire/50 hover:text-sapphire-deep"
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
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((item) => (
              <LibraryItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
