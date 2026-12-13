"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { sound } from "./sound";

/**
 * Loading screen: a hand-drawn ink circle drawing itself on paper while the
 * train scene loads, then the paper lifts away. Holds the page still until it's done.
 *
 * Browsers only allow sound after a click, tap or key press, so when loading is done
 * the visitor boards with one click, which starts the music with the ride. If the
 * browser already allows sound, that step is skipped and the paper lifts by itself.
 */
export function PaperLoader() {
  const [progress, setProgress] = useState(0);
  const [gone, setGone] = useState(false);
  const [entered, setEntered] = useState(false);
  // true while the paper still covers the page (input belongs to the loader then)
  const covering = useRef(true);
  const lenis = useLenis();
  const start = useRef(0);

  useEffect(() => {
    if (!lenis) return;
    if (gone) lenis.start();
    else lenis.stop();
  }, [lenis, gone]);

  useEffect(() => {
    window.scrollTo(0, 0);
    start.current = performance.now();
    let ready = false;
    const markReady = () => (ready = true);
    Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === "complete" ? r(null) : window.addEventListener("load", () => r(null), { once: true })))]).then(markReady);

    let raf = 0;
    const tick = () => {
      const t = (performance.now() - start.current) / 1000;
      // ease towards 90% on time alone; the last 10% waits for fonts + page load
      const target = ready && t > 1.2 ? 100 : Math.min(90, 100 * (1 - Math.exp(-t * 1.6)));
      setProgress((p) => {
        const next = p + (target - p) * 0.12;
        return next > 99.5 ? 100 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    // The first click / tap / key press boards the train and starts the sound.
    // Captured here so it doesn't also press things in the scene behind the paper.
    const board = (e: Event) => {
      if (!covering.current) return;
      e.stopPropagation();
      if (e.type === "keydown") e.preventDefault();
      sound.start();
      setEntered(true);
    };
    const events = ["pointerdown", "keydown", "touchend"];
    events.forEach((ev) => window.addEventListener(ev, board, { capture: true }));
    // browsers that allow autoplay: sound is already running, no click needed
    const check = window.setInterval(() => {
      if (sound.running) setEntered(true);
    }, 250);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, board, { capture: true }));
      window.clearInterval(check);
    };
  }, []);

  // Once loading reaches 100% and the visitor has boarded, the paper lifts away.
  const loaded = progress >= 100;
  const lifting = loaded && entered;
  useEffect(() => {
    if (!lifting) return;
    covering.current = false;
    const t = setTimeout(() => setGone(true), 950);
    return () => clearTimeout(t);
  }, [lifting]);

  if (gone) return null;

  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#efe6d6] transition-transform ${loaded && !entered ? "cursor-pointer" : ""} duration-700 ease-in ${lifting ? "-translate-y-full" : ""}`}
      style={{ fontFamily: "var(--font-hand)" }}
      role="status"
      aria-label="Loading"
    >
      <div className="paper-grain pointer-events-none absolute inset-0" />
      {/* circle and number share one box, so the number sits dead centre in the ring */}
      <div className="relative grid h-[140px] w-[140px] place-items-center">
      <svg width="140" height="140" className="absolute inset-0 -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#1d1b19" strokeOpacity="0.12" strokeWidth="3" strokeDasharray="4 6" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#1d1b19"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress / 100)}
          style={{ filter: "url(#wobble)" }}
        />
        <defs>
          <filter id="wobble">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="3" />
          </filter>
        </defs>
      </svg>
        <p className="relative text-3xl font-bold leading-none text-[#1d1b19] tabular-nums">{Math.round(progress)}%</p>
      </div>
      {loaded && !entered ? (
        <p className="mt-6 animate-pulse text-xl font-bold text-[#1d1b19]">
          <span className="pointer-coarse:hidden">click</span>
          <span className="hidden pointer-coarse:inline">tap</span> anywhere to board the train
        </p>
      ) : (
        <p className="mt-6 text-lg text-[#6b6259]">warming up the engine…</p>
      )}
    </div>
  );
}
