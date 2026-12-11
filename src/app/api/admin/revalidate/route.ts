import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { SITE_CONTENT_TAG } from "@/lib/cms";

export async function POST() {
  const { user } = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag(SITE_CONTENT_TAG);
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/services");
  revalidatePath("/gallery");
  revalidatePath("/testimonials");
  revalidatePath("/contact");

  return NextResponse.json({ ok: true, revalidatedAt: new Date().toISOString() });
}
