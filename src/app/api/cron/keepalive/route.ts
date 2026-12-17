import { NextResponse, type NextRequest } from "next/server";
import {
  createPublicSupabaseClient,
  createServiceRoleSupabaseClient,
} from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (process.env.NODE_ENV === "production" && !cronSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET must be set in production." },
      { status: 500 }
    );
  }

  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const now = new Date().toISOString();
  const client =
    createServiceRoleSupabaseClient() ?? createPublicSupabaseClient();

  if (!client) {
    return NextResponse.json(
      { ok: false, error: "Supabase is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Single ultra-lightweight HEAD query (0 row payload) to prevent 7-day Supabase pause
  const { error } = await client
    .from("site_settings")
    .select("id", { head: true })
    .limit(1);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, mode: "lightweight-ping", pingedAt: now },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
