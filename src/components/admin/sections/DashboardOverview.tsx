"use client";

import {
 ArrowRight,
 ClipboardList,
 ImageIcon,
 Star,
 Wrench,
} from "lucide-react";
import { PanelCard } from "@/components/admin/AdminPrimitives";
import type {
 EnquiryItem,
 GalleryItem,
 ServiceItem,
 TestimonialItem,
} from "@/types/cms";

export function DashboardOverview({
 enquiries,
 services,
 gallery,
 testimonials,
 onNavigate,
}: {
 enquiries: EnquiryItem[];
 services: ServiceItem[];
 gallery: GalleryItem[];
 testimonials: TestimonialItem[];
 onNavigate: (tab: string) => void;
}) {
  const newOrders = enquiries.filter((e) => e.status === "New").length;
  const confirmedOrders = enquiries.filter((e) => e.status === "Confirmed").length;
  const activeServicesCount = services.filter((s) => s.is_active).length;
  const activeGalleryCount = gallery.filter((g) => g.is_active).length;
  const approvedReviewsCount = testimonials.filter((t) => t.is_approved).length;
  const pendingReviewsCount = testimonials.length - approvedReviewsCount;
  const recentEnquiries = enquiries.slice(0, 6);

  const statusBadgeClass: Record<string, string> = {
    New: "bg-[#bc1520] text-white",
    Contacted: "bg-white/10 text-stone-200",
    Confirmed: "bg-emerald-500/15 text-emerald-300",
    Completed: "bg-white/10 text-stone-300",
    Cancelled: "bg-red-500/15 text-red-300",
  };

 const summaryCards = [
 {
 label: "Enquiries",
 value: enquiries.length,
 sub: `${newOrders} new · ${confirmedOrders} confirmed`,
 icon: ClipboardList,
 tab: "orders",
 },
 {
 label: "Active Services",
 value: activeServicesCount,
 sub: `${services.length} total configured`,
 icon: Wrench,
 tab: "services",
 },
 {
 label: "Gallery Media",
 value: activeGalleryCount,
 sub: `${gallery.length} total uploaded`,
 icon: ImageIcon,
 tab: "gallery",
 },
 {
 label: "Client Reviews",
 value: approvedReviewsCount,
 sub:
 pendingReviewsCount > 0
 ? `${pendingReviewsCount} pending approval`
 : `${testimonials.length} published`,
 icon: Star,
 tab: "testimonials",
 },
 ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="rounded-2xl bg-[#1e1f21] p-5 text-left transition-colors hover:bg-[#25262a]"
            >
              <div className="flex items-center justify-between text-stone-400">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {card.label}
                </span>
                <Icon className="size-4 text-[#ff9297]" />
              </div>
              <p className="mt-3 text-3xl font-medium tracking-tight text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-stone-400">{card.sub}</p>
            </button>
          );
        })}
      </div>

      <PanelCard
        title="Recent Enquiries"
        subtitle="Latest customer service bookings and WhatsApp enquiries."
        action={
          <button
            type="button"
            onClick={() => onNavigate("orders")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            View Enquiries <ArrowRight className="size-3.5" />
          </button>
        }
      >
        {recentEnquiries.length === 0 ? (
          <p className="rounded-xl bg-[#151618] p-6 text-center text-sm text-stone-400">
            No enquiries received yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {recentEnquiries.map((item) => {
              const vehicle = [item.vehicle_brand, item.vehicle_model]
                .filter(Boolean)
                .join(" ");
              const servicesText = item.selected_service_names?.join(", ");
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate("orders")}
                  className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl bg-[#151618] px-4 py-3 text-left transition-colors hover:bg-[#24262b]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-white">
                        {item.full_name}
                      </span>
                      {item.mobile_number && (
                        <span className="text-xs text-stone-400">
                          {item.mobile_number}
                        </span>
                      )}
                    </div>
                    {(vehicle || servicesText) && (
                      <p className="mt-1 truncate text-xs text-stone-400">
                        {[vehicle, servicesText].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs text-stone-500">
                      {new Date(item.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        statusBadgeClass[item.status] ||
                        "bg-white/10 text-stone-200"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </PanelCard>
    </div>
  );
}
