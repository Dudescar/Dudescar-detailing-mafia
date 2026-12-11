import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/public";
import { isAuthorizedAdminEmail } from "@/lib/admin-allowlist";

export { isAuthorizedAdminEmail };

export async function getAdminSession() {
  if (!isSupabaseConfigured()) {
    return { configured: false as const, user: null, supabase: null };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAuthorizedAdminEmail(user.email)) {
    return { configured: true as const, user: null, supabase };
  }

  return { configured: true as const, user, supabase };
}
