"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Video } from "lucide-react";
import type { Course, OnlineClass } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { SectionHeader } from "@gdi/ui";

export default function MasterOsOnlineClassesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<OnlineClass[]>([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [zoomLink, setZoomLink] = useState("");
  const [whatsappGroup, setWhatsappGroup] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  async function loadAll() {
    const supabase = createBrowserSupabaseClient();
    const [coursesRes, classesRes] = await Promise.all([
      supabase
        .from("courses")
        .select("*")
        .order("title", { ascending: true }),
      supabase
        .from("online_classes")
        .select("*")
        .order("scheduled_at", { ascending: false }),
    ]);
    setCourses(coursesRes.data ?? []);
    setClasses(classesRes.data ?? []);
    if (!courseId && coursesRes.data?.[0]) {
      setCourseId(coursesRes.data[0].id);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!courseId || !scheduledAt) return;
    const supabase = createBrowserSupabaseClient();
    await supabase.from("online_classes").insert({
      course_id: courseId,
      title: title.trim() || "Live Online Cohort Session",
      zoom_link: zoomLink.trim() || null,
      whatsapp_group: whatsappGroup.trim() || null,
      scheduled_at: new Date(scheduledAt).toISOString(),
    });
    setTitle("");
    setZoomLink("");
    setWhatsappGroup("");
    await loadAll();
  }

  async function removeClass(id: string) {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("online_classes").delete().eq("id", id);
    await loadAll();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Live Delivery"
        title="Online Class Scheduler (Zoom & WhatsApp)"
        description="Assign Zoom meeting links and cohort WhatsApp groups protected by enrollment-based RLS."
      />

      <form onSubmit={handleAdd} className="gem-card space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            required
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <input
            type="datetime-local"
            required
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Session Title (e.g. Module 2: Pleochroism & Dichroscope)"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="url"
            value={zoomLink}
            onChange={(e) => setZoomLink(e.target.value)}
            placeholder="https://zoom.us/j/..."
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="url"
            value={whatsappGroup}
            onChange={(e) => setWhatsappGroup(e.target.value)}
            placeholder="https://chat.whatsapp.com/..."
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
        </div>

        <button type="submit" className="btn-gem-blue">
          <Plus className="h-4 w-4" /> Schedule Online Class
        </button>
      </form>

      <div className="space-y-3">
        {classes.map((cls) => (
          <div
            key={cls.id}
            className="gem-card flex flex-wrap items-center justify-between gap-3 p-5"
          >
            <div>
              <p className="flex items-center gap-2 font-body text-sm font-semibold text-nearblack">
                <Video className="h-4 w-4 text-sapphire" />
                <span>{cls.title || "Online Session"}</span>
              </p>
              <p className="mt-1 font-body text-xs text-steel">
                {new Date(cls.scheduled_at).toLocaleString()} ·{" "}
                {cls.zoom_link || "No Zoom link"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeClass(cls.id)}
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
