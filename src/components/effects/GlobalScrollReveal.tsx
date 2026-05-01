import { useEffect } from "react";

/**
 * Mounts once at the layout root. Observes every element on the page
 * with `.reveal-up`, `.reveal-left`, or `.reveal-scale` and adds
 * `.visible` when it scrolls into view. Re-scans on DOM mutations so
 * client-routed pages keep working without per-page wiring.
 */
export default function GlobalScrollReveal() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document
        .querySelectorAll(".reveal-up, .reveal-left, .reveal-scale")
        .forEach((el) => el.classList.add("visible"));
      return;
    }

    const observed = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    const scan = () => {
      document
        .querySelectorAll(".reveal-up, .reveal-left, .reveal-scale")
        .forEach((el) => {
          if (observed.has(el) || el.classList.contains("visible")) return;
          // Reveal immediately if already in viewport (above-the-fold safety net)
          const rect = (el as HTMLElement).getBoundingClientRect();
          const vh = window.innerHeight || document.documentElement.clientHeight;
          if (rect.top < vh && rect.bottom > 0) {
            el.classList.add("visible");
            return;
          }
          observed.add(el);
          io.observe(el);
        });
    };

    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
