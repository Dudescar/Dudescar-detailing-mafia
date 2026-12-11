"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  Field,
  PanelCard,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { ServiceFeature, ServiceItem, SiteSettings } from "@/types/cms";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ServicesSection({
  settings,
  setSettings,
  services,
  setServices,
  serviceFeatures,
  setServiceFeatures,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  serviceFeatures: ServiceFeature[];
  setServiceFeatures: React.Dispatch<React.SetStateAction<ServiceFeature[]>>;
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [newBenefit, setNewBenefit] = useState("");
  const [newFeatureTitle, setNewFeatureTitle] = useState("");
  const [newFeatureDesc, setNewFeatureDesc] = useState("");

  const currentFeatures = useMemo(() => {
    if (!editing || isNew) return [];
    return serviceFeatures
      .filter((f) => f.service_id === editing.id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [editing, isNew, serviceFeatures]);

  function openNewModal() {
    const nextOrder =
      services.reduce((max, s) => Math.max(max, s.sort_order), 0) + 1;
    setIsNew(true);
    setNewBenefit("");
    setEditing({
      id: "",
      slug: "",
      number: String(nextOrder).padStart(2, "0"),
      title: "",
      tag: "",
      description: "",
      full_description: "",
      benefits: [],
      starting_price: "",
      image_url: "",
      image_public_id: "",
      seo_title: "",
      seo_description: "",
      sort_order: nextOrder,
      is_active: true,
    });
  }

  function openEditModal(service: ServiceItem) {
    setIsNew(false);
    setNewBenefit("");
    setEditing({ ...service, benefits: [...(service.benefits ?? [])] });
  }

  function addBenefitItem() {
    const trimmed = newBenefit.trim();
    if (!trimmed) return;
    setEditing((prev) =>
      prev
        ? { ...prev, benefits: [...(prev.benefits ?? []), trimmed] }
        : null
    );
    setNewBenefit("");
  }

  function removeBenefitItem(index: number) {
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            benefits: (prev.benefits ?? []).filter((_, idx) => idx !== index),
          }
        : null
    );
  }

  async function handleSaveService() {
    if (!editing) return;
    if (!editing.title.trim()) {
      onError("Service title is required.");
      return;
    }

    const cleanSlug = editing.slug.trim() || slugify(editing.title);
    const pendingBenefit = newBenefit.trim();
    const benefits = [
      ...(editing.benefits ?? []).map((line) => line.trim()).filter(Boolean),
      ...(pendingBenefit ? [pendingBenefit] : []),
    ];

    const payload = {
      ...editing,
      slug: cleanSlug,
      benefits,
    };

    if (isNew) {
      const { ok, data } = await apiRequest<ServiceItem>(
        "POST",
        { table: "services", data: payload },
        "save-service",
        `Created service "${editing.title}".`
      );
      if (ok && data) {
        setServices((prev) =>
          [...prev, data].sort((a, b) => a.sort_order - b.sort_order)
        );
        setNewBenefit("");
        setEditing(data);
        setIsNew(false);
      }
      return;
    }

    const { ok, data } = await apiRequest<ServiceItem>(
      "PUT",
      { table: "services", id: editing.id, data: payload },
      "save-service",
      `Updated service "${editing.title}".`
    );
    if (ok && data) {
      setServices((prev) =>
        prev
          .map((item) => (item.id === data.id ? data : item))
          .sort((a, b) => a.sort_order - b.sort_order)
      );
      setEditing(null);
    }
  }

  async function toggleActive(service: ServiceItem) {
    const { ok, data } = await apiRequest<ServiceItem>(
      "PUT",
      {
        table: "services",
        id: service.id,
        data: { is_active: !service.is_active },
      },
      `toggle-svc-${service.id}`,
      `${service.title} is now ${!service.is_active ? "active" : "hidden"}.`
    );
    if (ok && data) {
      setServices((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      );
    }
  }

  function handleDelete(service: ServiceItem) {
    requestConfirm({
      title: `Delete "${service.title}"?`,
      message:
        "This permanently removes the service, its detail page (/services/" +
        service.slug +
        "), and its features.",
      onConfirm: async () => {
        const { ok } = await apiRequest(
          "DELETE",
          { table: "services", id: service.id },
          `del-svc-${service.id}`,
          `Deleted "${service.title}".`
        );
        if (ok) {
          if (service.image_public_id) {
            fetch("/api/admin/cloudinary/destroy", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                publicId: service.image_public_id,
                resourceType: "image",
              }),
            }).catch(() => {});
          }
          setServices((prev) => prev.filter((item) => item.id !== service.id));
        }
      },
    });
  }

  async function addFeature() {
    if (!editing || isNew || !newFeatureTitle.trim()) return;
    const nextOrder =
      currentFeatures.reduce((max, f) => Math.max(max, f.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<ServiceFeature>(
      "POST",
      {
        table: "service_features",
        data: {
          service_id: editing.id,
          title: newFeatureTitle.trim(),
          description: newFeatureDesc.trim(),
          sort_order: nextOrder,
        },
      },
      "add-feature",
      "Added service feature."
    );
    if (ok && data) {
      setServiceFeatures((prev) => [...prev, data]);
      setNewFeatureTitle("");
      setNewFeatureDesc("");
    }
  }

  async function deleteFeature(featureId: string) {
    const { ok } = await apiRequest(
      "DELETE",
      { table: "service_features", id: featureId },
      `del-feat-${featureId}`,
      "Removed service feature."
    );
    if (ok) {
      setServiceFeatures((prev) => prev.filter((f) => f.id !== featureId));
    }
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Services Section Header"
        subtitle="Heading and summary shown above the Services section."
        action={
          <button
            type="button"
            disabled={busyKey === "save-svc-head"}
            onClick={() =>
              apiRequest(
                "PUT",
                { table: "site_settings", id: 1, data: settings },
                "save-svc-head",
                "Services section heading saved."
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" /> Save Header
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            label="Index Label"
            value={settings.services_index}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, services_index: v }))
            }
          />
          <Field
            label="Section Title"
            value={settings.services_title}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, services_title: v }))
            }
          />
          <Field
            label="Description"
            value={settings.services_description}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, services_description: v }))
            }
          />
        </div>
      </PanelCard>

      <PanelCard
        title="Services Directory"
        subtitle="Each active service appears in the navigation dropdown and gets its own /services/[slug] page."
        action={
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            <Plus className="size-3.5" /> Add Service
          </button>
        }
      >
        {services.length === 0 ? (
          <p className="text-sm text-stone-400">
            No services added yet. Click &ldquo;Add Service&rdquo; to create your
            first treatment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-stone-400">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Service</th>
                  <th className="py-2.5 pr-3">Slug</th>
                  <th className="py-2.5 pr-3">Price</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {services.map((service) => (
                  <tr key={service.id} className="text-stone-200">
                    <td className="py-3 pr-3 font-mono text-xs text-stone-400">
                      #{service.sort_order} ({service.number})
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-md bg-[#151618]">
                          {service.image_url && (
                            <img
                              src={service.image_url}
                              alt=""
                              className="size-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-white">{service.title}</p>
                          <p className="text-xs text-[#ff9297]">{service.tag}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-stone-400">
                      /services/{service.slug}
                    </td>
                    <td className="py-3 pr-3 text-xs">
                      {service.starting_price || "—"}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(service)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          service.is_active
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/10 text-stone-400"
                        }`}
                      >
                        {service.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`/services/${service.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Open public page"
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-white/10 text-stone-300 hover:text-white"
                        >
                          <ExternalLink className="size-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEditModal(service)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/10"
                        >
                          <Pencil className="size-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(service)}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-white/10 text-stone-300 hover:bg-red-500/20 hover:text-red-200"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelCard>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1e1f21] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-medium text-white">
                {isNew ? "Add New Service" : `Edit ${editing.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="grid size-9 place-items-center rounded-lg bg-[#2a2b2e] text-white hover:bg-[#bc1520]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field
                  label="Service Title *"
                  value={editing.title}
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: v,
                            slug: isNew ? slugify(v) : prev.slug,
                          }
                        : null
                    )
                  }
                />
                <Field
                  label="URL Slug *"
                  value={editing.slug}
                  placeholder="ceramic-coating"
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev ? { ...prev, slug: slugify(v) } : null
                    )
                  }
                />
                <Field
                  label="Tagline"
                  value={editing.tag}
                  placeholder="Deep gloss"
                  onChange={(v) =>
                    setEditing((prev) => (prev ? { ...prev, tag: v } : null))
                  }
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Field
                  label="Display Number"
                  value={editing.number}
                  placeholder="01"
                  onChange={(v) =>
                    setEditing((prev) => (prev ? { ...prev, number: v } : null))
                  }
                />
                <Field
                  label="Starting Price (Optional)"
                  value={editing.starting_price}
                  placeholder="₹18,000"
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev ? { ...prev, starting_price: v } : null
                    )
                  }
                />
                <Field
                  label="Sort Order"
                  type="number"
                  value={String(editing.sort_order)}
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev ? { ...prev, sort_order: Number(v) || 0 } : null
                    )
                  }
                />
              </div>

              <Field
                label="Short Summary (Service Cards)"
                textarea
                value={editing.description}
                onChange={(v) =>
                  setEditing((prev) =>
                    prev ? { ...prev, description: v } : null
                  )
                }
              />

              <Field
                label="Full Service Description (Detail Page)"
                textarea
                value={editing.full_description}
                onChange={(v) =>
                  setEditing((prev) =>
                    prev ? { ...prev, full_description: v } : null
                  )
                }
              />

              <div className="space-y-3 rounded-xl border border-white/10 bg-[#151618] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#ff9297]">
                  Key Benefits ({(editing.benefits ?? []).length}) — shown with tick marks
                </p>
                {(editing.benefits ?? []).map((benefit, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#1e1f21] px-3 py-2.5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <CheckCircle2 className="size-4 shrink-0 text-[#ff9297]" />
                      <input
                        type="text"
                        value={benefit}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  benefits: (prev.benefits ?? []).map((b, i) =>
                                    i === idx ? e.target.value : b
                                  ),
                                }
                              : null
                          )
                        }
                        className="min-w-0 flex-1 bg-transparent text-sm text-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBenefitItem(idx)}
                      aria-label="Remove benefit"
                      className="text-stone-400 hover:text-red-300"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newBenefit}
                    onChange={(e) => setNewBenefit(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addBenefitItem();
                      }
                    }}
                    placeholder="e.g. Self-healing top coat"
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#1e1f21] px-3 py-2 text-xs text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addBenefitItem}
                    className="shrink-0 rounded-lg bg-[#2a2b2e] px-3 py-2 text-xs font-semibold text-white hover:bg-[#bc1520]"
                  >
                    + Add Benefit
                  </button>
                </div>
              </div>

              <MediaUploader
                label="Cover Image"
                url={editing.image_url}
                publicId={editing.image_public_id}
                folder="services"
                maxDimension={1600}
                onError={onError}
                onChange={({ url, publicId }) =>
                  setEditing((prev) =>
                    prev
                      ? { ...prev, image_url: url, image_public_id: publicId }
                      : null
                  )
                }
              />

              <div className="grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
                <Field
                  label="SEO Title (Optional)"
                  value={editing.seo_title}
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev ? { ...prev, seo_title: v } : null
                    )
                  }
                />
                <Field
                  label="SEO Description (Optional)"
                  value={editing.seo_description}
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev ? { ...prev, seo_description: v } : null
                    )
                  }
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-stone-300">
                <input
                  type="checkbox"
                  checked={editing.is_active}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, is_active: e.target.checked } : null
                    )
                  }
                  className="accent-[#bc1520]"
                />
                Active (visible on website and navigation)
              </label>

              {!isNew && (
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#151618] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#ff9297]">
                    Service Features ({currentFeatures.length})
                  </p>
                  {currentFeatures.map((feat) => (
                    <div
                      key={feat.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-white/5 bg-[#1e1f21] p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {feat.title}
                        </p>
                        {feat.description && (
                          <p className="text-xs text-stone-400">
                            {feat.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteFeature(feat.id)}
                        className="text-stone-400 hover:text-red-300"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                  <div className="grid gap-2 pt-2 sm:grid-cols-[1fr_1.4fr_auto]">
                    <input
                      type="text"
                      value={newFeatureTitle}
                      onChange={(e) => setNewFeatureTitle(e.target.value)}
                      placeholder="Feature title"
                      className="rounded-lg border border-white/10 bg-[#1e1f21] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={newFeatureDesc}
                      onChange={(e) => setNewFeatureDesc(e.target.value)}
                      placeholder="Short description"
                      className="rounded-lg border border-white/10 bg-[#1e1f21] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={busyKey === "add-feature"}
                      onClick={addFeature}
                      className="rounded-lg bg-[#2a2b2e] px-3 py-2 text-xs font-semibold text-white hover:bg-[#bc1520]"
                    >
                      + Add Feature
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-lg border border-white/10 px-4 text-xs font-medium text-stone-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyKey === "save-service"}
                onClick={handleSaveService}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#bc1520] px-5 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
              >
                <Save className="size-3.5" />
                {busyKey === "save-service"
                  ? "Saving..."
                  : isNew
                    ? "Create Service"
                    : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
