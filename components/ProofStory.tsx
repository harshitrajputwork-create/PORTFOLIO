"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Proof = { value: string; label: string; context: string; link: string; color: string };

// The page's one special moment. Each result is told as before → after: the
// old number is struck through, then the new one rises in. A plain number
// counts up instead. It plays once, tile by tile, when the row scrolls into
// view. Without JavaScript or with reduced motion you see the final state.
export default function ProofStory({ items }: { items: Proof[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tiles = gsap.utils.toArray<HTMLElement>(".proof-tile", root.current);
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

      tiles.forEach((tile, i) => {
        const at = i * 0.45;
        const before = tile.querySelector(".pv-before");
        const after = tile.querySelectorAll(".pv-arrow, .pv-after");
        const count = tile.querySelector<HTMLElement>("[data-count]");
        tl.from(tile, { y: 18, autoAlpha: 0, duration: 0.5 }, at);
        if (before) {
          tl.fromTo(before, { "--strike": 0 }, { "--strike": 1, duration: 0.35, ease: "power2.inOut" }, at + 0.45)
            .from(after, { yPercent: 60, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, at + 0.7);
        }
        if (count) {
          const target = Number(count.dataset.count);
          const prefix = count.dataset.prefix ?? "";
          const suffix = count.dataset.suffix ?? "";
          const n = { v: 0 };
          tl.to(n, {
            v: target,
            duration: 1,
            ease: "power2.out",
            onUpdate: () => { count.textContent = `${prefix}${Math.round(n.v)}${suffix}`; },
          }, at + 0.3);
        }
      });

      ScrollTrigger.create({ trigger: root.current, start: "top 78%", once: true, onEnter: () => tl.play() });
    });
  }, { scope: root });

  return (
    <section ref={root} className="wrap proof" aria-label="Results, before and after">
      {items.map((p) => {
        const [before, after] = p.value.split("→").map((s) => s.trim());
        const plain = !after ? p.value.match(/^(\D*)(\d+)(\D*)$/) : null;
        return (
          <a key={p.label} href={p.link} className={`proof-tile bg-${p.color}`}>
            <span className="proof-val mono">
              {after ? (
                <>
                  <span className="pv-before">{before}</span>
                  <span className="pv-arrow" aria-label="to">→</span>
                  <span className="pv-after">{after}</span>
                </>
              ) : plain ? (
                <span className="pv-after" data-count={plain[2]} data-prefix={plain[1]} data-suffix={plain[3]}>{p.value}</span>
              ) : (
                <span className="pv-after">{p.value}</span>
              )}
            </span>
            <b>{p.label}</b>
            <span className="proof-ctx">{p.context}</span>
            <span className="proof-more">How →</span>
          </a>
        );
      })}
    </section>
  );
}
