"use client";

import { ImageIcon, MessageSquare, Star, Wrench } from "lucide-react";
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
  const newEnquiries = enquiries.filter((e) => e.status === "New").length;
  const activeServicesCount = services.filter((s) => s.is_active).length;
  const activeGalleryCount = gallery.filter((g) => g.is_active).length;
  const approvedReviewsCount = testimonials.filter((t) => t.is_approved).length;

  const summaryCards = [
    {
      label: "Total Enquiries",
      value: enquiries.length,
      sub: `${newEnquiries} new pending`,
      icon: MessageSquare,
      tab: "enquiries",
    },
    {
      label: "Total Services",
      value: activeServicesCount,
      sub: `${services.length} total configured`,
      icon: Wrench,
      tab: "services",
    },
    {
      label: "Gallery Images",
      value: activeGalleryCount,
      sub: `${gallery.length} total items`,
      icon: ImageIcon,
      tab: "gallery",
    },
    {
      label: "Customer Reviews",
      value: approvedReviewsCount,
      sub: `${testimonials.length} total submitted`,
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
        title="Quick Shortcuts"
        subtitle="Open any section to update content, media, or enquiries."
      >
        <div className="flex flex-wrap gap-2.5">
          {[
            ["Enquiries & Orders", "enquiries"],
            ["Edit Hero Banner", "hero"],
            ["Edit About Section", "about"],
            ["Manage Services", "services"],
            ["Upload Gallery Media", "gallery"],
            ["Manage Brands", "brands"],
            ["Detailing Process", "process"],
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
