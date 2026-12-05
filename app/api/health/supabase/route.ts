import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@gdi/supabase";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json({
    ok: isSupabaseConfigured(),
    mode: "static-export",
    project: "GDI Gem and Jewelry Academy",
    projectRef: "arrfwadhuzzpqveuqyvw",
    cloudflareDeployment: "gdigemsjewlry",
  });
}
