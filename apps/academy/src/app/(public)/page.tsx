import { AcademyHomeClient } from "@/components/AcademyHomeClient";
import {
  SEED_COURSES,
  SEED_EVENTS,
  SEED_FEEDBACK_POSTS,
  SEED_LIBRARY_ITEMS,
} from "@/data/fallback-catalog";

export default function PublicHomePage() {
  return (
    <AcademyHomeClient
      initialData={{
        courses: SEED_COURSES,
        libraryItems: SEED_LIBRARY_ITEMS,
        feedbackPosts: SEED_FEEDBACK_POSTS,
        events: SEED_EVENTS,
        dbConnected: false,
      }}
    />
  );
}
