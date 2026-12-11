import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { loadAdminPayload } from "@/lib/admin-loader";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const initial = await loadAdminPayload();
  return <AdminDashboard initial={initial} initialTab="dashboard" />;
}
