"use client";

const CACHE_NAME = "dcdm-video-cache-v1";
const STORAGE_KEY = "dcdm_cached_videos";
const MAX_LOCAL_ENTRIES = 12;

// Share resolved blob URLs per tab session so scrolled components never re-fetch
const activeBlobUrls = new Map<string, string>();
const inFlightCacheOps = new Map<string, Promise<void>>();

function readRegistry(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeRegistry(entryUrl: string) {
  if (typeof window === "undefined") return;
  try {
    const next = readRegistry();
    next[entryUrl] = Date.now();
    const keys = Object.keys(next);
    if (keys.length > MAX_LOCAL_ENTRIES) {
      keys
        .sort((a, b) => next[a] - next[b])
        .slice(0, keys.length - MAX_LOCAL_ENTRIES)
        .forEach((oldest) => delete next[oldest]);
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage quota/private-browsing errors cleanly
  }
}

/**
 * Resolves a locally cached blob URL if this video was previously cached in browser
 * Cache Storage + tracked in localStorage, otherwise returns the original CDN URL.
 */
export async function getCachedVideoSrc(url: string): Promise<string> {
  if (!url || typeof window === "undefined") return url;

  const existingBlob = activeBlobUrls.get(url);
  if (existingBlob) return existingBlob;

  if (!("caches" in window)) return url;

  try {
    const cache = await window.caches.open(CACHE_NAME);
    const match = await cache.match(url);
    if (match) {
      const blob = await match.blob();
      if (blob.size > 0) {
        const objectUrl = URL.createObjectURL(blob);
        activeBlobUrls.set(url, objectUrl);
        writeRegistry(url);
        return objectUrl;
      }
    }
  } catch {
    // Ignore Cache Storage restrictions cleanly and stream CDN URL directly
  }

  return url;
}

/**
 * Stores a played video response into Cache Storage + records its URL in localStorage
 * so future page visits reuse the local cached copy instead of re-downloading.
 */
export function cacheVideoInBackground(url: string): void {
  if (!url || typeof window === "undefined") return;
  if (activeBlobUrls.has(url) || inFlightCacheOps.has(url)) return;

  const registry = readRegistry();
  if (!("caches" in window)) {
    writeRegistry(url);
    return;
  }

  const job = (async () => {
    try {
      const cache = await window.caches.open(CACHE_NAME);
      const existing = await cache.match(url);
      if (existing) {
        writeRegistry(url);
        return;
      }

      // If not already cached, warm the browser cache once without blocking playback
      if (!registry[url]) {
        const res = await fetch(url, { mode: "cors", credentials: "omit" });
        if (res.ok && res.status === 200) {
          await cache.put(url, res.clone());
          writeRegistry(url);
        }
      }
    } catch {
      // Ignore quota / opaque / offline errors cleanly
    } finally {
      inFlightCacheOps.delete(url);
    }
  })();

  inFlightCacheOps.set(url, job);
}
