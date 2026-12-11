import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { loadAdminPayload } from "@/lib/admin-loader";
import {
  VALID_ADMIN_SECTIONS,
  type AdminSectionKey,
} from "@/lib/admin-sections";

export const dynamic = "force-dynamic";

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!VALID_ADMIN_SECTIONS.has(section)) {
    notFound();
  }

  const initial = await loadAdminPayload();
  return (
    <AdminDashboard
      initial={initial}
      initialTab={section as AdminSectionKey}
    />
  );
}
