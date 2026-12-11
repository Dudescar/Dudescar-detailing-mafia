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
  const serviceClient = createServiceRoleSupabaseClient();

  if (serviceClient) {
    const { data: current } = await serviceClient
      .from("keepalive_pings")
      .select("ping_count")
      .eq("id", 1)
      .maybeSingle<{ ping_count: number }>();

    const nextCount = (current?.ping_count ?? 0) + 1;

    const { error } = await serviceClient.from("keepalive_pings").upsert(
      {
        id: 1,
        last_ping_at: now,
        ping_count: nextCount,
      },
      { onConflict: "id" }
    );

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, mode: "heartbeat-write", pingedAt: now, pingCount: nextCount },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Fallback lightweight read if SUPABASE_SERVICE_ROLE_KEY is not configured yet
  const publicClient = createPublicSupabaseClient();
  if (!publicClient) {
    return NextResponse.json(
      { ok: false, error: "Supabase is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { error } = await publicClient
    .from("site_settings")
    .select("id")
    .limit(1);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, mode: "lightweight-read", pingedAt: now },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
