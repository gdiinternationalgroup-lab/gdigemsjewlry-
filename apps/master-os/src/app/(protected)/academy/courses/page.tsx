"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Course, CourseCategory } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CourseCategory>("online");
  const [duration, setDuration] = useState("8 Weeks");
  const [format, setFormat] = useState("Live Zoom + Lab Kit");
  const [nvqLevel, setNvqLevel] = useState("NVQ Level 3");
  const [price, setPrice] = useState("95000");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadCourses() {
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false });
    setCourses(data ?? []);
  }

  useEffect(() => {
    void loadCourses();
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      await supabase.from("courses").insert({
        slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
        title: title.trim(),
        category,
        duration,
        format,
        nvq_level: nvqLevel || null,
        price: Number(price),
        currency: "LKR",
        description: description.trim() || null,
        is_active: true,
      });

      setTitle("");
      setDescription("");
      await loadCourses();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(course: Course) {
    const supabase = createBrowserSupabaseClient();
    await supabase
      .from("courses")
      .update({ is_active: !course.is_active })
      .eq("id", course.id);
    await loadCourses();
  }

  async function deleteCourse(id: string) {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("courses").delete().eq("id", id);
    await loadCourses();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Curriculum Management"
        title="Courses CRUD"
        description="Create, publish, pause, or delete programs across all 6 GDI Academy course categories."
      />

      <form onSubmit={handleCreate} className="gem-card space-y-4 p-6">
        <h2 className="font-display text-base font-bold text-nearblack">
          Add New Course
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Course Title"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none sm:col-span-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CourseCategory)}
            className="rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          >
            <option value="online">Online</option>
            <option value="20-day">20-Day</option>
            <option value="full-time">Full-Time</option>
            <option value="weekend">Weekend</option>
            <option value="residential">Residential</option>
            <option value="vip-1-on-1">VIP 1-on-1</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="text"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            placeholder="Format"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="text"
            value={nvqLevel}
            onChange={(e) => setNvqLevel(e.target.value)}
            placeholder="NVQ Level"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="number"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Tuition (LKR)"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
        </div>

        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Course syllabus & learning outcomes…"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
        />

        <button type="submit" disabled={saving} className="btn-gem-blue">
          <Plus className="h-4 w-4" />
          <span>{saving ? "Saving…" : "Publish Course"}</span>
        </button>
      </form>

      <div className="space-y-3">
        {courses.map((course) => (
          <div
            key={course.id}
            className="gem-card flex flex-wrap items-center justify-between gap-3 p-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="sapphire">{course.category}</Badge>
                <Badge tone={course.is_active ? "emerald" : "silver"}>
                  {course.is_active ? "Active" : "Hidden"}
                </Badge>
              </div>
              <h3 className="mt-2 font-body text-base font-semibold text-nearblack">
                {course.title}
              </h3>
              <p className="font-body text-xs text-steel">
                {course.currency} {Number(course.price).toLocaleString()} ·{" "}
                {course.duration}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleActive(course)}
                className="btn-ghost !px-3.5 !py-2 !text-xs"
              >
                {course.is_active ? "Pause" : "Activate"}
              </button>
              <button
                type="button"
                onClick={() => deleteCourse(course.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-cherry/30 bg-cherry/10 px-3 py-2 font-body text-xs font-semibold text-cherry hover:bg-cherry/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
