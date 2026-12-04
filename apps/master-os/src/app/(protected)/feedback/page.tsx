"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import type { FeedbackPost, FeedbackPostType } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsFeedbackPage() {
  const { user, profile } = useSupabaseAuth();
  const [posts, setPosts] = useState<FeedbackPost[]>([]);
  const [content, setContent] = useState("");
  const [type, setType] = useState<FeedbackPostType>("announcement");

  async function loadPosts() {
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("feedback_posts")
      .select("*")
      .order("created_at", { ascending: false });
    setPosts(data ?? []);
  }

  useEffect(() => {
    void loadPosts();
  }, []);

  async function handleBroadcast(event: React.FormEvent) {
    event.preventDefault();
    if (!content.trim()) return;
    const supabase = createBrowserSupabaseClient();
    await supabase.from("feedback_posts").insert({
      author_name: profile?.full_name || "GDI Master OS",
      platform_origin: "master-os",
      content: content.trim(),
      type,
      created_by: user?.id ?? null,
      is_live: true,
    });
    setContent("");
    await loadPosts();
  }

  async function toggleLive(post: FeedbackPost) {
    const supabase = createBrowserSupabaseClient();
    await supabase
      .from("feedback_posts")
      .update({ is_live: !post.is_live })
      .eq("id", post.id);
    await loadPosts();
  }

  async function removePost(id: string) {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("feedback_posts").delete().eq("id", id);
    await loadPosts();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Marketing & Realtime Broadcast"
        title="Live Feedback Wall Moderation"
        description="Publish instant Supabase Realtime broadcasts and moderate posts across Academy, Service Hub, and Online Shop."
      />

      <form onSubmit={handleBroadcast} className="gem-card space-y-4 p-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as FeedbackPostType)}
            className="rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          >
            <option value="announcement">Announcement</option>
            <option value="market_update">Market Update</option>
            <option value="testimonial">Testimonial</option>
            <option value="feedback">Feedback</option>
          </select>
          <input
            type="text"
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Broadcast live message to all 3 public platforms…"
            className="flex-1 rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <button type="submit" className="btn-gem-blue">
            <Plus className="h-4 w-4" /> Broadcast Live
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="gem-card flex flex-wrap items-center justify-between gap-3 p-5"
          >
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge tone={post.is_live ? "emerald" : "silver"}>
                  {post.is_live ? "Live" : "Hidden"}
                </Badge>
                <Badge tone="sapphire">{post.type}</Badge>
                <span className="font-body text-xs text-steel">
                  {post.author_name} · {post.platform_origin}
                </span>
              </div>
              <p className="mt-2 font-body text-sm text-nearblack">
                {post.content}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLive(post)}
                className="btn-ghost !px-3.5 !py-2 !text-xs"
              >
                {post.is_live ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Show
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => removePost(post.id)}
                className="rounded-lg border border-cherry/30 bg-cherry/10 p-2 text-cherry hover:bg-cherry/20"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
