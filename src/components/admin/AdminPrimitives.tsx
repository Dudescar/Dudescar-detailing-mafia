"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

export const adminInputClass =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-[#151618] px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none";

export function Field({
  label,
  value,
  onChange,
  textarea = false,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  textarea?: boolean;
  type?: string;
  placeholder?: string;
}) {
  const safeValue = value ?? "";
  return (
    <label className="block">
      <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
        {label}
      </span>
      {textarea ? (
        <textarea
          rows={3}
          value={safeValue}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={adminInputClass}
        />
      ) : (
        <input
          type={type}
          value={safeValue}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={adminInputClass}
        />
      )}
    </label>
  );
}

export function PanelCard({
  title,
  subtitle,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#1e1f21] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-lg font-medium tracking-tight text-white">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-stone-400">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export type AdminApiFn = <T>(
  method: "PUT" | "POST" | "DELETE",
  payload: Record<string, unknown>,
  key: string,
  successMsg: string
) => Promise<{ ok: boolean; data: T | null }>;

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
}

export type RequestConfirmFn = (request: ConfirmRequest) => void;

export function ConfirmDeleteModal({
  request,
  busy,
  onCancel,
  onConfirm,
}: {
  request: ConfirmRequest | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!request) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={() => !busy && onCancel()}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1e1f21] p-6 text-[#f5f3f0] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#bc1520]/20 text-[#ff9297]">
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#ff9297]">
                Confirm Action
              </p>
              <h3
                id="confirm-delete-title"
                className="mt-0.5 text-lg font-medium tracking-tight text-white"
              >
                {request.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation"
            className="grid size-8 place-items-center rounded-lg bg-[#2a2b2e] text-stone-300 hover:bg-[#bc1520] hover:text-white disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-stone-300">
          {request.message}
        </p>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="h-10 rounded-lg border border-white/15 bg-[#151618] px-4 text-xs font-semibold text-stone-200 hover:bg-[#2a2b2e] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {request.confirmLabel || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
