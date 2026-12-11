"use client";

import { useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import {
  Field,
  PanelCard,
  adminInputClass,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type {
  GalleryCategory,
  GalleryItem,
  ServiceItem,
  SiteSettings,
} from "@/types/cms";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function GallerySection({
  settings,
  setSettings,
  gallery,
  setGallery,
  categories,
  setCategories,
  services,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  gallery: GalleryItem[];
  setGallery: React.Dispatch<React.SetStateAction<GalleryItem[]>>;
  categories: GalleryCategory[];
  setCategories: React.Dispatch<React.SetStateAction<GalleryCategory[]>>;
  services: ServiceItem[];
  apiRequest: AdminApiFn;
  requestConfirm: RequestConfirmFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const featuredCount = gallery.filter((g) => g.show_on_home).length;
  const existingVideo = gallery.find((g) => g.media_type === "video");

  async function addCategory() {
    if (!newCategoryName.trim()) return;
    const nextOrder =
      categories.reduce((max, c) => Math.max(max, c.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<GalleryCategory>(
      "POST",
      {
        table: "gallery_categories",
        data: {
          name: newCategoryName.trim(),
          slug: slugify(newCategoryName),
          sort_order: nextOrder,
          is_active: true,
        },
      },
      "add-cat",
      `Category "${newCategoryName.trim()}" added.`
    );
    if (ok && data) {
      setCategories((prev) => [...prev, data]);
      setNewCategoryName("");
    }
  }

  function deleteCategory(cat: GalleryCategory) {
    requestConfirm({
      title: `Delete category "${cat.name}"?`,
      message:
        "Items in this category will remain in the gallery as uncategorized.",
      onConfirm: async () => {
        const { ok } = await apiRequest(
          "DELETE",
          { table: "gallery_categories", id: cat.id },
          `del-cat-${cat.id}`,
          `Deleted category "${cat.name}".`
        );
        if (ok) {
          setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        }
      },
    });
  }

  function openNew() {
    const nextOrder =
      gallery.reduce((max, g) => Math.max(max, g.sort_order), 0) + 1;
    setIsNew(true);
    setEditing({
      id: "",
      caption: "",
      description: "",
      alt_text: "",
      image_url: "",
      media_type: "image",
      media_public_id: "",
      service_id: null,
      category_id: null,
      sort_order: nextOrder,
      is_active: true,
      show_on_home: featuredCount < 3,
    });
  }

  async function toggleHomeFeatured(item: GalleryItem) {
    const nextValue = !item.show_on_home;
    if (nextValue && featuredCount >= 3) {
      onError(
        "Only 3 gallery items can be shown on the homepage. Untick another item first."
      );
      return;
    }

    const { ok, data } = await apiRequest<GalleryItem>(
      "PUT",
      {
        table: "gallery_items",
        id: item.id,
        data: { show_on_home: nextValue },
      },
      `home-gal-${item.id}`,
      nextValue
        ? `"${item.caption}" will appear on the homepage.`
        : `"${item.caption}" removed from homepage.`
    );
    if (ok && data) {
      setGallery((prev) => prev.map((g) => (g.id === data.id ? data : g)));
    }
  }

  async function saveItem() {
    if (!editing) return;
    if (!editing.caption.trim() || !editing.image_url.trim()) {
      onError("Title and media URL are required.");
      return;
    }

    if (
      editing.media_type === "video" &&
      existingVideo &&
      existingVideo.id !== editing.id
    ) {
      onError(
        "Only 1 video is allowed in Gallery. Delete or replace the existing video first."
      );
      return;
    }

    if (
      editing.show_on_home &&
      gallery.filter((g) => g.show_on_home && g.id !== editing.id).length >= 3
    ) {
      onError(
        "Only 3 gallery items can be shown on the homepage. Untick another item first."
      );
      return;
    }

    if (isNew) {
      const { ok, data } = await apiRequest<GalleryItem>(
        "POST",
        { table: "gallery_items", data: editing },
        "save-gal",
        `Added "${editing.caption}" to gallery.`
      );
      if (ok && data) {
        setGallery((prev) =>
          [...prev, data].sort((a, b) => a.sort_order - b.sort_order)
        );
        setEditing(null);
      }
      return;
    }

    const { ok, data } = await apiRequest<GalleryItem>(
      "PUT",
      { table: "gallery_items", id: editing.id, data: editing },
      "save-gal",
      `Updated "${editing.caption}".`
    );
    if (ok && data) {
      setGallery((prev) =>
        prev
          .map((item) => (item.id === data.id ? data : item))
          .sort((a, b) => a.sort_order - b.sort_order)
      );
      setEditing(null);
    }
  }

  function deleteItem(item: GalleryItem) {
    requestConfirm({
      title: `Delete "${item.caption}"?`,
      message: "This gallery item will be permanently removed from your studio gallery.",
      onConfirm: async () => {
        const { ok } = await apiRequest(
          "DELETE",
          { table: "gallery_items", id: item.id },
          `del-gal-${item.id}`,
          `Deleted "${item.caption}".`
        );
        if (ok) {
          if (item.media_public_id) {
            fetch("/api/admin/cloudinary/destroy", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                publicId: item.media_public_id,
                resourceType: item.media_type,
              }),
            }).catch(() => {});
          }
          setGallery((prev) => prev.filter((g) => g.id !== item.id));
        }
      },
    });
  }

  const canUploadVideo =
    !editing || !existingVideo || existingVideo.id === editing.id;

  return (
    <div className="space-y-6">
      <PanelCard
        title="Gallery Header & Categories"
        subtitle="Manage section copy and filter categories for /gallery."
        action={
          <button
            type="button"
            disabled={busyKey === "save-gal-head"}
            onClick={() =>
              apiRequest(
                "PUT",
                { table: "site_settings", id: 1, data: settings },
                "save-gal-head",
                "Gallery section title saved."
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" /> Save Header
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Section Index"
            value={settings.gallery_index}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, gallery_index: v }))
            }
          />
          <Field
            label="Section Title"
            value={settings.gallery_title}
            onChange={(v) =>
              setSettings((prev) => ({ ...prev, gallery_title: v }))
            }
          />
        </div>

        <div className="mt-5 border-t border-white/10 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Gallery Categories
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#151618] px-3 py-1.5 text-xs text-stone-200"
              >
                {cat.name}
                <button
                  type="button"
                  onClick={() => deleteCategory(cat)}
                  className="text-stone-400 hover:text-red-300"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex max-w-md gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name (e.g. Ceramic Coating)"
              className="flex-1 rounded-lg border border-white/10 bg-[#151618] px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              disabled={busyKey === "add-cat"}
              onClick={addCategory}
              className="inline-flex items-center gap-1 rounded-lg bg-[#2a2b2e] px-3.5 text-xs font-semibold text-white hover:bg-[#bc1520]"
            >
              <Plus className="size-3.5" /> Add
            </button>
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Gallery Media Items"
        subtitle={`Homepage shows up to 3 ticked items (${featuredCount}/3 selected). Max 1 video allowed in gallery (${existingVideo ? "1/1 video used" : "0/1 video used"}).`}
        action={
          <button
            type="button"
            onClick={openNew}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
          >
            <Plus className="size-3.5" /> Add Media
          </button>
        }
      >
        {gallery.length === 0 ? (
          <p className="text-sm text-stone-400">No gallery items added yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#151618]"
              >
                <div className="relative aspect-[16/10] bg-black">
                  {item.media_type === "video" ? (
                    <video
                      src={item.image_url}
                      muted
                      playsInline
                      className="size-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.image_url}
                      alt={item.alt_text}
                      className="size-full object-cover"
                    />
                  )}
                  <span
                    className={`absolute top-2 left-2 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      item.is_active
                        ? "bg-emerald-500/80 text-white"
                        : "bg-black/75 text-stone-300"
                    }`}
                  >
                    {item.is_active ? "Active" : "Hidden"} · #{item.sort_order}
                    {item.media_type === "video" ? " · Video" : ""}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-white">
                    {item.caption}
                  </h3>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-stone-400">
                      {item.description}
                    </p>
                  )}

                  <label className="mt-3 flex items-center gap-2 text-xs font-medium text-stone-200">
                    <input
                      type="checkbox"
                      checked={Boolean(item.show_on_home)}
                      disabled={busyKey === `home-gal-${item.id}`}
                      onChange={() => toggleHomeFeatured(item)}
                      className="size-4 accent-[#bc1520]"
                    />
                    Show on Homepage (max 3)
                  </label>

                  <div className="mt-3 flex justify-end gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing({ ...item });
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-white hover:bg-white/10"
                    >
                      <Pencil className="size-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item)}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-white/10 text-stone-300 hover:bg-red-500/20 hover:text-red-200"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </PanelCard>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1e1f21] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-medium text-white">
                {isNew ? "Add Gallery Media" : "Edit Gallery Media"}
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
              <div className="grid gap-3 sm:grid-cols-[1fr_6rem]">
                <Field
                  label="Title / Caption *"
                  value={editing.caption}
                  onChange={(v) =>
                    setEditing((prev) =>
                      prev ? { ...prev, caption: v } : null
                    )
                  }
                />
                <Field
                  label="Order"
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
                label="Description"
                textarea
                value={editing.description}
                onChange={(v) =>
                  setEditing((prev) =>
                    prev ? { ...prev, description: v } : null
                  )
                }
              />

              <Field
                label="Accessible Alt Text"
                value={editing.alt_text}
                onChange={(v) =>
                  setEditing((prev) =>
                    prev ? { ...prev, alt_text: v } : null
                  )
                }
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                    Media Type
                  </span>
                  <select
                    value={editing.media_type}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              media_type: e.target.value as "image" | "video",
                            }
                          : null
                      )
                    }
                    className={adminInputClass}
                  >
                    <option value="image">Image</option>
                    <option value="video" disabled={!canUploadVideo}>
                      {canUploadVideo ? "Video (Max 1)" : "Video (1/1 limit reached)"}
                    </option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                    Category
                  </span>
                  <select
                    value={editing.category_id ?? ""}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, category_id: e.target.value || null }
                          : null
                      )
                    }
                    className={adminInputClass}
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
                    Assigned Service
                  </span>
                  <select
                    value={editing.service_id ?? ""}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, service_id: e.target.value || null }
                          : null
                      )
                    }
                    className={adminInputClass}
                  >
                    <option value="">None</option>
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <MediaUploader
                label={
                  canUploadVideo
                    ? "Upload Image or Video (only 1 video allowed across Gallery)"
                    : "Upload Image (1 video already exists in Gallery)"
                }
                url={editing.image_url}
                publicId={editing.media_public_id}
                folder="gallery"
                accept={canUploadVideo ? "both" : "image"}
                maxDimension={1600}
                onError={onError}
                onChange={({ url, publicId }) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          image_url: url,
                          media_public_id: publicId,
                          media_type:
                            canUploadVideo && /\.(mp4|webm|mov)(\?|$)/i.test(url)
                              ? "video"
                              : "image",
                        }
                      : null
                  )
                }
              />

              <div className="flex flex-wrap gap-5 pt-1">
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
                  Visible on /gallery page
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-stone-300">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.show_on_home)}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, show_on_home: e.target.checked } : null
                      )
                    }
                    className="accent-[#bc1520]"
                  />
                  Show on Homepage (max 3)
                </label>
              </div>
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
                disabled={busyKey === "save-gal"}
                onClick={saveItem}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#bc1520] px-5 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
              >
                <Save className="size-3.5" /> Save Media
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
