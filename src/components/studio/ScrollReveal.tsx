"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  variant = "section",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "section" | "card";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    let revealed = false;
    let raf1 = 0;
    let raf2 = 0;

    const trigger = () => {
      if (revealed) return;
      revealed = true;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
    };

    const checkRect = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        trigger();
      }
    };

    checkRect();

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          trigger();
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "40px 0px -10px 0px" }
    );

    observer.observe(node);
    window.addEventListener("scroll", checkRect, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      observer.disconnect();
      window.removeEventListener("scroll", checkRect);
    };
  }, []);

  const hiddenTransform =
    variant === "card"
      ? "translate-y-10 scale-[0.93] opacity-0"
      : "translate-y-5 scale-[0.985] opacity-0";

  return (
    <div
      ref={ref}
      style={{
        willChange: "transform, opacity",
        ...(delay > 0 ? { transitionDelay: `${delay}s` } : {}),
      }}
      className={`transform-gpu transition-[transform,opacity] duration-[700ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible ? "translate-y-0 scale-100 opacity-100" : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
}
