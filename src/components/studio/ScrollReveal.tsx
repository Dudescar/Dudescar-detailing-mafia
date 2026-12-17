"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  variant = "section",
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "section" | "card";
  direction?: "up" | "left";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setVisible(true);
        } else {
          setVisible(false);
        }
      },
      { threshold: 0.05, rootMargin: "0px" }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  const hiddenClass =
    direction === "left"
      ? "-translate-x-[4.5rem] opacity-0"
      : variant === "card"
        ? "translate-y-12 opacity-0"
        : "translate-y-10 opacity-0";

  const animationName =
    direction === "left" ? "reveal-from-left" : "reveal-from-bottom";

  return (
    <div
      ref={ref}
      style={
        visible
          ? {
              animation: `${animationName} 750ms cubic-bezier(0.22, 1, 0.36, 1) both`,
              animationDelay: delay > 0 ? `${delay}s` : "0s",
            }
          : undefined
      }
      className={`${visible ? "" : hiddenClass} ${className}`}
    >
      {children}
    </div>
  );
}
