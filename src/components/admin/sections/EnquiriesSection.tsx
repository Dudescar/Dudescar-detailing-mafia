"use client";

import { useMemo, useState } from "react";
import { Eye, MessageCircle, Save, Search, Trash2, X } from "lucide-react";
import {
  PanelCard,
  adminInputClass,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { EnquiryItem, EnquiryStatus, ServiceItem } from "@/types/cms";

const STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "Confirmed",
  "Completed",
  "Cancelled",
];

export function EnquiriesSection({
  enquiries,
  setEnquiries,
  services,
  apiRequest,
  requestConfirm,
  busyKey,
}: {
  enquiries: EnquiryItem[];
  setEnquiries: React.Dispatch<React.SetStateAction<EnquiryItem[]>>;
  services: ServiceItem[];
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
}) {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<EnquiryItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (q) {
        const hay = `${item.full_name} ${item.mobile_number} ${item.reference_number} ${item.vehicle_brand} ${item.vehicle_model}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (dateFilter) {
        const createdDay = item.created_at.slice(0, 10);
        if (item.preferred_date !== dateFilter && createdDay !== dateFilter) {
          return false;
        }
      }
      if (serviceFilter !== "all") {
        const ids = item.selected_service_ids ?? [];
        const names = item.selected_service_names ?? [];
        if (!ids.includes(serviceFilter) && !names.includes(serviceFilter)) {
          return false;
        }
      }
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [enquiries, search, dateFilter, serviceFilter, statusFilter]);

  async function saveEnquiryUpdates() {
    if (!selected) return;
    const { ok, data } = await apiRequest<EnquiryItem>(
      "PUT",
      {
        table: "enquiries",
        id: selected.id,
        data: {
          status: selected.status,
          admin_notes: selected.admin_notes,
        },
      },
      "save-enq",
      `Updated order ${selected.reference_number}.`
    );
    if (ok && data) {
      setEnquiries((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      );
      setSelected(data);
    }
  }

  function deleteEnquiry(item: EnquiryItem) {
    requestConfirm({
      title: `Delete order ${item.reference_number}?`,
      message: `This will permanently delete the booking order from ${item.full_name}.`,
      onConfirm: async () => {
        const { ok } = await apiRequest(
          "DELETE",
          { table: "enquiries", id: item.id },
          `del-enq-${item.id}`,
          `Deleted order ${item.reference_number}.`
        );
        if (ok) {
          setEnquiries((prev) => prev.filter((e) => e.id !== item.id));
          if (selected?.id === item.id) setSelected(null);
        }
      },
    });
  }

  return (
    <PanelCard
      title="Customer Orders"
      subtitle="All booked services and WhatsApp enquiries with customer, vehicle, schedule details, status tracking, and direct WhatsApp contact."
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, mobile, ref..."
            className="w-full rounded-lg border border-white/10 bg-[#151618] py-2 pr-3 pl-9 text-sm text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
          className="rounded-lg border border-white/10 bg-[#151618] px-3 py-2 text-sm text-white focus:border-[#ff858c] focus:outline-none"
        />
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#151618] px-3 py-2 text-sm text-white focus:border-[#ff858c] focus:outline-none"
        >
          <option value="all">All Services</option>
          {services.map((svc) => (
            <option key={svc.id} value={svc.id}>
              {svc.title}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#151618] px-3 py-2 text-sm text-white focus:border-[#ff858c] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-400">
          No orders match your current filters.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-stone-400">
                <th className="py-2.5 pr-3">Reference</th>
                <th className="py-2.5 pr-3">Customer</th>
                <th className="py-2.5 pr-3">Vehicle</th>
                <th className="py-2.5 pr-3">Services</th>
                <th className="py-2.5 pr-3">Preferred</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((item) => {
                const customerWa = buildWhatsAppUrl(
                  item.whatsapp_number || item.mobile_number,
                  `Hello ${item.full_name}, thank you for contacting Dudes Car Detailing Mafia regarding your ${item.vehicle_brand} ${item.vehicle_model} (Ref: ${item.reference_number}).`
                );
                return (
                  <tr key={item.id} className="text-stone-200">
                    <td className="py-3 pr-3 font-mono text-xs text-[#ff9297]">
                      {item.reference_number}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-medium text-white">{item.full_name}</p>
                      <p className="text-xs text-stone-400">{item.mobile_number}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs">
                      <p className="text-white">
                        {item.vehicle_brand} {item.vehicle_model}
                      </p>
                      <p className="text-stone-400">{item.vehicle_type}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-stone-300">
                      {(item.selected_service_names ?? []).join(", ") || "Consultation"}
                    </td>
                    <td className="py-3 pr-3 text-xs text-stone-400">
                      {item.preferred_date || "Flexible"}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-white">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {customerWa && (
                          <a
                            href={customerWa}
                            target="_blank"
                            rel="noreferrer"
                            title="WhatsApp customer"
                            className="inline-flex size-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366]/25"
                          >
                            <MessageCircle className="size-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelected({ ...item })}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/10"
                        >
                          <Eye className="size-3.5" /> Details
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(item)}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-white/10 text-stone-300 hover:bg-red-500/20 hover:text-red-200"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1e1f21] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-xs text-[#ff9297]">
                  {selected.reference_number}
                </p>
                <h3 className="text-lg font-medium text-white">
                  {selected.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="grid size-9 place-items-center rounded-lg bg-[#2a2b2e] text-white hover:bg-[#bc1520]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1.5 rounded-xl bg-[#151618] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Customer
                </p>
                <p>Mobile: {selected.mobile_number}</p>
                {selected.whatsapp_number && (
                  <p>WhatsApp: {selected.whatsapp_number}</p>
                )}
                {selected.email && <p>Email: {selected.email}</p>}
              </div>
              <div className="space-y-1.5 rounded-xl bg-[#151618] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Vehicle
                </p>
                <p>
                  {selected.vehicle_brand} {selected.vehicle_model} (
                  {selected.vehicle_type})
                </p>
                {selected.vehicle_registration && (
                  <p>Reg: {selected.vehicle_registration}</p>
                )}
                {selected.vehicle_color && <p>Color: {selected.vehicle_color}</p>}
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-[#151618] p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Services &amp; Schedule
              </p>
              <p className="text-white">
                {(selected.selected_service_names ?? []).join(", ") || "Consultation"}
              </p>
              <p className="text-xs text-stone-300">
                Preferred: {selected.preferred_date || "Flexible"} ·{" "}
                {selected.preferred_time || "Any time"}
              </p>
              {selected.additional_requirements && (
                <p className="text-xs text-stone-300">
                  Requirements: {selected.additional_requirements}
                </p>
              )}
              {selected.message && (
                <p className="text-xs text-stone-300">
                  Customer Note: {selected.message}
                </p>
              )}
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                  Status
                </span>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    setSelected((prev) =>
                      prev
                        ? { ...prev, status: e.target.value as EnquiryStatus }
                        : null
                    )
                  }
                  className={adminInputClass}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                  Internal Admin Notes
                </span>
                <textarea
                  rows={3}
                  value={selected.admin_notes}
                  onChange={(e) =>
                    setSelected((prev) =>
                      prev ? { ...prev, admin_notes: e.target.value } : null
                    )
                  }
                  placeholder="Quote discussed, bay slot, follow-up notes..."
                  className={adminInputClass}
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              {buildWhatsAppUrl(
                selected.whatsapp_number || selected.mobile_number,
                `Hello ${selected.full_name}, following up on your DCDM enquiry (${selected.reference_number}) for your ${selected.vehicle_brand} ${selected.vehicle_model}.`
              ) ? (
                <a
                  href={
                    buildWhatsAppUrl(
                      selected.whatsapp_number || selected.mobile_number,
                      `Hello ${selected.full_name}, following up on your DCDM enquiry (${selected.reference_number}) for your ${selected.vehicle_brand} ${selected.vehicle_model}.`
                    ) ?? "#"
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#25D366] px-4 text-xs font-semibold text-[#0b1f12]"
                >
                  <MessageCircle className="size-4 fill-current" />
                  WhatsApp Customer
                </a>
              ) : (
                <span />
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="h-10 rounded-lg border border-white/10 px-4 text-xs font-medium text-stone-300"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={busyKey === "save-enq"}
                  onClick={saveEnquiryUpdates}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#bc1520] px-5 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
                >
                  <Save className="size-3.5" /> Save Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PanelCard>
  );
}
