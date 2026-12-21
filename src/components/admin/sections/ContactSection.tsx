"use client";

import { Save } from "lucide-react";
import { Field, PanelCard, type AdminApiFn } from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { SiteSettings } from "@/types/cms";

export function ContactSection({
  settings,
  setSettings,
  apiRequest,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  apiRequest: AdminApiFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  function updateSetting<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Contact Page & Studio Visit Banner"
        subtitle="Manage the top banner photo for /contact and the Visit the Studio CTA section."
        action={
          <button
            type="button"
            disabled={busyKey === "save-contact"}
            onClick={() =>
              apiRequest(
                "PUT",
                { table: "site_settings", id: 1, data: settings },
                "save-contact",
                "Contact settings saved."
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {busyKey === "save-contact" ? "Saving..." : "Save Contact"}
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <MediaUploader
              label="Contact Page Top Banner Image"
              url={settings.contact_banner_url || ""}
              publicId={settings.contact_banner_public_id || ""}
              folder="banners"
              maxDimension={1920}
              recommendedSize="1920x600"
              onError={onError}
              onChange={({ url, publicId }) =>
                setSettings((prev) => ({
                  ...prev,
                  contact_banner_url: url,
                  contact_banner_public_id: publicId,
                }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <MediaUploader
              label="Visit Studio CTA Banner Photo"
              url={settings.contact_image_url}
              publicId={settings.contact_image_public_id}
              folder="contact"
              maxDimension={1400}
              recommendedSize="1400x900"
              onError={onError}
              onChange={({ url, publicId }) =>
                setSettings((prev) => ({
                  ...prev,
                  contact_image_url: url,
                  contact_image_public_id: publicId,
                }))
              }
            />
          </div>
          <Field
            label="Visit Studio Heading"
            value={settings.contact_title}
            onChange={(v) => updateSetting("contact_title", v)}
          />
          <Field
            label="Visit Studio CTA Button Text"
            value={settings.contact_cta_text}
            onChange={(v) => updateSetting("contact_cta_text", v)}
          />
        </div>
      </PanelCard>
    </div>
  );
}

