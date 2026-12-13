"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Smooth scrolling on desktop (mouse or trackpad), wired into GSAP's ticker so
// ScrollTrigger stays in sync. Off on touch screens and for reduced motion.
// Scrollable boxes inside the page opt out with data-lenis-prevent.
export default function SmoothScroll() {
  useEffect(() => {
    const ok = window.matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)").matches;
    if (!ok) return;
    const lenis = new Lenis({ duration: 1.05, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
