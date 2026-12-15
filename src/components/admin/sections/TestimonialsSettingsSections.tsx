"use client";

import { Plus, Save, Star, Trash2 } from "lucide-react";
import {
  Field,
  PanelCard,
  adminInputClass,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { SiteSettings, TestimonialItem } from "@/types/cms";

export function TestimonialsSectionAdmin({
  settings,
  setSettings,
  testimonials,
  setTestimonials,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  testimonials: TestimonialItem[];
  setTestimonials: React.Dispatch<React.SetStateAction<TestimonialItem[]>>;
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  async function addTestimonial() {
    const nextOrder =
      testimonials.reduce((max, t) => Math.max(max, t.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<TestimonialItem>(
      "POST",
      {
        table: "testimonials",
        data: {
          customer_name: "New Client",
          vehicle_info: "",
          rating: 5,
          feedback: "",
          image_url: "",
          image_public_id: "",
          is_approved: false,
          sort_order: nextOrder,
        },
      },
      "add-testimonial",
      "Added customer feedback entry."
    );
    if (ok && data) setTestimonials((prev) => [...prev, data]);
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Customer Feedback Section Header"
        action={
          <button
            type="button"
            disabled={busyKey === "save-test-head"}
            onClick={() =>
              apiRequest(
                "PUT",
                { table: "site_settings", id: 1, data: settings },
                "save-test-head",
                "Testimonials heading saved."
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            <Save className="size-3.5" /> Save Header
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            label="Index Label"
            value={settings.testimonials_index}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, testimonials_index: v }))
            }
          />
          <Field
            label="Title"
            value={settings.testimonials_title}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, testimonials_title: v }))
            }
          />
          <Field
            label="Description"
            value={settings.testimonials_description}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, testimonials_description: v }))
            }
          />
        </div>
      </PanelCard>

      <PanelCard
        title="Customer Reviews & Testimonials"
        subtitle="Only approved testimonials appear publicly above the website footer and on /testimonials."
        action={
          <button
            type="button"
            disabled={busyKey === "add-testimonial"}
            onClick={addTestimonial}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            <Plus className="size-3.5" /> Add Feedback
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-3 rounded-xl border border-white/10 bg-[#151618] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-[1fr_5rem]">
                <Field
                  label="Customer Name"
                  value={item.customer_name}
                  onChange={(v) =>
                    setTestimonials((prev) =>
                      prev.map((t, i) =>
                        i === idx ? { ...t, customer_name: v } : t
                      )
                    )
                  }
                />
                <Field
                  label="Order"
                  type="number"
                  value={String(item.sort_order)}
                  onChange={(v) =>
                    setTestimonials((prev) =>
                      prev.map((t, i) =>
                        i === idx ? { ...t, sort_order: Number(v) || 0 } : t
                      )
                    )
                  }
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Vehicle / Treatment"
                  value={item.vehicle_info}
                  placeholder="BMW M340i · Ceramic Coating"
                  onChange={(v) =>
                    setTestimonials((prev) =>
                      prev.map((t, i) =>
                        i === idx ? { ...t, vehicle_info: v } : t
                      )
                    )
                  }
                />
                <label className="block">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                    Star Rating
                  </span>
                  <select
                    value={item.rating}
                    onChange={(e) =>
                      setTestimonials((prev) =>
                        prev.map((t, i) =>
                          i === idx
                            ? { ...t, rating: Number(e.target.value) }
                            : t
                        )
                      )
                    }
                    className={adminInputClass}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <Field
                label="Feedback"
                textarea
                value={item.feedback}
                onChange={(v) =>
                  setTestimonials((prev) =>
                    prev.map((t, i) => (i === idx ? { ...t, feedback: v } : t))
                  )
                }
              />

              <MediaUploader
                label="Customer / Car Photo (Optional)"
                url={item.image_url}
                publicId={item.image_public_id}
                folder="testimonials"
                maxDimension={800}
                onError={onError}
                onChange={({ url, publicId }) =>
                  setTestimonials((prev) =>
                    prev.map((t, i) =>
                      i === idx
                        ? { ...t, image_url: url, image_public_id: publicId }
                        : t
                    )
                  )
                }
              />

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-xs text-stone-200">
                  <input
                    type="checkbox"
                    checked={item.is_approved}
                    onChange={(e) =>
                      setTestimonials((prev) =>
                        prev.map((t, i) =>
                          i === idx
                            ? { ...t, is_approved: e.target.checked }
                            : t
                        )
                      )
                    }
                    className="accent-[#bc1520]"
                  />
                  Approved for public display
                </label>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-0.5 text-xs text-[#ff9297]">
                    <Star className="size-3.5 fill-current" /> {item.rating}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: `Delete review from "${item.customer_name}"?`,
                        message: "This customer feedback entry will be permanently deleted.",
                        onConfirm: async () => {
                          const { ok } = await apiRequest(
                            "DELETE",
                            { table: "testimonials", id: item.id },
                            `del-test-${item.id}`,
                            "Feedback deleted."
                          );
                          if (ok) {
                            setTestimonials((prev) =>
                              prev.filter((t) => t.id !== item.id)
                            );
                          }
                        },
                      })
                    }
                    className="inline-flex h-8 items-center rounded-lg border border-white/10 px-2.5 text-xs text-stone-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `test-${item.id}`}
                    onClick={() =>
                      apiRequest(
                        "PUT",
                        { table: "testimonials", id: item.id, data: item },
                        `test-${item.id}`,
                        `Saved feedback from "${item.customer_name}".`
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3 text-xs font-semibold text-white hover:bg-[#9f1420]"
                  >
                    <Save className="size-3.5" /> Save
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function WebsiteSettingsSection({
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
  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Business Identity & Media"
        subtitle="Global business name, logo, favicon, footer copy, and copyright."
        action={
          <button
            type="button"
            disabled={busyKey === "save-settings"}
            onClick={() =>
              apiRequest(
                "PUT",
                {
                  table: "site_settings",
                  id: 1,
                  data: {
                    ...settings,
                    studio_name: settings.business_name,
                    studio_location:
                      settings.business_address ||
                      [
                        settings.address_area,
                        settings.address_district,
                        settings.address_state,
                      ]
                        .filter(Boolean)
                        .join(", "),
                    studio_hours: settings.opening_hours,
                    contact_hours: [
                      settings.business_address ||
                        [
                          settings.address_area,
                          settings.address_district,
                          settings.address_state,
                        ]
                          .filter(Boolean)
                          .join(", "),
                      settings.opening_hours,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  },
                },
                "save-settings",
                "Website settings saved and public cache updated."
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {busyKey === "save-settings" ? "Saving..." : "Save Settings"}
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Business Name"
            value={settings.business_name}
            onChange={(v) => update("business_name", v)}
          />
          <Field
            label="Copyright Text"
            value={settings.copyright_text}
            onChange={(v) => update("copyright_text", v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Footer Description"
              textarea
              value={settings.footer_description}
              onChange={(v) => update("footer_description", v)}
            />
          </div>
          <MediaUploader
            label="Brand Logo"
            url={settings.logo_url}
            publicId={settings.logo_public_id}
            folder="branding"
            maxDimension={800}
            onError={onError}
            onChange={({ url, publicId }) =>
              setSettings((prev) => ({
                ...prev,
                logo_url: url,
                logo_public_id: publicId,
              }))
            }
          />
          <MediaUploader
            label="Favicon (PNG / SVG / WebP)"
            url={settings.favicon_url}
            publicId={settings.favicon_public_id}
            folder="branding"
            maxDimension={512}
            onError={onError}
            onChange={({ url, publicId }) =>
              setSettings((prev) => ({
                ...prev,
                favicon_url: url,
                favicon_public_id: publicId,
              }))
            }
          />
        </div>
      </PanelCard>

      <PanelCard
        title="WhatsApp, Contact & Social Channels"
        subtitle="Primary WhatsApp number powers every booking submission, floating button, and WhatsApp CTA across the site."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Primary WhatsApp Number (with country code)"
            value={settings.whatsapp_number}
            placeholder="919999999999"
            onChange={(v) => update("whatsapp_number", v)}
          />
          <Field
            label="Contact Phone Number"
            value={settings.contact_phone}
            placeholder="+91 99999 99999"
            onChange={(v) => update("contact_phone", v)}
          />
          <Field
            label="Email Address"
            type="email"
            value={settings.contact_email}
            onChange={(v) => update("contact_email", v)}
          />
          <Field
            label="Opening Hours"
            value={settings.opening_hours}
            placeholder="Mon–Sat, 9:00 AM–7:00 PM"
            onChange={(v) => update("opening_hours", v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Business Address (Shown in Visit Studio, Footer, About & Contact)"
              textarea
              value={settings.business_address}
              placeholder="e.g. Rajakkad (NR City), Idukki, Kerala"
              onChange={(v) => update("business_address", v)}
            />
          </div>
          <Field
            label="Area / Town"
            value={settings.address_area ?? ""}
            placeholder="Rajakkad (NR City)"
            onChange={(v) => update("address_area", v)}
          />
          <Field
            label="District"
            value={settings.address_district ?? ""}
            placeholder="Idukki"
            onChange={(v) => update("address_district", v)}
          />
          <Field
            label="State"
            value={settings.address_state ?? ""}
            placeholder="Kerala"
            onChange={(v) => update("address_state", v)}
          />
          <Field
            label="Country"
            value={settings.address_country ?? ""}
            placeholder="India"
            onChange={(v) => update("address_country", v)}
          />
          <Field
            label="PIN Code (Optional)"
            value={settings.address_pin ?? ""}
            placeholder="e.g. 685566"
            onChange={(v) => update("address_pin", v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Google Maps Location Link (Shown on Contact, About & Footer)"
              value={settings.google_maps_url}
              placeholder="https://maps.google.com/..."
              onChange={(v) => update("google_maps_url", v)}
            />
          </div>
          <Field
            label="Instagram URL"
            value={settings.instagram_url}
            placeholder="https://instagram.com/..."
            onChange={(v) => update("instagram_url", v)}
          />
          <Field
            label="Facebook URL"
            value={settings.facebook_url}
            placeholder="https://facebook.com/..."
            onChange={(v) => update("facebook_url", v)}
          />
          <Field
            label="YouTube URL"
            value={settings.youtube_url}
            placeholder="https://youtube.com/..."
            onChange={(v) => update("youtube_url", v)}
          />
          <Field
            label="Homepage CTA Banner Heading"
            value={settings.contact_title}
            onChange={(v) => update("contact_title", v)}
          />
          <Field
            label="Homepage CTA Button Text"
            value={settings.contact_cta_text}
            onChange={(v) => update("contact_cta_text", v)}
          />
          <div className="sm:col-span-2">
            <MediaUploader
              label="Homepage Contact Banner Photo"
              url={settings.contact_image_url}
              publicId={settings.contact_image_public_id}
              folder="contact"
              maxDimension={1400}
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
        </div>
      </PanelCard>
    </div>
  );
}
