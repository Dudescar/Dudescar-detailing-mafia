import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { SITE_CONTENT_TAG } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/public";

const SINGLETON_TABLES = new Set(["site_settings", "hero_content"]);

const ALLOWED_TABLES = new Set([
  "site_settings",
  "hero_content",
  "studio_stats",
  "services",
  "process_steps",
  "brands",
  "gallery_items",
  "enquiries",
  "testimonials",
  "why_choose_us_items",
]);

function refreshPublicCache() {
  revalidateTag(SITE_CONTENT_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/services");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/ml/services");
  revalidatePath("/ml/services/[slug]", "page");
  revalidatePath("/gallery");
  revalidatePath("/contact");
  revalidatePath("/sitemap.xml");
}

function sanitizePayload(
  table: string,
  raw: Record<string, unknown>
): Record<string, unknown> {
  const clean = { ...raw };
  delete clean.id;
  delete clean.created_at;
  delete clean.updated_at;

  if (table === "services") {
    delete clean.features;
    if (typeof clean.title === "string" && (!clean.slug || typeof clean.slug !== "string")) {
      clean.slug = clean.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }
  }

  return clean;
}

async function validateGalleryConstraints(
  supabase: NonNullable<Awaited<ReturnType<typeof getAdminSession>>["supabase"]>,
  cleanData: Record<string, unknown>,
  excludeId?: string
): Promise<string | null> {
  if (cleanData.media_type === "video") {
    let query = supabase
      .from("gallery_items")
      .select("id")
      .eq("media_type", "video");
    if (excludeId) query = query.neq("id", excludeId);
    const { data: existingVideos } = await query;
    if ((existingVideos ?? []).length > 0) {
      return "Only 1 video is allowed in Gallery. Delete or replace the existing video first.";
    }
  }

  if (cleanData.show_on_home === true) {
    let query = supabase
      .from("gallery_items")
      .select("id")
      .eq("show_on_home", true);
    if (excludeId) query = query.neq("id", excludeId);
    const { data: existingFeatured } = await query;
    if ((existingFeatured ?? []).length >= 3) {
      return "Only 3 gallery items can be featured on the homepage. Untick another item first.";
    }
  }

  return null;
}

