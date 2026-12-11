# Dudes Car Detailing Mafia (DCDM)

Production-ready Next.js 15 App Router + Tailwind CSS v4 + Supabase + Cloudinary car detailing website & CMS, optimized for **Vercel Hobby (Free)** and **Supabase Free** tiers.

## Key Features

- **Dynamic Public Pages**: Home (`/`), About (`/about`), Services (`/services`), Dynamic Service Details (`/services/[slug]`), Filterable Gallery (`/gallery`), Customer Feedback (`/testimonials`), and Multi-Step Car Detailing Booking & Contact (`/contact`).
- **10-Section Admin Dashboard (`/admin`)**: Sidebar CMS covering Dashboard, Hero Banner (independent Desktop/Mobile image & video + preview), About & Stats, Services (slugs, benefits, features, SEO, pricing), Gallery & Categories, Brands, Process Steps, Enquiries (filters, search, status, notes, WhatsApp), Customer Feedback (star ratings & approval), and Global Website Settings.
- **Direct-to-Cloudinary Media Uploads**: Client-side WebP compression, progress bar, video validation, server-side SHA-1 upload signatures, and automatic cleanup (`destroy`). Supports optional Supabase Storage fallback if `ENABLE_SUPABASE_STORAGE_FALLBACK=true`.
- **WhatsApp Click-to-Chat Booking**: Enquiries save to Supabase with a unique reference number (`DCDM-YYYYMMDD-XXXX`) and generate a formatted `wa.me` message using the primary WhatsApp number from Website Settings.
- **Free-Tier Optimization**: 1-hour ISR (`revalidate = 3600`) with instant `revalidateTag("site-content")` on admin saves, middleware scoped strictly to `/admin/*` and `/api/admin/*`, `images: { unoptimized: true }`, and a twice-weekly Vercel Cron keepalive (`/api/cron/keepalive`).

---

## Setup Instructions

### 1. Supabase Database

- **Fresh Project**: Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
- **Upgrading an Existing Database**: Run [`supabase/migrations/001_upgrade_cms.sql`](./supabase/migrations/001_upgrade_cms.sql) — non-destructive and idempotent.
- **Admin User**: Go to **Supabase Dashboard -> Authentication -> Users -> Add User** to create your admin login, and turn **OFF** *"Allow new users to sign up"* under Authentication Sign In settings.

### 2. Environment Variables

Copy `.env.example` to `.env.local` (and configure the same keys in Vercel Project Settings):

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
ENABLE_SUPABASE_STORAGE_FALLBACK=false
ADMIN_EMAILS=admin@yourdomain.com
CRON_SECRET=your-long-random-secret
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

### 3. Verify & Run

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm dev
```
