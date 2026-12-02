"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Set<Animation>();
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter(entry => entry.isIntersecting);
      visible.forEach(({ target }, index) => {
        observer.unobserve(target);
        if (preference.matches || target.matches(":focus-within")) return;
        const animation = target.animate(
          [{ opacity: 0.15, transform: "translateY(32px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 720, delay: Math.min(index, 3) * 85, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
        );
        active.add(animation);
        animation.onfinish = () => active.delete(animation);
      });
    }, { threshold: 0.06 });
    const targets = page.querySelectorAll(".landing-reveal, .landing-sequence > *");
    targets.forEach(target => observer.observe(target));
    document.querySelectorAll("#kontak > .container-page > *").forEach(target => observer.observe(target));
    const cancel = () => {
      active.forEach(animation => animation.cancel());
      active.clear();
    };
    preference.addEventListener("change", cancel);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", cancel);
      cancel();
    };
  }, []);

  return <div ref={root} className="landing-page">{children}</div>;
}
