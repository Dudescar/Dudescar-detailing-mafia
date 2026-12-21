"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import {
  Field,
  PanelCard,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { SiteSettings, WhyChooseUsItem } from "@/types/cms";

export function WhyChooseUsAdminSection({
  settings,
  setSettings,
  items,
  setItems,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  items: WhyChooseUsItem[];
  setItems: React.Dispatch<React.SetStateAction<WhyChooseUsItem[]>>;
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  function updateSetting<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function saveHeaderAndImage() {
    const { ok, data } = await apiRequest<Record<string, unknown>>(
      "PUT",
      { table: "site_settings", id: 1, data: settings },
      "save-why-choose-head",
      "Why Choose Us header & image saved."
    );
    if (ok && data && !("why_choose_title" in data)) {
      onError(
        "Database columns not found yet. Run supabase/migrations/004_why_choose_us.sql in Supabase SQL Editor first."
      );
    }
  }

  async function addItem() {
    const nextOrder =
      items.reduce((max, item) => Math.max(max, item.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<WhyChooseUsItem>(
      "POST",
      {
        table: "why_choose_us_items",
        data: {
          title: "",
          description: "",
          sort_order: nextOrder,
          is_active: true,
        },
      },
      "add-why-choose-item",
      "Added new accordion item."
    );
    if (ok && data) {
      setItems((prev) => [...prev, data]);
    }
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Why Choose Us — Header & Image"
        subtitle="Displayed below the Gallery section on the homepage with a black background, left image, and right accordion."
        action={
          <button
            type="button"
            disabled={busyKey === "save-why-choose-head"}
            onClick={saveHeaderAndImage}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {busyKey === "save-why-choose-head" ? "Saving..." : "Save Header & Image"}
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Index Label"
            value={settings.why_choose_index ?? ""}
            placeholder="e.g. Why Choose Us"
            onChange={(v) => updateSetting("why_choose_index", v)}
          />
          <Field
            label="Section Title"
            value={settings.why_choose_title ?? ""}
            placeholder="Enter section heading"
            onChange={(v) => updateSetting("why_choose_title", v)}
          />
          <div className="sm:col-span-2">
            <MediaUploader
              label="Left Side Image"
              url={settings.why_choose_image_url ?? ""}
              publicId={settings.why_choose_image_public_id ?? ""}
              folder="why-choose-us"
              maxDimension={1600}
              recommendedSize="1200x1000"
              onError={onError}
              onChange={({ url, publicId }) =>
                setSettings((prev) => ({
                  ...prev,
                  why_choose_image_url: url,
                  why_choose_image_public_id: publicId,
                }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <Field
              label="Image Alt Text (Optional)"
              value={settings.why_choose_image_alt ?? ""}
              placeholder="Describe the image for accessibility"
              onChange={(v) => updateSetting("why_choose_image_alt", v)}
            />
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Accordion Items"
        subtitle="Add and edit the expandable points shown on the right side."
        action={
          <button
            type="button"
            disabled={busyKey === "add-why-choose-item"}
            onClick={addItem}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Plus className="size-3.5" /> Add Item
          </button>
        }
      >
        {items.length === 0 ? (
          <p className="rounded-xl bg-[#151618] p-6 text-center text-sm text-stone-400">
            No items yet. Click &ldquo;Add Item&rdquo; to create your first accordion point.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-3 rounded-xl bg-[#151618] p-4"
              >
                <div className="grid gap-3 sm:grid-cols-[1fr_5rem]">
                  <Field
                    label="Title"
                    value={item.title}
                    placeholder="Enter point title"
                    onChange={(v) =>
                      setItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, title: v } : row
                        )
                      )
                    }
                  />
                  <Field
                    label="Order"
                    type="number"
                    value={String(item.sort_order)}
                    onChange={(v) =>
                      setItems((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? { ...row, sort_order: Number(v) || 0 }
                            : row
                        )
                      )
                    }
                  />
                </div>

                <Field
                  label="Content / Description"
                  textarea
                  value={item.description}
                  placeholder="Enter accordion details"
                  onChange={(v) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, description: v } : row
                      )
                    )
                  }
                />

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs text-stone-200">
                    <input
                      type="checkbox"
                      checked={item.is_active}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, is_active: e.target.checked }
                              : row
                          )
                        )
                      }
                      className="size-4 accent-[#bc1520]"
                    />
                    Active (visible on website)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: "Delete Why Choose Us Item",
                          message: `Delete "${item.title || "this item"}" permanently?`,
                          confirmLabel: "Delete Item",
                          onConfirm: async () => {
                            const { ok } = await apiRequest(
                              "DELETE",
                              { table: "why_choose_us_items", id: item.id },
                              `del-why-${item.id}`,
                              "Deleted item."
                            );
                            if (ok) {
                              setItems((prev) =>
                                prev.filter((_, i) => i !== idx)
                              );
                            }
                          },
                        })
                      }
                      aria-label="Delete item"
                      className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs text-stone-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === `save-why-${item.id}`}
                      onClick={() =>
                        apiRequest(
                          "PUT",
                          {
                            table: "why_choose_us_items",
                            id: item.id,
                            data: item,
                          },
                          `save-why-${item.id}`,
                          "Saved item."
                        )
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#bc1520] px-3 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
                    >
                      <Save className="size-3" /> Save
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </PanelCard>
    </div>
  );
}

