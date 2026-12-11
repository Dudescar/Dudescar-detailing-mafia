"use client";

import { useState, type FormEvent } from "react";
import { Lock, ArrowUpRight, AlertCircle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function AdminLoginForm({
  supabaseConfigured,
  initialError,
}: {
  supabaseConfigured: boolean;
  initialError?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!supabaseConfigured) return;

    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      window.location.assign("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#151618] px-4 py-12 text-[#f5f3f0] flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1e1f21] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-[#bc1520] text-white">
              <Lock className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#ff9297]">
                DCDM Studio
              </p>
              <h1 className="text-xl font-medium tracking-tight text-white">
                Admin Sign In
              </h1>
            </div>
          </div>
          <a
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-stone-300 hover:text-[#ff9297]"
          >
            Site <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        {!supabaseConfigured && (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-5 text-amber-200">
            <p className="font-semibold text-amber-100">
              Supabase environment variables missing
            </p>
            <p className="mt-1">
              Set <code className="text-white">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
              <code className="text-white">.env.local</code> (and Vercel Project
              Settings) to enable admin authentication.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#ff6972]/30 bg-[#bc1520]/20 p-3.5 text-sm text-[#ffd2d5]"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-300"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              disabled={!supabaseConfigured || loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@carcare.in"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#151618] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-300"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              disabled={!supabaseConfigured || loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#151618] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={!supabaseConfigured || loading}
            className="studio-button w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in to Studio Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}
