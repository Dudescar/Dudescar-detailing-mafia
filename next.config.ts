import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function createNextConfig(phase: string): NextConfig {
  return {
    // Keep dev server artifacts isolated from `next build` so running a build
    // never clobbers an active `next dev` server's CSS/JS chunks.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    // Serve pre-optimized assets directly from /public and Cloudinary CDN
    // to stay well within Vercel Hobby's monthly Image Optimization quota.
    images: {
      unoptimized: true,
    },
    poweredByHeader: false,
    async headers() {
      return [
        {
          source: "/brand-logos/:path*",
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=3600, must-revalidate",
            },
          ],
        },
        {
          source:
            "/:file(dcdm-logo\\.png|dcdm-logo\\.webp|studio-silver\\.webp|studio-car\\.png|detailing-process\\.png|hero-car\\.png|car-care-logo\\.png|favicon\\.png)",
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=3600, must-revalidate",
            },
          ],
        },
      ];
    },
  };
}
