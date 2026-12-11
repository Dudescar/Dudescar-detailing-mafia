import { createClient } from "@supabase/supabase-js";

export function getPublicSupabaseEnv(): {
  url: string | undefined;
  key: string | undefined;
} {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    key: (
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )?.trim(),
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getPublicSupabaseEnv();
  return Boolean(url && key);
}

/**
 * Cookie-free public client for ISR-cached server reads.
 * Avoids calling cookies() so public pages stay statically cacheable on Vercel.
 */
export function createPublicSupabaseClient() {
  const { url, key } = getPublicSupabaseEnv();
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Server-only admin client using the secret / service role key (never import in client code).
 */
export function createServiceRoleSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
