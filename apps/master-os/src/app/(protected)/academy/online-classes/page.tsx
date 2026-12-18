"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Video } from "lucide-react";
import { useSupabaseAuth } from "@gdi/auth";
import type { Course, OnlineClass } from "@gdi/supabase";
import { getSafeHttpsUrl, isValidUuid } from "@gdi/supabase/security";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { SectionHeader } from "@gdi/ui";

export default function MasterOsOnlineClassesPage() {
  const { profile } = useSupabaseAuth();
  const canManage = profile?.role === "admin" || profile?.role === "teacher";
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<OnlineClass[]>([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [zoomLink, setZoomLink] = useState("");
  const [whatsappGroup, setWhatsappGroup] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!canManage) {
      setCourses([]);
      setClasses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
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
      if (coursesRes.error || classesRes.error) throw new Error("load_failed");
      const nextCourses = coursesRes.data ?? [];
      setCourses(nextCourses);
      setClasses(classesRes.data ?? []);
      setCourseId((current) => current || nextCourses[0]?.id || "");
      setActionError(null);
    } catch {
      setCourses([]);
      setClasses([]);
      setActionError("Online classes could not be loaded. Check staff access and retry.");
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!canManage) {
      setActionError("Only administrators and teachers may schedule online classes.");
      return;
    }
    if (!isValidUuid(courseId)) {
      setActionError("Select a valid course before scheduling a class.");
      return;
    }
    const scheduledDate = new Date(scheduledAt);
    if (!scheduledAt || Number.isNaN(scheduledDate.getTime())) {
      setActionError("Choose a valid class date and time.");
      return;
    }
    const safeZoomLink = zoomLink.trim() ? getSafeHttpsUrl(zoomLink.trim()) : null;
    const safeWhatsappGroup = whatsappGroup.trim() ? getSafeHttpsUrl(whatsappGroup.trim()) : null;
    if ((zoomLink.trim() && !safeZoomLink) || (whatsappGroup.trim() && !safeWhatsappGroup)) {
      setActionError("Meeting and cohort links must be valid HTTPS URLs.");
      return;
    }

    setSaving(true);
    setActionError(null);
    setStatusMessage(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("online_classes").insert({
        course_id: courseId,
        title: title.trim().slice(0, 180) || "Live Online Cohort Session",
        zoom_link: safeZoomLink,
        whatsapp_group: safeWhatsappGroup,
        scheduled_at: scheduledDate.toISOString(),
      });
      if (error) throw error;
      setTitle("");
      setZoomLink("");
      setWhatsappGroup("");
      setScheduledAt("");
      setStatusMessage("Online class scheduled.");
      await loadAll();
    } catch {
      setActionError("The class could not be scheduled. Confirm your role and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function removeClass(id: string) {
    if (!canManage || saving) return;
    setSaving(true);
    setActionError(null);
    setStatusMessage(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("online_classes").delete().eq("id", id);
      if (error) throw error;
      setStatusMessage("Online class removed.");
      await loadAll();
    } catch {
      setActionError("The class could not be removed. Confirm your role and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Live Delivery"
        title="Online Class Scheduler (Zoom & WhatsApp)"
        description="Manage cohort sessions. Student links remain hidden until the hosted enrollment and class-access policies are verified."
      />

      {actionError ? <p role="alert" className="rounded-xl border border-cherry/30 bg-cherry/10 p-4 font-body text-xs font-semibold text-cherry">{actionError}</p> : null}
      {statusMessage ? <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-4 font-body text-xs font-semibold text-emerald-700">{statusMessage}</p> : null}

      {canManage ? (
        <form onSubmit={handleAdd} className="gem-card space-y-4 p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 font-body text-xs font-semibold text-nearblack">
              <span>Course</span>
              <select
                id="online-class-course"
                required
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                className="w-full rounded-lg border border-ash-mid bg-ash-light px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
              >
                <option value="">Select course…</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
            </label>
            <label className="space-y-1 font-body text-xs font-semibold text-nearblack">
              <span>Scheduled date and time</span>
              <input
                id="online-class-scheduled-at"
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)}
                className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1 font-body text-xs font-semibold text-nearblack">
            <span>Session title</span>
            <input
              type="text"
              maxLength={180}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Module 2: Pleochroism & Dichroscope"
              className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 font-body text-xs font-semibold text-nearblack">
              <span>Zoom meeting URL (optional, HTTPS only)</span>
              <input
                type="url"
                value={zoomLink}
                onChange={(event) => setZoomLink(event.target.value)}
                placeholder="https://zoom.us/j/..."
                className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
              />
            </label>
            <label className="space-y-1 font-body text-xs font-semibold text-nearblack">
              <span>WhatsApp group URL (optional, HTTPS only)</span>
              <input
                type="url"
                value={whatsappGroup}
                onChange={(event) => setWhatsappGroup(event.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
              />
            </label>
          </div>

          <button type="submit" disabled={saving || courses.length === 0} className="btn-gem-blue disabled:opacity-60">
            <Plus className="h-4 w-4" />
            <span>{saving ? "Saving…" : "Schedule Online Class"}</span>
          </button>
        </form>
      ) : (
        <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 font-body text-xs text-amber-900">
          Class scheduling is limited to administrators and teachers.
        </p>
      )}

      <div className="space-y-3">
        {loading ? (
          <div role="status" className="gem-card p-6 text-center font-body text-sm text-steel">Loading online classes…</div>
        ) : classes.length === 0 ? (
          <div className="gem-card p-6 text-center font-body text-sm text-steel">No online classes are currently available.</div>
        ) : classes.map((onlineClass) => (
          <div key={onlineClass.id} className="gem-card flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="flex items-center gap-2 font-body text-sm font-semibold text-nearblack">
                <Video className="h-4 w-4 text-sapphire" />
                <span>{onlineClass.title || "Online Session"}</span>
              </p>
              <p className="mt-1 font-body text-xs text-steel">
                {new Date(onlineClass.scheduled_at).toLocaleString()} · {onlineClass.zoom_link || "No Zoom link"}
              </p>
            </div>
            {canManage ? (
              <button
                type="button"
                aria-label={`Remove online class ${onlineClass.title || "session"}`}
                disabled={saving}
                onClick={() => void removeClass(onlineClass.id)}
                className="rounded-lg border border-cherry/30 bg-cherry/10 p-2 text-cherry hover:bg-cherry/20 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
