"use client";

import { useEffect } from "react";
import { profile } from "@/data/content";
import { goToStation, type StationId } from "@/components/train/stations";
import { sound } from "./sound";

/**
 * The header, drawn as things stuck on paper: a torn name tag on the left and
 * a row of sticky notes on the right. Clicking a note sends the train to that station.
 */
const notes: { label: string; station?: StationId; href?: string; color: string; tilt: number; desktopOnly?: boolean }[] = [
  { label: "Work", station: "work-0", color: "#fff27a", tilt: -3 },
  { label: "About", station: "about", color: "#ffd1e6", tilt: 2 },
  { label: "Contact", station: "contact", color: "#cdeaf7", tilt: -1.5 },
  // on phones the cover letter link lives on the Contact card, keeping the header to one row
  { label: "Cover letter", href: profile.coverLetter, color: "#d9f2c4", tilt: 2.5, desktopOnly: true },
  { label: "Résumé", href: profile.resume, color: "#ff2d95", tilt: -2 },
];

const NOTE =
  "sticky-note cursor-pointer whitespace-nowrap px-2 py-1 text-[13px] font-bold transition-transform duration-200 hover:-translate-y-0.5 hover:rotate-0 sm:px-3.5 sm:py-2 sm:text-base";

/**
 * Background sound, always on. It tries to play as soon as the page opens; browsers
 * that block autoplay let it start on the visitor's first click, tap or key press
 * (scrolling alone doesn't count for them), and it plays continuously after that.
 */
function SoundStarter() {
  useEffect(() => {
    // Try right away: browsers that allow autoplay for this visitor play at once.
    sound.start();
    // Otherwise keep trying on every interaction until the browser lets it run.
    const events = ["pointerdown", "pointerup", "click", "keydown", "touchend", "wheel", "scroll"] as const;
    const tryStart = () => {
      sound.start();
      if (sound.running) events.forEach((e) => window.removeEventListener(e, tryStart));
    };
    events.forEach((e) => window.addEventListener(e, tryStart, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, tryStart));
  }, []);
  return null;
}

export function PaperHeader() {
  return (
    <>
    <SoundStarter />
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between gap-2 px-3 pt-3 sm:px-6 sm:pt-5">
      <button
        type="button"
        onClick={() => goToStation("start")}
        className="paper-tag pointer-events-auto shrink-0 cursor-pointer -rotate-2 whitespace-nowrap px-3 py-1.5 text-base font-bold sm:px-4 sm:py-2 text-[#1d1b19] transition-transform hover:-rotate-1 sm:text-xl"
        style={{ fontFamily: "var(--font-hand)" }}
      >
        {profile.name}
      </button>

      <nav className="pointer-events-auto flex flex-wrap justify-end gap-1 sm:gap-2.5" style={{ fontFamily: "var(--font-hand)" }}>
        {notes.map((n) => {
          const style = { background: n.color, transform: `rotate(${n.tilt}deg)`, color: n.color === "#ff2d95" ? "#ffffff" : "#1d1b19" };
          return n.href ? (
            <a key={n.label} href={n.href} target="_blank" rel="noreferrer" className={`${NOTE} ${n.desktopOnly ? "hidden sm:block" : ""}`} style={style}>
              {n.label}
            </a>
          ) : (
            <button key={n.label} type="button" onClick={() => goToStation(n.station!)} className={NOTE} style={style}>
              {n.label}
            </button>
          );
        })}
      </nav>
    </header>
    </>
  );
}
