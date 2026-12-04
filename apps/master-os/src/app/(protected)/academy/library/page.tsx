"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import type { LibraryItem, LibraryItemType } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsLibraryPage() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<LibraryItemType>("article");
  const [isFree, setIsFree] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadItems() {
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("library_items")
      .select("*")
      .order("created_at", { ascending: false });
    setItems(data ?? []);
  }

  useEffect(() => {
    void loadItems();
  }, []);

  async function handlePublish(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      let uploadedUrl: string | null = null;

      if (file) {
        const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: uploadErr } = await supabase.storage
          .from("library-content")
          .upload(path, file, { upsert: true });

        if (!uploadErr) {
          const { data: pub } = supabase.storage
            .from("library-content")
            .getPublicUrl(path);
          uploadedUrl = pub.publicUrl;
        }
      }

      await supabase.from("library_items").insert({
        title: title.trim(),
        summary: summary.trim() || null,
        body: body.trim() || null,
        type,
        is_free: isFree,
        file_url: uploadedUrl,
        content_url: uploadedUrl,
        video_url: videoUrl.trim() || null,
      });

      setTitle("");
      setSummary("");
      setBody("");
      setVideoUrl("");
      setFile(null);
      await loadItems();
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(id: string) {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("library_items").delete().eq("id", id);
    await loadItems();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Knowledge Vault"
        title="Online Library Content Manager"
        description="Upload PDFs to the 'library-content' Storage bucket, attach video links, and control Free vs Subscribed access."
      />

      <form onSubmit={handlePublish} className="gem-card space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Publication Title"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none sm:col-span-2"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as LibraryItemType)}
            className="rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          >
            <option value="article">Article</option>
            <option value="guide">Guide / Monograph</option>
            <option value="research">Research Paper</option>
            <option value="video">Video Lecture</option>
          </select>
        </div>

        <input
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Short summary…"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
        />

        <textarea
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Article body text…"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs font-medium text-nearblack">
            <Upload className="h-4 w-4 text-sapphire" />
            <span className="truncate">
              {file ? file.name : "Upload PDF / Asset…"}
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>

          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Video URL (optional)"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />

          <label className="flex items-center gap-2 rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs font-medium text-nearblack">
            <input
              type="checkbox"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
            />
            <span>Free Public Tier (uncheck for Subscribed)</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className="btn-gem-blue">
          <Plus className="h-4 w-4" />
          <span>{saving ? "Uploading…" : "Publish Library Item"}</span>
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="gem-card flex items-center justify-between gap-3 p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge tone={item.is_free ? "emerald" : "cherry"}>
                  {item.is_free ? "Free" : "Subscribed"}
                </Badge>
                <Badge tone="silver">{item.type}</Badge>
              </div>
              <h3 className="mt-2 font-body text-sm font-semibold text-nearblack">
                {item.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="rounded-lg border border-cherry/30 bg-cherry/10 p-2 text-cherry hover:bg-cherry/20"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
