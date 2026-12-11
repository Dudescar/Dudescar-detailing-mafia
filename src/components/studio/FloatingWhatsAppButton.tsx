"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsAppButton({
  whatsappNumber,
  businessName,
}: {
  whatsappNumber: string | null | undefined;
  businessName: string;
}) {
  const url = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${businessName}, I would like to book a detailing consultation.`
  );

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex h-13 items-center gap-2.5 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-[#0b1f12] shadow-2xl transition-transform duration-200 hover:scale-105 focus-visible:outline-white"
    >
      <MessageCircle className="size-5 shrink-0 fill-current" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
