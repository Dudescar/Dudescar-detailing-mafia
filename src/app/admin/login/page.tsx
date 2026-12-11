import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { configured, user } = await getAdminSession();
  if (user) {
    redirect("/admin");
  }

  const params = await searchParams;

  return (
    <AdminLoginForm
      supabaseConfigured={configured}
      initialError={
        params.error === "unauthorized"
          ? "This account is not listed in ADMIN_EMAILS."
          : undefined
      }
    />
  );
}
