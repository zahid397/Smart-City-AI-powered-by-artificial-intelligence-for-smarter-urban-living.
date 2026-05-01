import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Mounts once at the layout root. Handles:
 *  - `.reveal-up` / `.reveal-left` / `.reveal-scale` → add `.visible` when in view
 *  - `[data-parallax]` → translateY based on scroll (speed via data-parallax="0.2")
 *  - `[data-scroll-progress]` → sets --progress (0..1) css var as element scrolls through viewport
 *
 * Recovers reliably across:
 *  - First paint (multiple deferred scans)
 *  - Route changes (re-scan on location change)
 *  - Lazy DOM updates (MutationObserver)
 *  - Resize / orientation change
 */
export default function GlobalScrollReveal() {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const REVEAL_SELECTOR = ".reveal-up, .reveal-left, .reveal-scale";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => el.classList.add("visible"));
      return;
    }

    const observed = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting || e.intersectionRatio > 0) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      {
        // Trigger a touch BEFORE the element enters the viewport so above-the-fold
        // and just-below-the-fold content reveals immediately on first paint.
        threshold: [0, 0.01, 0.1],
        rootMargin: "120px 0px 120px 0px",
      },
    );

    const scanReveals = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (el.classList.contains("visible")) return;
        const rect = (el as HTMLElement).getBoundingClientRect();
        // Above-the-fold safety net + small below-fold buffer
        if (rect.top < vh + 120 && rect.bottom > -120) {
          el.classList.add("visible");
          if (observed.has(el)) io.unobserve(el);
          return;
        }
        if (observed.has(el)) return;
        observed.add(el);
        io.observe(el);
      });
    };

    // ---- Scroll motion: parallax + per-element progress var ----
    let ticking = false;
    const applyScrollMotion = () => {
      ticking = false;
      const vh = window.innerHeight || document.documentElement.clientHeight;

      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0.15");
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - vh / 2;
        const y = -center * speed;
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });

      document.querySelectorAll<HTMLElement>("[data-scroll-progress]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const total = vh + rect.height;
        const progressed = vh - rect.top;
        const p = Math.max(0, Math.min(1, progressed / total));
        el.style.setProperty("--progress", p.toFixed(4));
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(applyScrollMotion);
    };

    // Initial + multi-stage scans (first paint can be racy with fonts/images/lazy components)
    const runAll = () => {
      scanReveals();
      applyScrollMotion();
    };
    runAll();
    const t1 = window.setTimeout(runAll, 50);
    const t2 = window.setTimeout(runAll, 200);
    const t3 = window.setTimeout(runAll, 600);
    const raf = requestAnimationFrame(runAll);

    const mo = new MutationObserver(() => scanReveals());
    mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("orientationchange", onScroll);
    window.addEventListener("load", runAll);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("orientationchange", onScroll);
      window.removeEventListener("load", runAll);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Re-scan whenever the route changes so newly mounted page content reveals reliably.
  useEffect(() => {
    if (typeof window === "undefined") return;
    // Reset scroll position-dependent state and rescan after the new page mounts
    const rescan = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      document.querySelectorAll<HTMLElement>(".reveal-up, .reveal-left, .reveal-scale").forEach((el) => {
        if (el.classList.contains("visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 120 && rect.bottom > -120) {
          el.classList.add("visible");
        }
      });
    };
    const r1 = requestAnimationFrame(rescan);
    const t1 = window.setTimeout(rescan, 80);
    const t2 = window.setTimeout(rescan, 250);
    const t3 = window.setTimeout(rescan, 700);
    return () => {
      cancelAnimationFrame(r1);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [location.pathname]);

  return null;
}
