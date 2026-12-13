"use client";

import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Scroll motion shared by every page (the homepage hero has its own load
// sequence in HomeMotion). Each effect is tied to what the content is:
//  - section headings fill in word by word as you scroll to them
//  - case pages open with their title rising in, then the key facts
//  - steps in a flow appear in order; chosen/ruled-out verdicts stamp in
//  - result numbers count up; images settle into place
//  - on desktop, the selected-work cards hold still and stack as you scroll
// Everything is skipped for reduced motion, and re-run on each navigation.
export default function SiteMotion() {
  const path = usePathname();

  useGSAP(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();
    const splits: SplitText[] = [];

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ease = "power3.out";

      // Case page opening: title words rise, then summary, facts and TL;DR.
      const caseTitle = document.querySelector<HTMLElement>(".cs-hero-band h1");
      if (caseTitle) {
        gsap.set([".cs-hero-band h1", ".cs-hero-band .kicker", ".cs-summary", ".facts", ".tldr"], { autoAlpha: 1 });
        root.classList.remove("motion");
        const s = SplitText.create(caseTitle, { type: "words", mask: "words" });
        splits.push(s);
        gsap.timeline({ defaults: { ease } })
          .from(".cs-hero-band .kicker", { y: 10, autoAlpha: 0, duration: 0.45 })
          .from(s.words, { yPercent: 105, duration: 0.75, stagger: 0.04 }, 0.05)
          .from(".cs-summary", { y: 12, autoAlpha: 0, duration: 0.55 }, 0.35)
          .from(".facts", { y: 16, autoAlpha: 0, duration: 0.55 }, 0.5)
          .from(".tldr > div", { y: 18, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, 0.6);
      }

      // Section headings fill in word by word, tied to the scroll.
      gsap.utils.toArray<HTMLElement>(".section-title, .cs-block > h2").forEach((h) => {
        const s = SplitText.create(h, { type: "words" });
        splits.push(s);
        gsap.fromTo(s.words, { opacity: 0.12 }, {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: h, start: "top 88%", end: "top 62%", scrub: true },
        });
      });

      // Steps in a flow appear in order; the order is the point.
      gsap.utils.toArray<HTMLElement>(".flow").forEach((flow) => {
        gsap.from(flow.children, {
          y: 20, autoAlpha: 0, duration: 0.5, ease, stagger: 0.12,
          scrollTrigger: { trigger: flow, start: "top 82%", once: true },
        });
      });

      // Options: rows come in, then each verdict stamps on.
      gsap.utils.toArray<HTMLElement>(".options").forEach((list) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: "top 80%", once: true } });
        tl.from(list.children, { y: 16, autoAlpha: 0, duration: 0.45, ease, stagger: 0.1 })
          .from(list.querySelectorAll(".verdict"), { scale: 1.6, rotate: -8, autoAlpha: 0, duration: 0.35, ease: "back.out(2.4)", stagger: 0.1 }, 0.25);
      });

      // Result numbers count up when they arrive (plain numbers only).
      gsap.utils.toArray<HTMLElement>(".cs-stat-val").forEach((el) => {
        const m = el.textContent?.trim().match(/^(\D*?)(\d+(?:\.\d+)?)(\D*)$/);
        if (!m) return;
        const [, pre, num, post] = m;
        const n = { v: 0 };
        gsap.to(n, {
          v: Number(num), duration: 1.1, ease: "power2.out",
          onUpdate: () => { el.textContent = `${pre}${Math.round(n.v)}${post}`; },
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // Cards that belong together come in as a group, once.
      ScrollTrigger.batch(".more, .stat-card, .cs-stat, .persona, .quest, .list-link", {
        start: "top 88%", once: true,
        onEnter: (els) => gsap.from(els, { y: 22, autoAlpha: 0, duration: 0.55, ease, stagger: 0.08, overwrite: true }),
      });

      // Images settle in as they arrive.
      gsap.utils.toArray<HTMLElement>(".cs-img, .feature-img").forEach((img) => {
        gsap.from(img, { scale: 0.96, autoAlpha: 0, duration: 0.7, ease, scrollTrigger: { trigger: img, start: "top 88%", once: true } });
      });
    });

    // Desktop: selected-work cards hold still and stack; the one underneath
    // shrinks back a little as the next slides over it.
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 901px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".featured > .feat");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card, {
          scale: 0.95, ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top 96px", scrub: true },
        });
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => root.classList.remove("motion"));

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      splits.forEach((s) => s.revert());
    };
  }, { dependencies: [path], revertOnUpdate: true });

  return null;
}