export async function GET() {
  const { configured, user, supabase } = await getAdminSession();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    settingsRes,
    heroRes,
    statsRes,
    servicesRes,
    processRes,
    brandsRes,
    galleryRes,
    testimonialsRes,
    enquiriesRes,
    keepaliveRes,
    whyChooseRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("hero_content").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("studio_stats")
      .select("id, value, label, is_highlighted, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("process_steps")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("brands")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("gallery_items")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("keepalive_pings")
      .select("last_ping_at, ping_count")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("why_choose_us_items")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  const errors = [
    settingsRes.error,
    heroRes.error,
    statsRes.error,
    servicesRes.error,
    processRes.error,
    brandsRes.error,
    galleryRes.error,
    testimonialsRes.error,
    enquiriesRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    return NextResponse.json(
      { error: errors[0]?.message ?? "Failed to fetch CMS data." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    settings: settingsRes.data,
    hero: heroRes.data,
    stats: statsRes.data ?? [],
    services: servicesRes.data ?? [],
    serviceFeatures: [],
    processSteps: processRes.data ?? [],
    brands: brandsRes.data ?? [],
    categories: [],
    gallery: galleryRes.data ?? [],
    testimonials: testimonialsRes.data ?? [],
    enquiries: enquiriesRes.data ?? [],
    keepalive: keepaliveRes.data ?? null,
    whyChooseUs: whyChooseRes.error ? [] : (whyChooseRes.data ?? []),
  });
}

export async function PUT(request: NextRequest) {
  const { user, supabase } = await getAdminSession();
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    table?: string;
    id?: string | number;
    data?: Record<string, unknown>;
  } | null;

  if (!body?.table || !ALLOWED_TABLES.has(body.table) || !body.data) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const cleanData = sanitizePayload(body.table, body.data);

  const db = createServiceRoleSupabaseClient() ?? supabase;

  if (SINGLETON_TABLES.has(body.table)) {
    let { data, error } = await db
      .from(body.table)
      .upsert({ id: 1, ...cleanData }, { onConflict: "id" })
      .select()
      .single();

    if (
      error &&
      body.table === "site_settings" &&
      /(address_(area|district|state|country|pin)|why_choose_|(about|services|gallery|contact)_banner_)/i.test(
        error.message
      )
    ) {
      const fallbackData = { ...cleanData };
      if (/address_(area|district|state|country|pin)/i.test(error.message)) {
        delete fallbackData.address_area;
        delete fallbackData.address_district;
        delete fallbackData.address_state;
        delete fallbackData.address_country;
        delete fallbackData.address_pin;
      }
      if (/why_choose_/i.test(error.message)) {
        delete fallbackData.why_choose_index;
        delete fallbackData.why_choose_title;
        delete fallbackData.why_choose_image_url;
        delete fallbackData.why_choose_image_public_id;
        delete fallbackData.why_choose_image_alt;
      }
      if (/(about|services|gallery|contact)_banner_/i.test(error.message)) {
        delete fallbackData.about_banner_url;
        delete fallbackData.about_banner_public_id;
        delete fallbackData.services_banner_url;
        delete fallbackData.services_banner_public_id;
        delete fallbackData.gallery_banner_url;
        delete fallbackData.gallery_banner_public_id;
        delete fallbackData.contact_banner_url;
        delete fallbackData.contact_banner_public_id;
      }
      const retry = await db
        .from(body.table)
        .upsert({ id: 1, ...fallbackData }, { onConflict: "id" })
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    refreshPublicCache();
    return NextResponse.json({ data });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Missing record id." }, { status: 400 });
  }

  if (body.table === "gallery_items") {
    const constraintErr = await validateGalleryConstraints(
      db,
      cleanData,
      String(body.id)
    );
    if (constraintErr) {
      return NextResponse.json({ error: constraintErr }, { status: 400 });
    }
  }

  const { data, error } = await db
    .from(body.table)
    .update(cleanData)
    .eq("id", body.id)
    .select()
    .single();

  if (error) {
    if (
      body.table === "services" &&
      /(gallery_images|faqs)/i.test(error.message)
    ) {
      return NextResponse.json(
        {
          error:
            "Please run supabase/migrations/006_service_details_media_faqs.sql in Supabase SQL Editor first to enable service gallery images and Q&As.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (body.table !== "enquiries") {
    refreshPublicCache();
  }
  return NextResponse.json({ data });
}

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAdminSession();
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    table?: string;
    data?: Record<string, unknown>;
  } | null;

  if (
    !body?.table ||
    !ALLOWED_TABLES.has(body.table) ||
    SINGLETON_TABLES.has(body.table) ||
    !body.data
  ) {
    return NextResponse.json({ error: "Invalid create payload." }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient() ?? supabase;
  const cleanData = sanitizePayload(body.table, body.data);

  if (body.table === "gallery_items") {
    const constraintErr = await validateGalleryConstraints(db, cleanData);
    if (constraintErr) {
      return NextResponse.json({ error: constraintErr }, { status: 400 });
    }
  }

  if (body.table === "process_steps" || body.table === "studio_stats") {
    const maxLimit = body.table === "process_steps" ? 3 : 4;
    const { count, error: countErr } = await db
      .from(body.table)
      .select("id", { count: "exact", head: true });
    if (countErr) {
      return NextResponse.json({ error: countErr.message }, { status: 400 });
    }
    if ((count ?? 0) >= maxLimit) {
      return NextResponse.json(
        {
          error:
            body.table === "process_steps"
              ? "Limit reached (3/3). Delete an existing process step before adding a new one."
              : "Limit reached (4/4). Delete an existing studio highlight before adding a new one.",
        },
        { status: 400 }
      );
    }
  }

  const { data, error } = await db
    .from(body.table)
    .insert(cleanData)
    .select()
    .single();

  if (error) {
    if (
      body.table === "services" &&
      /(gallery_images|faqs)/i.test(error.message)
    ) {
      return NextResponse.json(
        {
          error:
            "Please run supabase/migrations/006_service_details_media_faqs.sql in Supabase SQL Editor first to enable service gallery images and Q&As.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (body.table !== "enquiries") {
    refreshPublicCache();
  }
  return NextResponse.json({ data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const { user, supabase } = await getAdminSession();
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    table?: string;
    id?: string;
  } | null;

  if (
    !body?.table ||
    !ALLOWED_TABLES.has(body.table) ||
    SINGLETON_TABLES.has(body.table) ||
    !body.id
  ) {
    return NextResponse.json({ error: "Invalid delete payload." }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient() ?? supabase;
  const { error } = await db.from(body.table).delete().eq("id", body.id);

  if (error) {
    if (
      body.table === "services" &&
      /(gallery_images|faqs)/i.test(error.message)
    ) {
      return NextResponse.json(
        {
          error:
            "Please run supabase/migrations/006_service_details_media_faqs.sql in Supabase SQL Editor first to enable service gallery images and Q&As.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (body.table !== "enquiries") {
    refreshPublicCache();
  }
  return NextResponse.json({ ok: true });
}
