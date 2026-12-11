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
  const completedOrders = enquiries.filter((e) => e.status === "Completed").length;
  const activeServicesCount = services.filter((s) => s.is_active).length;
  const activeGalleryCount = gallery.filter((g) => g.is_active).length;
  const approvedReviewsCount = testimonials.filter((t) => t.is_approved).length;
  const pendingReviewsCount = testimonials.length - approvedReviewsCount;

  const summaryCards = [
    {
      label: "Orders",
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

  const orderStatusCounts = [
    { label: "New", count: newOrders, badge: "bg-[#bc1520] text-white" },
    {
      label: "Contacted",
      count: enquiries.filter((e) => e.status === "Contacted").length,
      badge: "bg-white/10 text-stone-200",
    },
    {
      label: "Confirmed",
      count: confirmedOrders,
      badge: "bg-emerald-500/15 text-emerald-300",
    },
    {
      label: "Completed",
      count: completedOrders,
      badge: "bg-white/10 text-stone-300",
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
              className="rounded-2xl border border-white/10 bg-[#1e1f21] p-5 text-left transition-colors hover:border-[#bc1520]/60"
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
        title="Orders Overview"
        subtitle="Live status summary of customer service bookings and WhatsApp enquiries."
        action={
          <button
            type="button"
            onClick={() => onNavigate("orders")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            Open Orders <ArrowRight className="size-3.5" />
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {orderStatusCounts.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate("orders")}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#151618] px-4 py-3 text-left transition-colors hover:border-[#bc1520]/50"
            >
              <span className="text-xs font-medium text-stone-300">
                {item.label}
              </span>
              <span
                className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${item.badge}`}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </PanelCard>

      <PanelCard
        title="Quick Shortcuts"
        subtitle="Jump directly to manage any website section."
      >
        <div className="flex flex-wrap gap-2.5">
          {[
            ["Orders", "orders"],
            ["Hero Banner", "hero"],
            ["About", "about"],
            ["Services", "services"],
            ["Gallery", "gallery"],
            ["Brands", "brands"],
            ["Process", "process"],
            ["Customer Feedback", "testimonials"],
            ["Website & WhatsApp Settings", "settings"],
          ].map(([label, tab]) => (
            <button
              key={tab}
              type="button"
              onClick={() => onNavigate(tab)}
              className="rounded-lg border border-white/10 bg-[#151618] px-3.5 py-2 text-xs font-semibold text-stone-200 transition-colors hover:border-[#bc1520] hover:text-white"
            >
              {label}
            </button>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}
