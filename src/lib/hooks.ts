"use client";

import { useEffect, useState, type RefObject } from "react";

export function useInView<T extends Element>(ref: RefObject<T | null>, options: IntersectionObserverInit & { once?: boolean } = {}): boolean {
  const { root = null, rootMargin = "0px", threshold = 0.05, once = false } = options;
  const [inView, setInView] = useState<boolean>(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { root, rootMargin, threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, root, rootMargin, threshold, once]);

  return inView;
}
