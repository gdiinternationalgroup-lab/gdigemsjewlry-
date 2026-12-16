"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import { getSafeHttpsUrl, type Course, type LibraryItem, type LibraryItemType } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsLibraryPage() {
  const { profile } = useSupabaseAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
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
    const [{ data: itemData, error: itemError }, { data: courseData }] = await Promise.all([
      supabase.from("library_items").select("*").order("created_at", { ascending: false }),
      supabase.from("courses").select("*").eq("is_active", true).order("title"),
    ]);
    if (itemError) setErrorMessage("Library items could not be loaded.");
    setItems(itemData ?? []);
    setCourses(courseData ?? []);
  }

  useEffect(() => {
    void loadItems();
  }, []);

  async function handlePublish(event: React.FormEvent) {
    event.preventDefault();
    if (!(profile?.role === "admin" || profile?.role === "employee_marketing")) {
      setErrorMessage("Only administrators and marketing staff may publish library content.");
      return;
    }
    if (!isFree && !courseId) {
      setErrorMessage("Select the course that grants access to this restricted item.");
      return;
    }
    if (file && (file.size > 20 * 1024 * 1024 || !["application/pdf", "image/png", "image/jpeg"].includes(file.type))) {
      setErrorMessage("Choose a PDF, PNG or JPEG file no larger than 20 MB.");
      return;
    }
    const safeVideoUrl = videoUrl.trim() ? getSafeHttpsUrl(videoUrl.trim()) : null;
    if (videoUrl.trim() && !safeVideoUrl) {
      setErrorMessage("Video link must be a valid HTTPS URL.");
      return;
    }
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const supabase = createBrowserSupabaseClient();
      let storagePath: string | null = null;

      if (file) {
        const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
        if (!["pdf", "png", "jpg", "jpeg"].includes(extension)) {
          throw new Error("Unsupported file extension.");
        }
        storagePath = `${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("library-content")
          .upload(storagePath, file, { upsert: false, contentType: file.type, cacheControl: "60" });
        if (uploadError) throw uploadError;
      }

      const { error: insertError } = await supabase.from("library_items").insert({
        title: title.trim().slice(0, 180),
        summary: summary.trim().slice(0, 600) || null,
        body: body.trim().slice(0, 20000) || null,
        type,
        is_free: isFree,
        course_id: isFree ? null : courseId,
        file_url: storagePath,
        content_url: storagePath,
        video_url: safeVideoUrl,
      });
      if (insertError) throw insertError;

      setTitle("");
      setSummary("");
      setBody("");
      setVideoUrl("");
      setFile(null);
      setCourseId("");
      setSuccessMessage("Library item published with private file storage.");
      await loadItems();
    } catch {
      setErrorMessage("The item could not be published. Check access, course mapping and file type.");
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
        description="Uploads are private by default. Restricted publications require an active course mapping; public items must be explicitly marked free."
      />

      {errorMessage ? <p role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 text-xs font-semibold text-cherry">{errorMessage}</p> : null}
      {successMessage ? <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-4 text-xs font-semibold text-emerald-700">{successMessage}</p> : null}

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
              accept="application/pdf,image/png,image/jpeg"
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
            <span>Free Public Tier (uncheck for course-restricted)</span>
          </label>
        </div>

        {!isFree ? (
          <select required value={courseId} onChange={(event) => setCourseId(event.target.value)} className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 text-xs">
            <option value="">Select granting course…</option>
            {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        ) : null}

        <button type="submit" disabled={saving || !(profile?.role === "admin" || profile?.role === "employee_marketing")} className="btn-gem-blue disabled:opacity-60">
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
                  {item.is_free ? "Free" : item.course_id ? "Course-restricted" : "Restricted — no course mapped"}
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
