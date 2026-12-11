import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  createPublicSupabaseClient,
  createServiceRoleSupabaseClient,
} from "@/lib/supabase/public";
import {
  buildWhatsAppUrl,
  formatEnquiryWhatsAppMessage,
} from "@/lib/whatsapp";

function generateReferenceNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `DCDM-${y}${m}${d}-${rand}`;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    fullName?: string;
    mobileNumber?: string;
    whatsappNumber?: string;
    email?: string;
    vehicleBrand?: string;
    vehicleModel?: string;
    vehicleType?: string;
    vehicleRegistration?: string;
    vehicleColor?: string;
    selectedServiceIds?: string[];
    selectedServiceNames?: string[];
    additionalRequirements?: string;
    preferredDate?: string | null;
    preferredTime?: string;
    message?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const fullName = (body.fullName ?? "").trim();
  const mobileNumber = (body.mobileNumber ?? "").trim();
  const vehicleBrand = (body.vehicleBrand ?? "").trim();
  const vehicleModel = (body.vehicleModel ?? "").trim();
  const vehicleType = (body.vehicleType ?? "").trim();

  if (!fullName || mobileNumber.replace(/[^0-9]/g, "").length < 7) {
    return NextResponse.json(
      { error: "Full name and a valid mobile number are required." },
      { status: 400 }
    );
  }

  if (!vehicleBrand || !vehicleModel || !vehicleType) {
    return NextResponse.json(
      { error: "Vehicle brand, model, and type are required." },
      { status: 400 }
    );
  }

  const supabase =
    createServiceRoleSupabaseClient() ?? createPublicSupabaseClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  const referenceNumber = generateReferenceNumber();
  const selectedServiceIds = Array.isArray(body.selectedServiceIds)
    ? body.selectedServiceIds.filter((id) => typeof id === "string")
    : [];
  const selectedServiceNames = Array.isArray(body.selectedServiceNames)
    ? body.selectedServiceNames.filter((name) => typeof name === "string")
    : [];

  const whatsappNumber = (body.whatsappNumber ?? "").trim();
  const email = (body.email ?? "").trim();
  const vehicleRegistration = (body.vehicleRegistration ?? "").trim();
  const vehicleColor = (body.vehicleColor ?? "").trim();
  const additionalRequirements = (body.additionalRequirements ?? "").trim();
  const preferredDate = body.preferredDate ? String(body.preferredDate).slice(0, 10) : null;
  const preferredTime = (body.preferredTime ?? "").trim();
  const message = (body.message ?? "").trim();

  const { error: insertError } = await supabase.from("enquiries").insert({
    reference_number: referenceNumber,
    full_name: fullName,
    mobile_number: mobileNumber,
    whatsapp_number: whatsappNumber,
    email,
    vehicle_brand: vehicleBrand,
    vehicle_model: vehicleModel,
    vehicle_type: vehicleType,
    vehicle_registration: vehicleRegistration,
    vehicle_color: vehicleColor,
    selected_service_ids: selectedServiceIds,
    selected_service_names: selectedServiceNames,
    additional_requirements: additionalRequirements,
    preferred_date: preferredDate,
    preferred_time: preferredTime,
    message,
    status: "New",
  });

  if (insertError) {
    return NextResponse.json(
      { error: insertError.message || "Failed to save enquiry." },
      { status: 500 }
    );
  }

  const { data: settings } = await supabase
    .from("site_settings")
    .select("whatsapp_number")
    .eq("id", 1)
    .maybeSingle<{ whatsapp_number: string }>();

  const whatsappMessage = formatEnquiryWhatsAppMessage({
    referenceNumber,
    fullName,
    mobileNumber,
    whatsappNumber,
    email,
    vehicleBrand,
    vehicleModel,
    vehicleType,
    vehicleRegistration,
    vehicleColor,
    selectedServiceNames,
    additionalRequirements,
    preferredDate: preferredDate ?? undefined,
    preferredTime,
    message,
  });

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    whatsappMessage
  );

  return NextResponse.json(
    {
      ok: true,
      referenceNumber,
      whatsappUrl,
      whatsappMessage,
    },
    { status: 201 }
  );
}
