"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { useSupabaseAuth } from "@gdi/auth";
import {
  isSupabaseConfigured,
  type FeedbackPost,
  type FeedbackPostType,
  type PlatformOrigin,
} from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, type BadgeTone } from "@gdi/ui";

const TYPE_META: Record<FeedbackPostType, { label: string; tone: BadgeTone }> = {
  announcement: { label: "Announcement", tone: "cherry" },
  testimonial: { label: "Student Testimonial", tone: "sapphire" },
  market_update: { label: "Market Desk", tone: "ice" },
  feedback: { label: "Community Feedback", tone: "silver" },
};

export function LiveFeedbackWall({
  initialPosts,
  platformOrigin = "academy",
}: {
  initialPosts: FeedbackPost[];
  platformOrigin?: PlatformOrigin;
}) {
  const [posts, setPosts] = useState<FeedbackPost[]>(initialPosts);
  const [realtimeStatus, setRealtimeStatus] = useState<
    "connecting" | "live" | "offline"
  >("connecting");
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<FeedbackPostType>("announcement");
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const { user, profile } = useSupabaseAuth();

  const canPublish =
    profile?.role === "admin" || profile?.role === "employee_marketing";

  useEffect(() => {
    if (initialPosts.length > 0) {
      setPosts(initialPosts);
    }
  }, [initialPosts]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setRealtimeStatus("offline");
      return;
    }

    const supabase = createBrowserSupabaseClient();

    if (initialPosts.length === 0) {
      void supabase
        .from("feedback_posts")
        .select("*")
        .eq("is_live", true)
        .order("created_at", { ascending: false })
        .limit(6)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setPosts(data);
          }
        });
    }

    const channel = supabase
      .channel(`gdi-live-feedback-${platformOrigin}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "feedback_posts",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as FeedbackPost;
            if (!inserted.is_live) return;
            setPosts((prev) => {
              if (prev.some((item) => item.id === inserted.id)) return prev;
              return [inserted, ...prev].slice(0, 12);
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as FeedbackPost;
            setPosts((prev) => {
              if (!updated.is_live) {
                return prev.filter((item) => item.id !== updated.id);
              }
              const exists = prev.some((item) => item.id === updated.id);
              if (exists) {
                return prev.map((item) =>
                  item.id === updated.id ? updated : item
                );
              }
              return [updated, ...prev].slice(0, 12);
            });
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id?: string })?.id;
            if (deletedId) {
              setPosts((prev) => prev.filter((item) => item.id !== deletedId));
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeStatus("offline");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [platformOrigin, initialPosts.length]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || !user || !canPublish) return;

    setSubmitting(true);
    setPostError(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const authorName = profile?.full_name || "GDI Master OS";

      const { data, error } = await supabase
        .from("feedback_posts")
        .insert({
          author_name: authorName,
          platform_origin: platformOrigin,
          content: trimmed,
          type: postType,
          created_by: user.id,
          is_live: true,
        })
        .select("*")
        .single();

      if (error) {
        setPostError(error.message);
      } else if (data) {
        setPosts((prev) =>
          prev.some((item) => item.id === data.id) ? prev : [data, ...prev]
        );
        setContent("");
      }
    } catch (err) {
      setPostError(err instanceof Error ? err.message : "Failed to publish.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ash-mid pb-5">
        <div>
          <p className="font-body text-xs font-bold uppercase tracking-[0.2em] text-cherry">
            Shared Cross-Platform Feed
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-nearblack sm:text-3xl">
            Live Academy Testimonials &amp; Market Desk
          </h3>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-ash-mid bg-white px-4 py-1.5 font-body text-xs shadow-card">
          <span
            className={`h-2 w-2 rounded-full ${
              realtimeStatus === "live"
                ? "animate-pulse bg-emerald-500"
                : realtimeStatus === "connecting"
                  ? "bg-sapphire"
                  : "bg-steel"
            }`}
          />
          <span className="font-semibold text-nearblack">
            {realtimeStatus === "live"
              ? "Supabase Realtime · Live"
              : realtimeStatus === "connecting"
                ? "Connecting Realtime…"
                : "Verified Snapshot"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {posts.map((post) => {
          const meta = TYPE_META[post.type] ?? TYPE_META.feedback;
          return (
            <article
              key={post.id}
              className="gem-card gem-card-interactive flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-steel">
                    {post.platform_origin}
                  </span>
                </div>
                <p className="mt-4 font-body text-[15px] leading-relaxed text-nearblack">
                  &ldquo;{post.content}&rdquo;
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-ash-light pt-3.5 font-body text-xs text-steel">
                <span className="font-semibold text-sapphire-deep">
                  {post.author_name}
                </span>
                <time dateTime={post.created_at}>
                  {new Date(post.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </time>
              </div>
            </article>
          );
        })}
      </div>

      {canPublish ? (
        <form
          onSubmit={handleSubmit}
          className="gem-card space-y-3 p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={postType}
              onChange={(e) => setPostType(e.target.value as FeedbackPostType)}
              className="rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-sm text-nearblack focus:border-sapphire focus:outline-none"
            >
              <option value="announcement">Announcement</option>
              <option value="market_update">Market Desk</option>
              <option value="testimonial">Testimonial</option>
              <option value="feedback">Feedback</option>
            </select>
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Publish live broadcast to Academy, Service Hub & Online Shop…"
              maxLength={280}
              className="flex-1 rounded-lg border border-ash-mid bg-white px-4 py-2.5 font-body text-sm text-nearblack placeholder-steel focus:border-sapphire focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="btn-gem-blue !px-6 !py-2.5"
            >
              {submitting ? "Broadcasting…" : "Publish Live"}
            </button>
          </div>
          {postError ? (
            <p className="font-body text-xs text-cherry">{postError}</p>
          ) : null}
        </form>
      ) : (
        <p className="font-body text-xs text-steel">
          Real-time updates stream simultaneously across GDI Academy, Service
          Hub, and 360° Online Shop via{" "}
          <code className="font-semibold text-sapphire-deep">
            public.feedback_posts
          </code>
          .
        </p>
      )}
    </div>
  );
}
