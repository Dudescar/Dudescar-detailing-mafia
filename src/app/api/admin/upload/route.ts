import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Supabase Storage uploads are disabled. All images and videos upload directly to Cloudinary.",
    },
    { status: 410 }
  );
}
