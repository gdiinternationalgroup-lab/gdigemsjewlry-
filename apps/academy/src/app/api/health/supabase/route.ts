import { NextResponse } from "next/server";
import { isSupabaseConfigured, getSupabaseEnv } from "@gdi/supabase";
import { createServerSupabaseClient } from "@gdi/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        project: "GDI Gem and Jewelry Academy",
        error: "Supabase environment variables are not configured.",
      },
      { status: 503 }
    );
  }

  const startedAt = Date.now();

  try {
    const { url } = getSupabaseEnv();
    const supabase = await createServerSupabaseClient();

    const [coursesRes, libraryRes, feedbackRes, eventsRes, productsRes] =
      await Promise.all([
        supabase.from("courses").select("id", { count: "exact", head: true }),
        supabase
          .from("library_items")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("feedback_posts")
          .select("id", { count: "exact", head: true }),
        supabase.from("events").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
      ]);

    if (coursesRes.error) {
      return NextResponse.json(
        {
          ok: false,
          project: "GDI Gem and Jewelry Academy",
          host: new URL(url).host,
          error: coursesRes.error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      project: "GDI Gem and Jewelry Academy",
      projectRef: process.env.SUPABASE_PROJECT_REF ?? "arrfwadhuzzpqveuqyvw",
      cloudflareAccountId:
        process.env.CLOUDFLARE_ACCOUNT_ID ?? "1063244ec1a28a62bb524257911cb65f",
      host: new URL(url).host,
      latencyMs: Date.now() - startedAt,
      counts: {
        courses: coursesRes.count ?? 0,
        libraryItems: libraryRes.count ?? 0,
        feedbackPosts: feedbackRes.count ?? 0,
        events: eventsRes.count ?? 0,
        products: productsRes.count ?? 0,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        project: "GDI Gem and Jewelry Academy",
        error: err instanceof Error ? err.message : "Unknown connection error",
      },
      { status: 500 }
    );
  }
}
