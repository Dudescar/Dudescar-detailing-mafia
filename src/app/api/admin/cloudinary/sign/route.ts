import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getCloudinaryConfig, signCloudinaryParams } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const { user } = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = getCloudinaryConfig();
  if (!config) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    folder?: string;
    resourceType?: "image" | "video";
  };

  const resourceType = body.resourceType === "video" ? "video" : "image";
  const cleanFolder =
    (body.folder ?? "dcdm")
      .replace(/[^a-z0-9/_-]/gi, "")
      .replace(/^\/+|\/+$/g, "")
      .toLowerCase() || "dcdm";

  const folder = `dcdm/${cleanFolder}`;
  const timestamp = Math.floor(Date.now() / 1000);

  const signature = signCloudinaryParams({ folder, timestamp }, config.apiSecret);

  return NextResponse.json({
    configured: true,
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    folder,
    resourceType,
  });
}
