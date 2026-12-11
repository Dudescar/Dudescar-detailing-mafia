import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const { user } = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    publicId?: string;
    resourceType?: "image" | "video";
  };

  if (!body.publicId || typeof body.publicId !== "string") {
    return NextResponse.json({ error: "Missing publicId." }, { status: 400 });
  }

  const resourceType = body.resourceType === "video" ? "video" : "image";
  const result = await destroyCloudinaryAsset(body.publicId, resourceType);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error ?? "Delete failed." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
