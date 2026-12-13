"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { STATIONS, ride } from "./stations";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// slow out of the station, cruise, slow into the next one
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * The scroll track: one screen of scrolling per station. The train waits at a
 * station for the first part of the screen, then travels to the next.
 */
export function TrainScroll() {
  const lenis = useLenis();
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // One station = one screen of the scroll track. Measured from the track itself (sized in
    // vh = the large viewport), not window.innerHeight, which changes on phones as the
    // address bar hides and would shift every station.
    const screen = () => (track.current ? track.current.offsetHeight / STATIONS.length : window.innerHeight);

    // While a jump (sticky note / key press) is animating the scroll, the train already
    // knows where it's going, so the scroll position must not steer it meanwhile.
    let heading: number | null = null;
    let jump = 0;

    const update = () => {
      if (heading !== null) return;
      const raw = window.scrollY / screen();
      const i = Math.floor(raw);
      const local = raw - i;
      // scroll only sets where the train should go; it drives there smoothly by itself
      ride.target = Math.min(STATIONS.length - 1, i + ease(clamp01((local - 0.35) / 0.65)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    const scrollToStation = (i: number) => {
      const n = Math.max(0, Math.min(STATIONS.length - 1, i));
      // the train gets its destination straight away and drives there in one smooth trip
      // (quick key presses keep counting from `heading`)
      heading = n;
      ride.target = n;
      const id = ++jump;
      const done = () => {
        if (id !== jump) return;
        heading = null;
        update();
      };
      const y = n * screen();
      if (lenis) lenis.scrollTo(y, { duration: 1.2, force: true, onComplete: done });
      else window.scrollTo({ top: y, behavior: "smooth" });
      // fallback in case the scroll animation is interrupted and never reports back
      window.setTimeout(done, 1500);
    };
    const goto = (e: Event) => scrollToStation((e as CustomEvent<number>).detail);

    // Keyboard drives the train too: → / ↓ / Space / PageDown = next station,
    // ← / ↑ / PageUp = previous, Home / End = first / last.
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      // Space on a focused button/link should press it, not move the train
      if (e.key === " " && el && /^(BUTTON|A)$/.test(el.tagName)) return;
      const here = heading ?? Math.round(window.scrollY / screen());
      let next: number | null = null;
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) next = here + 1;
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) next = here - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = STATIONS.length - 1;
      if (next === null) return;
      e.preventDefault();
      scrollToStation(next);
    };

    window.addEventListener("train:goto", goto);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("train:goto", goto);
      window.removeEventListener("keydown", onKey);
    };
  }, [lenis]);

  return <div ref={track} aria-hidden style={{ height: `${STATIONS.length * 100}vh` }} />;
}
