import {
  isSupabaseConfigured,
  type Course,
  type FeedbackPost,
  type GemEvent,
  type LibraryItem,
} from "@gdi/supabase";
import { createServerSupabaseClient } from "@gdi/supabase/server";
import { AcademyHomeClient } from "@/components/AcademyHomeClient";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
  let courses: Course[] = [];
  let libraryItems: LibraryItem[] = [];
  let feedbackPosts: FeedbackPost[] = [];
  let events: GemEvent[] = [];
  let dbConnected = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const [coursesRes, libraryRes, feedbackRes, eventsRes] =
        await Promise.all([
          supabase
            .from("courses")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: true }),
          supabase
            .from("library_items")
            .select("*")
            .eq("is_free", true)
            .order("created_at", { ascending: false }),
          supabase
            .from("feedback_posts")
            .select("*")
            .eq("is_live", true)
            .order("created_at", { ascending: false })
            .limit(6),
          supabase
            .from("events")
            .select("*")
            .order("date", { ascending: true })
            .limit(4),
        ]);

      if (!coursesRes.error) {
        dbConnected = true;
        courses = coursesRes.data ?? [];
        libraryItems = libraryRes.data ?? [];
        feedbackPosts = feedbackRes.data ?? [];
        events = eventsRes.data ?? [];
      }
    } catch {
      dbConnected = false;
    }
  }

  return (
    <AcademyHomeClient
      initialData={{
        courses,
        libraryItems,
        feedbackPosts,
        events,
        dbConnected,
      }}
    />
  );
}
