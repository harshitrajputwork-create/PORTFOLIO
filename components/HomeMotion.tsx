"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// One page-load sequence for the homepage: the headline rises in word by word,
// the rest of the hero follows, then the career timeline draws itself from
// 2019 to now, one dot at a time. The hero photos drift slower than the page
// as you scroll away. Nothing runs for reduced motion; the page is complete
// without JavaScript (the html.motion class only hides the hero briefly, and
// CSS reveals it after 3s even if this never runs).
export default function HomeMotion() {
  useGSAP(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const h1 = document.querySelector<HTMLElement>(".hero h1");
      const split = h1 ? SplitText.create(h1, { type: "words", mask: "words" }) : null;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      gsap.set([".hero h1", ".hero-id", ".hero .lead", ".hero .cta-row", ".hero-photo"], { autoAlpha: 1 });
      root.classList.remove("motion");

      if (split) tl.from(split.words, { yPercent: 105, duration: 0.8, stagger: 0.05 });
      // The two highlight boxes pop in with their own word, not before it.
      tl.from(".hero h1 .hl", { scale: 0.7, autoAlpha: 0, duration: 0.5, ease: "back.out(2.2)", stagger: 0.2 }, 0.18);
      tl.from(".hero-id", { y: 10, autoAlpha: 0, duration: 0.5 }, 0.1)
        .from(".hero .lead", { y: 14, autoAlpha: 0, duration: 0.6 }, 0.35)
        .from(".hero .cta-row > *", { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.06 }, 0.5)
        .from(".hero-photo .photo:not(.photo-back)", { y: 28, rotate: 6, autoAlpha: 0, duration: 0.9 }, 0.2)
        .from(".hero-photo .photo-back", { x: 30, rotate: 4, autoAlpha: 0, duration: 0.9 }, 0.45)
        .from(".hero-photo .photo-tag", { scale: 0.6, autoAlpha: 0, duration: 0.45, ease: "back.out(2)" }, 0.9);

      // The career timeline plays once: line draws, then each stop lights up in order.
      const journey = document.querySelector<HTMLElement>(".journey");
      if (journey) {
        const stops = journey.querySelectorAll<HTMLElement>(":scope > li");
        gsap.set(journey, { "--j-line": 0 });
        gsap.set(stops, { "--dot": 0 });
        const draw = gsap.timeline({ paused: true })
          .to(journey, { "--j-line": 1, duration: 1.2, ease: "power2.inOut" })
          .to(stops, { "--dot": 1, duration: 0.35, ease: "back.out(2.5)", stagger: 0.14 }, 0.15);
        ScrollTrigger.create({ trigger: journey, start: "top 88%", once: true, onEnter: () => draw.play() });
      }

      return () => split?.revert();
    });

    // Desktop only: the hero photos drift a little slower than the page.
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 901px)", () => {
      gsap.to(".hero-photo", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });
    });

    // Desktop with a mouse: the hero photo leans gently toward the cursor.
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 901px) and (pointer: fine)", () => {
      const hero = document.querySelector<HTMLElement>(".hero");
      const photo = document.querySelector<HTMLElement>(".hero-photo .photo:not(.photo-back)");
      if (!hero || !photo) return;
      gsap.set(photo, { transition: "none" });
      const rx = gsap.quickTo(photo, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(photo, "rotationY", { duration: 0.6, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const r = hero.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
      };
      const leave = () => { rx(0); ry(0); };
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", leave);
      return () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      root.classList.remove("motion");
    });
  });

  return null;
}
