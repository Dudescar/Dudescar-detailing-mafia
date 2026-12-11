"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  Car,
  CheckCircle2,
  ImageIcon,
  Info,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  Settings,
  Sparkles,
  Star,
  Wrench,
  X,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  ConfirmDeleteModal,
  type AdminApiFn,
  type ConfirmRequest,
} from "@/components/admin/AdminPrimitives";
import {
  VALID_ADMIN_SECTIONS,
  type AdminSectionKey,
} from "@/lib/admin-sections";
import { DashboardOverview } from "@/components/admin/sections/DashboardOverview";
import { HeroSection } from "@/components/admin/sections/HeroSection";
import { AboutSection } from "@/components/admin/sections/AboutSection";
import { ServicesSection } from "@/components/admin/sections/ServicesSection";
import { GallerySection } from "@/components/admin/sections/GallerySection";
import {
  BrandsSection,
  ProcessSection,
} from "@/components/admin/sections/BrandsProcessSections";
import { EnquiriesSection } from "@/components/admin/sections/EnquiriesSection";
import {
  TestimonialsSectionAdmin,
  WebsiteSettingsSection,
} from "@/components/admin/sections/TestimonialsSettingsSections";
import type {
  BrandItem,
  EnquiryItem,
  GalleryCategory,
  GalleryItem,
  HeroContent,
  ProcessStep,
  ServiceFeature,
  ServiceItem,
  SiteSettings,
  StudioStat,
  TestimonialItem,
} from "@/types/cms";

export interface AdminInitialPayload {
  userEmail: string;
  settings: SiteSettings;
  hero: HeroContent;
  stats: StudioStat[];
  services: ServiceItem[];
  serviceFeatures: ServiceFeature[];
  processSteps: ProcessStep[];
  brands: BrandItem[];
  categories: GalleryCategory[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  enquiries: EnquiryItem[];
  keepalive: { last_ping_at: string; ping_count: number } | null;
}

const SIDEBAR_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "hero", label: "Hero Banner", icon: Sparkles },
  { key: "about", label: "About", icon: Info },
  { key: "services", label: "Services", icon: Wrench },
  { key: "gallery", label: "Gallery", icon: ImageIcon },
  { key: "brands", label: "Brands", icon: Car },
  { key: "process", label: "Process", icon: ListChecks },
  { key: "enquiries", label: "Enquiries", icon: MessageSquare },
  { key: "testimonials", label: "Customer Feedback", icon: Star },
  { key: "settings", label: "Website Settings", icon: Settings },
] as const;

