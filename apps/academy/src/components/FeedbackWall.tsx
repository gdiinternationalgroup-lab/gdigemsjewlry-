"use client";

import { LiveFeedbackWall } from "@gdi/feedback-wall";
import type { FeedbackPost, PlatformOrigin } from "@gdi/supabase";

export function FeedbackWall({
  initialPosts = [],
  platformOrigin = "academy",
}: {
  initialPosts?: FeedbackPost[];
  platformOrigin?: PlatformOrigin;
}) {
  return (
    <LiveFeedbackWall
      initialPosts={initialPosts}
      platformOrigin={platformOrigin}
    />
  );
}
