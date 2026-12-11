"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import {
  Field,
  PanelCard,
  type AdminApiFn,
  type RequestConfirmFn,
} from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { SiteSettings, StudioStat } from "@/types/cms";

export function AboutSection({
  settings,
  setSettings,
  stats,
  setStats,
  apiRequest,
  requestConfirm,
  busyKey,
  onError,
}: {
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  stats: StudioStat[];
  setStats: React.Dispatch<React.SetStateAction<StudioStat[]>>;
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

  const MAX_STUDIO_STATS = 4;
  const statLimitReached = stats.length >= MAX_STUDIO_STATS;

  async function addStat() {
    if (statLimitReached) {
      onError("Limit reached (4/4). Delete an existing highlight to add a new one.");
      return;
    }
    const nextOrder =
      stats.reduce((max, s) => Math.max(max, s.sort_order), 0) + 1;
    const { ok, data } = await apiRequest<StudioStat>(
      "POST",
      {
        table: "studio_stats",
        data: {
          value: "100%",
          label: "New Highlight",
          is_highlighted: false,
          sort_order: nextOrder,
        },
      },
      "add-stat",
      "Added new studio statistic."
    );
    if (ok && data) setStats((prev) => [...prev, data]);
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="About Studio Content"
        subtitle="Manage the About heading, story, and studio photography."
        action={
          <button
            type="button"
            disabled={busyKey === "save-about"}
            onClick={() =>
              apiRequest(
                "PUT",
                { table: "site_settings", id: 1, data: settings },
                "save-about",
                "About section saved."
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {busyKey === "save-about" ? "Saving..." : "Save About Section"}
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Section Index"
            value={settings.about_index}
            onChange={(v) => updateSetting("about_index", v)}
          />
          <Field
            label="Main Title"
            value={settings.about_title}
            onChange={(v) => updateSetting("about_title", v)}
          />
          <Field
            label="Since / City Label"
            value={settings.about_since_label}
            onChange={(v) => updateSetting("about_since_label", v)}
          />
          <Field
            label="Story Card Heading"
            value={settings.about_heading}
            onChange={(v) => updateSetting("about_heading", v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Story Description"
              textarea
              value={settings.about_description}
              onChange={(v) => updateSetting("about_description", v)}
            />
          </div>
          <Field
            label="CTA Text"
            value={settings.about_cta_text}
            onChange={(v) => updateSetting("about_cta_text", v)}
          />
          <Field
            label="Image Alt Text"
            value={settings.about_image_alt}
            onChange={(v) => updateSetting("about_image_alt", v)}
          />
          <div className="sm:col-span-2">
            <MediaUploader
              label="About Studio Photo"
              url={settings.about_image_url}
              publicId={settings.about_image_public_id}
              folder="about"
              maxDimension={1600}
              onError={onError}
              onChange={({ url, publicId }) =>
                setSettings((prev) => ({
                  ...prev,
                  about_image_url: url,
                  about_image_public_id: publicId,
                }))
              }
            />
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Studio Highlights & Statistics"
        subtitle={`Metric tiles shown below the hero and on the About page (${stats.length}/${MAX_STUDIO_STATS} used).`}
        action={
          <button
            type="button"
            disabled={busyKey === "add-stat" || statLimitReached}
            onClick={addStat}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-3.5" />
            {statLimitReached ? "Limit Reached (4/4)" : "Add Statistic"}
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {stats.map((stat, idx) => (
            <div
              key={stat.id}
              className="space-y-3 rounded-xl border border-white/10 bg-[#151618] p-4"
            >
              <div className="grid grid-cols-[1fr_1.4fr_5rem] gap-3">
                <Field
                  label="Value"
                  value={stat.value}
                  onChange={(v) =>
                    setStats((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, value: v } : s))
                    )
                  }
                />
                <Field
                  label="Label"
                  value={stat.label}
                  onChange={(v) =>
                    setStats((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, label: v } : s))
                    )
                  }
                />
                <Field
                  label="Order"
                  type="number"
                  value={String(stat.sort_order)}
                  onChange={(v) =>
                    setStats((prev) =>
                      prev.map((s, i) =>
                        i === idx ? { ...s, sort_order: Number(v) || 0 } : s
                      )
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs text-stone-300">
                  <input
                    type="checkbox"
                    checked={stat.is_highlighted}
                    onChange={(e) =>
                      setStats((prev) =>
                        prev.map((s, i) =>
                          i === idx
                            ? { ...s, is_highlighted: e.target.checked }
                            : s
                        )
                      )
                    }
                    className="accent-[#bc1520]"
                  />
                  Crimson highlight tile
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: `Delete "${stat.label}"?`,
                        message: "This highlight statistic will be removed from the studio homepage.",
                        onConfirm: async () => {
                          const { ok } = await apiRequest(
                            "DELETE",
                            { table: "studio_stats", id: stat.id },
                            `del-stat-${stat.id}`,
                            "Statistic deleted."
                          );
                          if (ok) {
                            setStats((prev) => prev.filter((s) => s.id !== stat.id));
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
                    disabled={busyKey === `stat-${stat.id}`}
                    onClick={() =>
                      apiRequest(
                        "PUT",
                        { table: "studio_stats", id: stat.id, data: stat },
                        `stat-${stat.id}`,
                        `Saved "${stat.label}".`
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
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
