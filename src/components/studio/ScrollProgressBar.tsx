"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function ScrollProgressBar() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAdmin) return;
    let rafId = 0;

    function updateProgress() {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;

      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;

      el.style.transform = `scaleX(${ratio})`;
    }

    function onScroll() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    }

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] hidden h-[3px] bg-white/5 md:block"
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#bc1520] via-[#e32230] to-[#ff6b74] shadow-[0_0_10px_rgba(188,21,32,0.85)] will-change-transform"
      />
    </div>
  );
}
