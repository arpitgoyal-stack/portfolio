"use client";

import { ReactLenis } from "lenis/react";

/** Smooth wheel scrolling for the whole page (it drives the train). */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.09, wheelMultiplier: 1 }}>
      {children}
    </ReactLenis>
  );
}
