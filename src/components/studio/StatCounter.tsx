"use client";

import { useEffect, useRef, useState } from "react";

function parseStatValue(raw: string): {
  prefix: string;
  target: number;
  suffix: string;
  useCommas: boolean;
} | null {
  const match = raw.trim().match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/);
  if (!match) return null;

  const [, prefix, numStr, suffix] = match;
  const target = Number(numStr.replace(/,/g, ""));
  if (!Number.isFinite(target) || target <= 1) return null;

  return {
    prefix,
    target,
    suffix,
    useCommas: numStr.includes(","),
  };
}

export function StatCounter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    setDisplay(value);
    hasAnimated.current = false;
  }, [value]);

  useEffect(() => {
    const node = ref.current;
    const parsed = parseStatValue(value);
    if (!node || !parsed) return;

    let rafId = 0;

    const startAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const duration = 1100;
      const startTime = performance.now();
      const { prefix, target, suffix, useCommas } = parsed;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        // Smooth easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.max(1, Math.round(1 + (target - 1) * eased));
        const formatted = useCommas
          ? current.toLocaleString("en-US")
          : String(current);

        setDisplay(`${prefix}${formatted}${suffix}`);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };

      setDisplay(`${prefix}1${suffix}`);
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.intersectionRatio >= 0.25) {
          startAnimation();
        } else if (!entry.isIntersecting) {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
          hasAnimated.current = false;
        }
      },
      { threshold: [0, 0.25] }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value]);

  return <span ref={ref}>{display}</span>;
}