export function AdminDashboard({
  initial,
  initialTab = "dashboard",
}: {
  initial: AdminInitialPayload;
  initialTab?: AdminSectionKey;
}) {
  const [activeTab, setActiveTab] = useState<AdminSectionKey>(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(initial.settings);
  const [hero, setHero] = useState<HeroContent>(initial.hero);
  const [stats, setStats] = useState<StudioStat[]>(initial.stats);
  const [services, setServices] = useState<ServiceItem[]>(initial.services);
  const [serviceFeatures, setServiceFeatures] = useState<ServiceFeature[]>(
    initial.serviceFeatures
  );
  const [processSteps, setProcessSteps] = useState<ProcessStep[]>(
    initial.processSteps
  );
  const [brands, setBrands] = useState<BrandItem[]>(initial.brands);
  const [categories, setCategories] = useState<GalleryCategory[]>(
    initial.categories
  );
  const [gallery, setGallery] = useState<GalleryItem[]>(initial.gallery);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    initial.testimonials
  );
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>(initial.enquiries);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(
    null
  );
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null
  );

  async function runConfirmedAction() {
    if (!confirmRequest) return;
    setConfirmBusy(true);
    try {
      await confirmRequest.onConfirm();
    } finally {
      setConfirmBusy(false);
      setConfirmRequest(null);
    }
  }

  function notify(kind: "ok" | "err", text: string) {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  }

  const apiRequest: AdminApiFn = async (method, payload, key, successMsg) => {
    setBusyKey(key);
    try {
      const res = await fetch("/api/admin/content", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { data?: unknown; error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Request failed");
      }
      notify("ok", successMsg);
      return { ok: true, data: (json.data ?? null) as never };
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Operation failed");
      return { ok: false, data: null };
    } finally {
      setBusyKey(null);
    }
  };

  async function handleRevalidate() {
    setBusyKey("revalidate");
    try {
      const res = await fetch("/api/admin/revalidate", { method: "POST" });
      if (!res.ok) throw new Error("Failed to refresh cache");
      notify("ok", "Public site cache refreshed.");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Cache refresh failed");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    window.location.assign("/admin/login");
  }

  function switchTab(next: string) {
    const validNext = VALID_ADMIN_SECTIONS.has(next)
      ? (next as AdminSectionKey)
      : "dashboard";
    setActiveTab(validNext);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      const targetUrl =
        validNext === "dashboard" ? "/admin" : `/admin/${validNext}`;
      window.history.replaceState(null, "", targetUrl);
    }
  }

  const newEnquiriesCount = enquiries.filter((e) => e.status === "New").length;

  return (
    <div className="min-h-dvh bg-[#151618] text-[#f5f3f0] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-66 flex-col border-r border-white/10 bg-[#101113] transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:w-auto lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="" className="h-8 w-auto" />
            ) : (
              <Award className="size-6 text-[#bc1520]" />
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#ff9297]">
                DCDM Admin
              </p>
              <p className="max-w-[14ch] truncate text-[11px] text-stone-400">
                {initial.userEmail}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="grid size-8 place-items-center rounded-lg text-stone-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => switchTab(item.key)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#bc1520] text-white"
                    : "text-stone-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </span>
                {item.key === "enquiries" && newEnquiriesCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#bc1520] text-white"
                    }`}
                  >
                    {newEnquiriesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleRevalidate}
            disabled={busyKey === "revalidate"}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#1e1f21] text-xs font-medium text-stone-200 hover:bg-[#2a2b2e]"
          >
            <RefreshCw
              className={`size-3.5 ${busyKey === "revalidate" ? "animate-spin" : ""}`}
            />
            Refresh Live Cache
          </button>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#1e1f21] text-xs font-medium text-stone-200 hover:bg-[#2a2b2e]"
          >
            View Live Website <ArrowUpRight className="size-3.5" />
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-white/5 text-xs font-semibold text-stone-300 hover:bg-[#bc1520] hover:text-white"
          >
            <LogOut className="size-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Main Content */}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#151618]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="grid size-9 place-items-center rounded-lg border border-white/10 bg-[#1e1f21] text-white lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="size-4" />
            </button>
            <h1 className="text-base font-medium text-white sm:text-lg">
              {SIDEBAR_ITEMS.find((i) => i.key === activeTab)?.label}
            </h1>
          </div>
          <span className="text-xs text-stone-400">
            {settings.business_name || "Studio CMS"}
          </span>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-6">
          {activeTab === "dashboard" && (
            <DashboardOverview
              enquiries={enquiries}
              services={services}
              gallery={gallery}
              testimonials={testimonials}
              onNavigate={switchTab}
            />
          )}

          {activeTab === "hero" && (
            <HeroSection
              hero={hero}
              setHero={setHero}
              apiRequest={apiRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}

          {activeTab === "about" && (
            <AboutSection
              settings={settings}
              setSettings={setSettings}
              stats={stats}
              setStats={setStats}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}

          {activeTab === "services" && (
            <ServicesSection
              settings={settings}
              setSettings={setSettings}
              services={services}
              setServices={setServices}
              serviceFeatures={serviceFeatures}
              setServiceFeatures={setServiceFeatures}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}

          {activeTab === "gallery" && (
            <GallerySection
              settings={settings}
              setSettings={setSettings}
              gallery={gallery}
              setGallery={setGallery}
              categories={categories}
              setCategories={setCategories}
              services={services}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}

          {activeTab === "brands" && (
            <BrandsSection
              settings={settings}
              setSettings={setSettings}
              brands={brands}
              setBrands={setBrands}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}

          {activeTab === "process" && (
            <ProcessSection
              processSteps={processSteps}
              setProcessSteps={setProcessSteps}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
            />
          )}

          {activeTab === "enquiries" && (
            <EnquiriesSection
              enquiries={enquiries}
              setEnquiries={setEnquiries}
              services={services}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
            />
          )}

          {activeTab === "testimonials" && (
            <TestimonialsSectionAdmin
              settings={settings}
              setSettings={setSettings}
              testimonials={testimonials}
              setTestimonials={setTestimonials}
              apiRequest={apiRequest}
              requestConfirm={setConfirmRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}

          {activeTab === "settings" && (
            <WebsiteSettingsSection
              settings={settings}
              setSettings={setSettings}
              apiRequest={apiRequest}
              busyKey={busyKey}
              onError={(m) => notify("err", m)}
            />
          )}
        </main>
      </div>

      <ConfirmDeleteModal
        request={confirmRequest}
        busy={confirmBusy}
        onCancel={() => !confirmBusy && setConfirmRequest(null)}
        onConfirm={runConfirmedAction}
      />

      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-white/15 bg-[#1e1f21] px-4 py-3 text-sm shadow-2xl"
        >
          <CheckCircle2
            className={`size-4 shrink-0 ${
              toast.kind === "ok" ? "text-emerald-400" : "text-[#ff9297]"
            }`}
          />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
