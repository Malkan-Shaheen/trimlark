"use client";

import { useEffect, useRef } from "react";

/** Reveal once; run floating animations only while their scene is visible. */
export function useSectionMotion(contentKey = 0) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-sq-reveal], [data-sq-scene]"),
    ) as HTMLElement[];

    const prepare = () => {
      for (const element of elements) {
        const rect = element.getBoundingClientRect();
        // Content above the fold remains visible, including before hydration.
        if (element.hasAttribute("data-sq-reveal")) {
          element.dataset.sqRevealed = String(
            preference.matches || rect.top < window.innerHeight - 24,
          );
        }
        element.dataset.sqInView = String(
          rect.bottom > 0 && rect.top < window.innerHeight,
        );
      }
    };

    prepare();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          element.dataset.sqInView = String(entry.isIntersecting);
          if (entry.isIntersecting) element.dataset.sqRevealed = "true";
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    elements.forEach((element) => observer.observe(element));

    // Changing the OS setting must never leave content hidden.
    const onPreferenceChange = () => {
      if (preference.matches) {
        elements.forEach((element) => { element.dataset.sqRevealed = "true"; });
      }
    };
    preference.addEventListener("change", onPreferenceChange);

    return () => {
      observer.disconnect();
      preference.removeEventListener("change", onPreferenceChange);
      elements.forEach((element) => {
        delete element.dataset.sqRevealed;
        delete element.dataset.sqInView;
      });
    };
  }, [contentKey]);

  return ref;
}
