"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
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
 const [showPassword, setShowPassword] = useState(false);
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
 <div className="w-full max-w-md rounded-2xl bg-[#1e1f21] p-6 sm:p-8 shadow-2xl">
 <div className="flex flex-col items-center text-center">
 <img
 src="/dcdm-logo.png"
 alt="Dudes Car Detailing Mafia"
 className="h-12 w-auto object-contain"
 />
 <h1 className="mt-3 text-xl font-medium tracking-tight text-white">
 Admin Sign In
 </h1>
 </div>

 {!supabaseConfigured && (
 <div className="mt-5 rounded-xl bg-amber-500/10 p-4 text-xs leading-5 text-amber-200">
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
 className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#bc1520]/20 p-3.5 text-sm text-[#ffd2d5]"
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
 placeholder="Enter email"
 className="mt-1.5 w-full rounded-lg bg-[#151618] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:outline-none disabled:opacity-50"
 />
 </div>

 <div>
 <label
 htmlFor="admin-password"
 className="block text-xs font-semibold uppercase tracking-wider text-stone-300"
 >
 Password
 </label>
 <div className="relative mt-1.5">
 <input
 id="admin-password"
 type={showPassword ? "text" : "password"}
 required
 autoComplete="current-password"
 disabled={!supabaseConfigured || loading}
 value={password}
 onChange={(e) => setPassword(e.target.value)}
 placeholder="Enter password"
 className="w-full rounded-lg bg-[#151618] py-2.5 pr-10 pl-3.5 text-sm text-white placeholder:text-stone-500 focus:outline-none disabled:opacity-50"
 />
 <button
 type="button"
 onClick={() => setShowPassword((prev) => !prev)}
 aria-label={showPassword ? "Hide password" : "Show password"}
 className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 transition-colors hover:text-white"
 >
 {showPassword ? (
 <EyeOff className="size-4" aria-hidden="true" />
 ) : (
 <Eye className="size-4" aria-hidden="true" />
 )}
 </button>
 </div>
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
