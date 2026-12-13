"use client";

import dynamic from "next/dynamic";

// Three.js runs only in the browser; load it once the page is interactive.
const TrainScene = dynamic(() => import("./train-scene"), { ssr: false, loading: () => null });

/** The railway world, fixed full-screen behind the scroll track, with paper grain on top. */
export function TrainMount() {
  return (
    <div className="fixed inset-0 z-0 bg-[#f3ecdf]" aria-hidden>
      <TrainScene />
      <div className="paper-grain pointer-events-none absolute inset-0" />
    </div>
  );
}
