"use client";

import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";

interface MediaUploaderProps {
  label: string;
  url: string;
  publicId?: string;
  onChange: (next: { url: string; publicId: string }) => void;
  onCommit?: (next: { url: string; publicId: string }) => void;
  folder: string;
  accept?: "image" | "video" | "both";
  maxDimension?: number;
  maxVideoMb?: number;
  onError: (message: string) => void;
}

async function compressImageToWebP(
  file: File,
  maxDimension: number
): Promise<File> {
  if (file.type === "image/svg+xml" || file.size < 90_000) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale =
        img.width > maxDimension || img.height > maxDimension
          ? Math.min(maxDimension / img.width, maxDimension / img.height)
          : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const webpName = file.name.replace(/\.[^.]+$/, "") + ".webp";
          resolve(new File([blob], webpName, { type: "image/webp" }));
        },
        "image/webp",
        0.84
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function uploadWithProgress(
  endpoint: string,
  formData: FormData,
  onProgress: (percent: number) => void
): Promise<{ secure_url?: string; public_id?: string; error?: { message?: string } }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parsed);
        } else {
          const msg = parsed?.error?.message || "Cloudinary upload failed.";
          if (msg.includes('actions=["create"]') || xhr.status === 403) {
            reject(
              new Error(
                "Cloudinary API key lacks 'create' (Upload) permission. In Cloudinary Console -> Settings -> API Keys, use an Admin/Upload-enabled API key."
              )
            );
          } else {
            reject(new Error(msg));
          }
        }
      } catch {
        reject(new Error("Invalid response from Cloudinary."));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.send(formData);
  });
}

export function MediaUploader({
  label,
  url,
  publicId = "",
  onChange,
  onCommit,
  folder,
  accept = "image",
  maxDimension = 1600,
  maxVideoMb = 100,
  onError,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [removing, setRemoving] = useState(false);

  const acceptMime =
    accept === "video"
      ? "video/mp4,video/webm,video/quicktime"
      : accept === "both"
        ? "image/webp,image/png,image/jpeg,image/svg+xml,video/mp4,video/webm,video/quicktime"
        : "image/webp,image/png,image/jpeg,image/svg+xml";

  const isVideoUrl =
    accept === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(url);

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;

    const isVideo = file.type.startsWith("video/");
    if (isVideo && file.size > maxVideoMb * 1024 * 1024) {
      onError(`Video must be under ${maxVideoMb} MB.`);
      return;
    }

    setProgress(5);
    try {
      const prepared = isVideo
        ? file
        : await compressImageToWebP(file, maxDimension);

      const signRes = await fetch("/api/admin/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          resourceType: isVideo ? "video" : "image",
        }),
      });

      const signPayload = (await signRes.json()) as {
        configured?: boolean;
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        signature?: string;
        folder?: string;
        resourceType?: "image" | "video";
        error?: string;
      };

      if (signRes.ok && signPayload.configured && signPayload.cloudName) {
        const formData = new FormData();
        formData.append("file", prepared);
        formData.append("api_key", signPayload.apiKey ?? "");
        formData.append("timestamp", String(signPayload.timestamp ?? ""));
        formData.append("signature", signPayload.signature ?? "");
        formData.append("folder", signPayload.folder ?? folder);

        const uploadUrl = `https://api.cloudinary.com/v1_1/${signPayload.cloudName}/${signPayload.resourceType}/upload`;
        const uploaded = await uploadWithProgress(
          uploadUrl,
          formData,
          setProgress
        );

        if (!uploaded.secure_url || !uploaded.public_id) {
          throw new Error("Cloudinary did not return an asset URL.");
        }

        if (publicId && publicId !== uploaded.public_id) {
          fetch("/api/admin/cloudinary/destroy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              publicId,
              resourceType: isVideo ? "video" : "image",
            }),
          }).catch(() => {});
        }

        const next = {
          url: uploaded.secure_url,
          publicId: uploaded.public_id,
        };
        onChange(next);
        onCommit?.(next);
        return;
      }

      throw new Error(
        signPayload.error ||
          "Cloudinary credentials are not configured in environment variables."
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : "Media upload failed.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    if (!url && !publicId) return;
    setRemoving(true);
    try {
      if (publicId) {
        await fetch("/api/admin/cloudinary/destroy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId,
            resourceType: isVideoUrl ? "video" : "image",
          }),
        });
      }
      const cleared = { url: "", publicId: "" };
      onChange(cleared);
      onCommit?.(cleared);
    } catch {
      const cleared = { url: "", publicId: "" };
      onChange(cleared);
      onCommit?.(cleared);
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
        {label}
      </span>

      <div className="flex flex-wrap items-center gap-3">
        <div className="size-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#151618]">
          {url ? (
            isVideoUrl ? (
              <video
                src={url}
                muted
                playsInline
                className="size-full object-cover"
              />
            ) : (
              <img src={url} alt="" className="size-full object-cover" />
            )
          ) : (
            <div className="grid size-full place-items-center text-[10px] text-stone-500">
              Empty
            </div>
          )}
        </div>

        <input
          type="text"
          value={url}
          onChange={(e) => onChange({ url: e.target.value, publicId })}
          placeholder="https://res.cloudinary.com/... or /asset.webp"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#151618] px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none"
        />

        <input
          ref={inputRef}
          type="file"
          accept={acceptMime}
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files?.[0])}
        />

        <button
          type="button"
          disabled={progress !== null}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#2a2b2e] px-3 text-xs font-semibold text-white hover:bg-[#383a3e] disabled:opacity-50"
        >
          {progress !== null ? (
            <>
              <Loader2 className="size-3.5 animate-spin" /> {progress}%
            </>
          ) : (
            <>
              <Upload className="size-3.5" /> {url ? "Replace" : "Upload"}
            </>
          )}
        </button>

        {url && (
          <button
            type="button"
            disabled={removing}
            onClick={handleRemove}
            title="Remove media"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#222426] text-stone-300 hover:bg-red-500/20 hover:text-red-200 disabled:opacity-50"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>

      {progress !== null && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[#bc1520] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
