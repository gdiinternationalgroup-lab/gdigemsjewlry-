import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@gdi/supabase";
import { createServerSupabaseClient } from "@gdi/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" };

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { status: "not_ready", dependencies: { supabase: "not_configured" } },
      { status: 503, headers: NO_STORE },
    );
  }

  try {
    const supabase = await createServerSupabaseClient();
    const probe = Promise.all([
      supabase.from("courses").select("id", { head: true }).limit(1),
      supabase.from("library_items").select("id", { head: true }).limit(1),
      supabase.from("events").select("id", { head: true }).limit(1),
      supabase.from("products").select("id", { head: true }).limit(1),
      supabase.from("jobs").select("id", { head: true }).limit(1),
    ]);
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("probe_timeout")), 4_000);
    });
    const results = await Promise.race([probe, timeout]);
    const ready = results.every(({ error }) => !error);

    return NextResponse.json(
      {
        status: ready ? "ready" : "not_ready",
        dependencies: {
          supabaseRest: ready ? "ok" : "error",
          essentialQueries: ready ? "ok" : "error",
        },
        checkedAt: new Date().toISOString(),
      },
      { status: ready ? 200 : 503, headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      {
        status: "not_ready",
        dependencies: { supabaseRest: "unavailable" },
        checkedAt: new Date().toISOString(),
      },
      { status: 503, headers: NO_STORE },
    );
  }
}
