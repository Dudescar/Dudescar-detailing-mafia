import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { loadAdminPayload } from "@/lib/admin-loader";
import {
  normalizeAdminSection,
  VALID_ADMIN_SECTIONS,
} from "@/lib/admin-sections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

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
      initialTab={normalizeAdminSection(section)}
    />
  );
}
