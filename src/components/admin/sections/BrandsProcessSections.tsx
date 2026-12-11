"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import {
  Field,
  PanelCard,
  adminInputClass,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type {
  BrandItem,
  ProcessIconName,
  ProcessStep,
  SiteSettings,
} from "@/types/cms";

export function BrandsSection({
  settings,
  setSettings,
  brands,
  setBrands,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  brands: BrandItem[];
  setBrands: React.Dispatch<React.SetStateAction<BrandItem[]>>;
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  async function addBrand() {
    const nextOrder =
      brands.reduce((max, b) => Math.max(max, b.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<BrandItem>(
      "POST",
      {
        table: "brands",
        data: {
          name: "New Brand",
          logo_url: "",
          logo_public_id: "",
          sort_order: nextOrder,
          is_active: true,
        },
      },
      "add-brand",
      "Added new brand."
    );
    if (ok && data) setBrands((prev) => [...prev, data]);
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Brands Marquee Header"
        action={
          <button
            type="button"
            disabled={busyKey === "save-brands-head"}
            onClick={() =>
              apiRequest(
                "PUT",
                { table: "site_settings", id: 1, data: settings },
                "save-brands-head",
                "Brands heading saved."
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
            value={settings.brands_index}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, brands_index: v }))
            }
          />
          <Field
            label="Title"
            value={settings.brands_title}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, brands_title: v }))
            }
          />
          <Field
            label="Description"
            value={settings.brands_description}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, brands_description: v }))
            }
          />
        </div>
      </PanelCard>

      <PanelCard
        title="Brand Logos"
        subtitle="Manage vehicle brands shown in the marquee."
        action={
          <button
            type="button"
            disabled={busyKey === "add-brand"}
            onClick={addBrand}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            <Plus className="size-3.5" /> Add Brand
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {brands.map((brand, idx) => (
            <div
              key={brand.id}
              className="space-y-3 rounded-xl border border-white/10 bg-[#151618] p-4"
            >
              <div className="grid grid-cols-[1fr_5.5rem] gap-3">
                <Field
                  label="Brand Name"
                  value={brand.name}
                  onChange={(v) =>
                    setBrands((prev) =>
                      prev.map((b, i) => (i === idx ? { ...b, name: v } : b))
                    )
                  }
                />
                <Field
                  label="Order"
                  type="number"
                  value={String(brand.sort_order)}
                  onChange={(v) =>
                    setBrands((prev) =>
                      prev.map((b, i) =>
                        i === idx ? { ...b, sort_order: Number(v) || 0 } : b
                      )
                    )
                  }
                />
              </div>

              <MediaUploader
                label="Brand Logo (SVG / WebP / PNG)"
                url={brand.logo_url}
                publicId={brand.logo_public_id}
                folder="brands"
                maxDimension={800}
                onError={onError}
                onChange={({ url, publicId }) =>
                  setBrands((prev) =>
                    prev.map((b, i) =>
                      i === idx
                        ? { ...b, logo_url: url, logo_public_id: publicId }
                        : b
                    )
                  )
                }
              />

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-xs text-stone-300">
                  <input
                    type="checkbox"
                    checked={brand.is_active}
                    onChange={(e) =>
                      setBrands((prev) =>
                        prev.map((b, i) =>
                          i === idx ? { ...b, is_active: e.target.checked } : b
                        )
                      )
                    }
                    className="accent-[#bc1520]"
                  />
                  Active
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: `Delete "${brand.name}"?`,
                        message:
                          "This brand logo will be removed from your website marquee.",
                        onConfirm: async () => {
                          const { ok } = await apiRequest(
                            "DELETE",
                            { table: "brands", id: brand.id },
                            `del-br-${brand.id}`,
                            `Deleted "${brand.name}".`
                          );
                          if (ok) {
                            setBrands((prev) =>
                              prev.filter((b) => b.id !== brand.id)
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
                    disabled={busyKey === `br-${brand.id}`}
                    onClick={() =>
                      apiRequest(
                        "PUT",
                        { table: "brands", id: brand.id, data: brand },
                        `br-${brand.id}`,
                        `Saved "${brand.name}".`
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

export function ProcessSection({
  processSteps,
  setProcessSteps,
  apiRequest,
  requestConfirm,
  busyKey,
}: {
  processSteps: ProcessStep[];
  setProcessSteps: React.Dispatch<React.SetStateAction<ProcessStep[]>>;
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
}) {
  const MAX_PROCESS_STEPS = 3;
  const stepLimitReached = processSteps.length >= MAX_PROCESS_STEPS;

  async function addStep() {
    if (stepLimitReached) return;
    const nextOrder =
      processSteps.reduce((max, p) => Math.max(max, p.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<ProcessStep>(
      "POST",
      {
        table: "process_steps",
        data: {
          number: String(nextOrder).padStart(2, "0"),
          title: "New Step.",
          description: "Describe what happens in this detailing stage.",
          icon_name: "inspect",
          image_url: "",
          image_public_id: "",
          sort_order: nextOrder,
          is_active: true,
        },
      },
      "add-step",
      "Added detailing process step."
    );
    if (ok && data) setProcessSteps((prev) => [...prev, data]);
  }

  return (
    <PanelCard
      title="Detailing Process Steps"
      subtitle={`Add, edit, or reorder your studio process steps (${processSteps.length}/${MAX_PROCESS_STEPS} used — max 3).`}
      action={
        <button
          type="button"
          disabled={busyKey === "add-step" || stepLimitReached}
          onClick={addStep}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-3.5" />
          {stepLimitReached ? "Limit Reached (3/3)" : "Add Step"}
        </button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {processSteps.map((step, idx) => (
          <div
            key={step.id}
            className="space-y-3 rounded-xl border border-white/10 bg-[#151618] p-4"
          >
            <div className="grid grid-cols-3 gap-2">
              <Field
                label="No."
                value={step.number}
                onChange={(v) =>
                  setProcessSteps((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, number: v } : p))
                  )
                }
              />
              <Field
                label="Order"
                type="number"
                value={String(step.sort_order)}
                onChange={(v) =>
                  setProcessSteps((prev) =>
                    prev.map((p, i) =>
                      i === idx ? { ...p, sort_order: Number(v) || 0 } : p
                    )
                  )
                }
              />
              <label className="block">
                <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                  Icon
                </span>
                <select
                  value={step.icon_name}
                  onChange={(e) =>
                    setProcessSteps((prev) =>
                      prev.map((p, i) =>
                        i === idx
                          ? { ...p, icon_name: e.target.value as ProcessIconName }
                          : p
                      )
                    )
                  }
                  className={adminInputClass}
                >
                  <option value="inspect">Inspect</option>
                  <option value="perfect">Perfect</option>
                  <option value="protect">Protect</option>
                </select>
              </label>
            </div>

            <Field
              label="Step Title"
              value={step.title}
              onChange={(v) =>
                setProcessSteps((prev) =>
                  prev.map((p, i) => (i === idx ? { ...p, title: v } : p))
                )
              }
            />

            <Field
              label="Description"
              textarea
              value={step.description}
              onChange={(v) =>
                setProcessSteps((prev) =>
                  prev.map((p, i) => (i === idx ? { ...p, description: v } : p))
                )
              }
            />

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs text-stone-300">
                <input
                  type="checkbox"
                  checked={step.is_active}
                  onChange={(e) =>
                    setProcessSteps((prev) =>
                      prev.map((p, i) =>
                        i === idx ? { ...p, is_active: e.target.checked } : p
                      )
                    )
                  }
                  className="accent-[#bc1520]"
                />
                Active
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: `Delete "${step.title}"?`,
                      message:
                        "This detailing process step will be permanently deleted.",
                      onConfirm: async () => {
                        const { ok } = await apiRequest(
                          "DELETE",
                          { table: "process_steps", id: step.id },
                          `del-step-${step.id}`,
                          `Deleted "${step.title}".`
                        );
                        if (ok) {
                          setProcessSteps((prev) =>
                            prev.filter((p) => p.id !== step.id)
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
                  disabled={busyKey === `proc-${step.id}`}
                  onClick={() =>
                    apiRequest(
                      "PUT",
                      { table: "process_steps", id: step.id, data: step },
                      `proc-${step.id}`,
                      `Saved "${step.title}".`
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
  );
}
