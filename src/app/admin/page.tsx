import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { loadAdminPayload } from "@/lib/admin-loader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const initial = await loadAdminPayload();
  return <AdminDashboard initial={initial} initialTab="dashboard" />;
}
