"use client";

import { useState } from "react";
import {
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
import type {
  ServiceFaqItem,
  ServiceFeature,
  ServiceItem,
  ServiceMediaItem,
  SiteSettings,
} from "@/types/cms";

const MAX_SERVICE_FAQS = 5;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeGalleryImages(raw: unknown): ServiceMediaItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ServiceMediaItem =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as ServiceMediaItem).url === "string" &&
        Boolean((item as ServiceMediaItem).url.trim())
    )
    .map((item) => ({
      url: item.url.trim(),
      publicId: typeof item.publicId === "string" ? item.publicId : "",
    }));
}

function normalizeFaqs(raw: unknown): ServiceFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ServiceFaqItem =>
        Boolean(item) && typeof item === "object"
    )
    .slice(0, MAX_SERVICE_FAQS)
    .map((item) => ({
      question: typeof item.question === "string" ? item.question : "",
      answer: typeof item.answer === "string" ? item.answer : "",
    }));
}

export function ServicesSection({
  settings,
  setSettings,
  services,
  setServices,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  serviceFeatures?: ServiceFeature[];
  setServiceFeatures?: React.Dispatch<React.SetStateAction<ServiceFeature[]>>;
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  function openNewModal() {
    const nextOrder =
      services.reduce((max, s) => Math.max(max, s.sort_order), 0) + 1;
    setIsNew(true);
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
      gallery_images: [],
      faqs: [{ question: "", answer: "" }],
      seo_title: "",
      seo_description: "",
      sort_order: nextOrder,
      is_active: true,
    });
  }

  function openEditModal(service: ServiceItem) {
    setIsNew(false);
    const existingFaqs = normalizeFaqs(service.faqs);
    setEditing({
      ...service,
      gallery_images: normalizeGalleryImages(service.gallery_images),
      faqs: existingFaqs.length > 0 ? existingFaqs : [{ question: "", answer: "" }],
    });
  }

  function addGalleryImage(next: ServiceMediaItem) {
    if (!next.url.trim()) return;
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            gallery_images: [...(prev.gallery_images ?? []), next],
          }
        : null
    );
  }

  function removeGalleryImage(index: number) {
    const target = editing?.gallery_images?.[index];
    if (target?.publicId) {
      fetch("/api/admin/cloudinary/destroy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicId: target.publicId,
          resourceType: "image",
        }),
      }).catch(() => {});
    }
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            gallery_images: (prev.gallery_images ?? []).filter((_, i) => i !== index),
          }
        : null
    );
  }

  function addFaqRow() {
    setEditing((prev) => {
      if (!prev) return null;
      const current = prev.faqs ?? [];
      if (current.length >= MAX_SERVICE_FAQS) return prev;
      return {
        ...prev,
        faqs: [...current, { question: "", answer: "" }],
      };
    });
  }

  function updateFaqRow(index: number, key: "question" | "answer", value: string) {
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            faqs: (prev.faqs ?? []).map((item, idx) =>
              idx === index ? { ...item, [key]: value } : item
            ),
          }
        : null
    );
  }

  function removeFaqRow(index: number) {
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            faqs: (prev.faqs ?? []).filter((_, idx) => idx !== index),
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
    const cleanGalleryImages = normalizeGalleryImages(editing.gallery_images);
    const cleanFaqs = (editing.faqs ?? [])
      .slice(0, MAX_SERVICE_FAQS)
      .map((faq) => ({
        question: faq.question.trim(),
        answer: faq.answer.trim(),
      }))
      .filter((faq) => Boolean(faq.question || faq.answer));

    const payload = {
      title: editing.title.trim(),
      slug: cleanSlug,
      number: editing.number || "01",
      description: editing.description.trim(),
      full_description: editing.full_description.trim(),
      image_url: editing.image_url.trim(),
      image_public_id: editing.image_public_id.trim(),
      gallery_images: cleanGalleryImages,
      faqs: cleanFaqs,
      sort_order: editing.sort_order,
      is_active: editing.is_active,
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
        setEditing(null);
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
        "This permanently removes the service and its detail page (/services/" +
        service.slug +
        ").",
      onConfirm: async () => {
        const { ok } = await apiRequest(
          "DELETE",
          { table: "services", id: service.id },
          `del-svc-${service.id}`,
          `Deleted "${service.title}".`
        );
        if (ok) {
          const publicIds = [
            service.image_public_id,
            ...normalizeGalleryImages(service.gallery_images).map((img) => img.publicId),
          ].filter(Boolean);

          for (const publicId of publicIds) {
            fetch("/api/admin/cloudinary/destroy", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                publicId,
                resourceType: "image",
              }),
            }).catch(() => {});
          }
          setServices((prev) => prev.filter((item) => item.id !== service.id));
        }
      },
    });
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
          <div className="sm:col-span-3">
            <MediaUploader
              label="Services Page Top Banner Image"
              url={settings.services_banner_url || ""}
              publicId={settings.services_banner_public_id || ""}
              folder="banners"
              maxDimension={1920}
              onError={onError}
              onChange={({ url, publicId }) =>
                setSettings((prev) => ({
                  ...prev,
                  services_banner_url: url,
                  services_banner_public_id: publicId,
                }))
              }
            />
          </div>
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
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-stone-400">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Service Title</th>
                  <th className="py-2.5 pr-3">URL Path</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className="text-stone-200">
                    <td className="py-3 pr-3 font-mono text-xs text-stone-400">
                      #{service.sort_order}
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
                        <p className="font-medium text-white">{service.title}</p>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-stone-400">
                      /services/{service.slug}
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
                          className="inline-flex size-8 items-center justify-center rounded-lg text-stone-300 hover:text-white"
                        >
                          <ExternalLink className="size-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEditModal(service)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-white hover:bg-white/10"
                        >
                          <Pencil className="size-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(service)}
                          className="inline-flex size-8 items-center justify-center rounded-lg text-stone-300 hover:bg-red-500/20 hover:text-red-200"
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
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#1e1f21] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4">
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

            <div className="mt-4 space-y-5">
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
                label="Short Description"
                textarea
                value={editing.description}
                onChange={(v) =>
                  setEditing((prev) =>
                    prev ? { ...prev, description: v } : null
                  )
                }
              />

              <Field
                label="Description"
                textarea
                value={editing.full_description}
                onChange={(v) =>
                  setEditing((prev) =>
                    prev ? { ...prev, full_description: v } : null
                  )
                }
              />

              <MediaUploader
                label="Cover Image (Full-Width Top Banner on Service Details Page)"
                url={editing.image_url}
                publicId={editing.image_public_id}
                folder="services"
                maxDimension={1920}
                onError={onError}
                onChange={({ url, publicId }) =>
                  setEditing((prev) =>
                    prev
                      ? { ...prev, image_url: url, image_public_id: publicId }
                      : null
                  )
                }
              />

              {/* Multiple Images */}
              <div className="space-y-3 rounded-xl bg-[#151618] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                    Multiple Images ({(editing.gallery_images ?? []).length})
                  </p>
                </div>

                {(editing.gallery_images ?? []).length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {(editing.gallery_images ?? []).map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="group relative aspect-[1.45] overflow-hidden rounded-lg bg-[#26282d]"
                      >
                        <img
                          src={img.url}
                          alt=""
                          className="size-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          aria-label="Remove image"
                          className="absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-black/75 text-white hover:bg-[#bc1520]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <MediaUploader
                  label="Add Image to Service Gallery"
                  url=""
                  publicId=""
                  folder="services/gallery"
                  maxDimension={1600}
                  onError={onError}
                  onChange={() => {}}
                  onCommit={addGalleryImage}
                />
              </div>

              {/* Questions & Answers (Up to 5) */}
              <div className="space-y-3 rounded-xl bg-[#151618] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                    Questions &amp; Answers ({(editing.faqs ?? []).length}/{MAX_SERVICE_FAQS})
                  </p>
                  {(editing.faqs ?? []).length < MAX_SERVICE_FAQS && (
                    <button
                      type="button"
                      onClick={addFaqRow}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2a2b2e] px-3 text-xs font-semibold text-white hover:bg-[#bc1520]"
                    >
                      <Plus className="size-3.5" /> Add Q&amp;A
                    </button>
                  )}
                </div>

                {(editing.faqs ?? []).map((faq, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 rounded-lg bg-[#1e1f21] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#ff9297]">
                        Question {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaqRow(idx)}
                        aria-label={`Remove question ${idx + 1}`}
                        className="text-stone-400 hover:text-red-300"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaqRow(idx, "question", e.target.value)}
                      placeholder={`Enter question ${idx + 1}`}
                      className="w-full rounded-lg bg-[#26282d] px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:bg-[#2c2e34] focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaqRow(idx, "answer", e.target.value)}
                      placeholder={`Enter answer ${idx + 1}`}
                      className="w-full rounded-lg bg-[#26282d] px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:bg-[#2c2e34] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-stone-300">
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
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-lg px-4 text-xs font-medium text-stone-300 hover:text-white"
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
