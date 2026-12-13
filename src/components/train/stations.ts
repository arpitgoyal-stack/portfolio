import * as THREE from "three";
import { projects } from "@/data/content";

/**
 * The railway: one station per section, in the order the train visits them.
 */
export type StationId = "start" | "about" | "numbers" | `work-${number}` | "side" | "skills" | "contact";

export const STATIONS: { id: StationId; name: string }[] = [
  { id: "start", name: "Arpit Central" },
  { id: "about", name: "About" },
  { id: "numbers", name: "Numbers" },
  ...projects.map((p, k) => ({ id: `work-${k}` as const, name: p.name })),
  { id: "side", name: "Side Projects" },
  { id: "skills", name: "Toolbox" },
  { id: "contact", name: "Contact" },
];

export const stationIndex = (id: StationId) => STATIONS.findIndex((s) => s.id === id);

/* ───────── the track ───────── */

const SPACING = 26; // distance between stations along the line

/**
 * A gently winding line heading into the distance (−z), with a lead-in before
 * the first station and a run-out after the last.
 */
export const TRACK = (() => {
  const pts: THREE.Vector3[] = [];
  const n = STATIONS.length;
  for (let i = -1; i <= n; i++) {
    pts.push(new THREE.Vector3(Math.sin(i * 0.85) * 9, 0, -i * SPACING));
  }
  return new THREE.CatmullRomCurve3(pts, false, "centripetal");
})();

/** Curve parameter (0…1, by distance) where each station sits. */
export const STATION_U = (() => {
  // the control points are evenly spaced in index; find each station point's distance-parameter
  const n = STATIONS.length;
  const samples = 2000;
  const lengths = TRACK.getLengths(samples);
  const total = lengths[samples];
  return STATIONS.map((_, i) => {
    const t = (i + 1) / (n + 1); // control-point parameter of station i
    const idx = Math.round(t * samples);
    return lengths[idx] / total;
  });
})();

/** Position, forward and sideways (towards the platform) at curve parameter u. */
export function frameAt(u: number) {
  const pos = TRACK.getPointAt(THREE.MathUtils.clamp(u, 0, 1));
  const fwd = TRACK.getTangentAt(THREE.MathUtils.clamp(u, 0, 1)).setY(0).normalize();
  // the platform side is to the train's left
  const side = new THREE.Vector3(fwd.z, 0, -fwd.x);
  return { pos, fwd, side };
}

/** Curve parameter for a fractional station index (2.5 = halfway between stations 2 and 3). */
export function uAt(p: number) {
  const n = STATION_U.length;
  const i = Math.max(0, Math.min(n - 2, Math.floor(p)));
  const t = THREE.MathUtils.clamp(p - i, 0, 1);
  return THREE.MathUtils.lerp(STATION_U[i], STATION_U[i + 1], t);
}

/**
 * Below this width (phones in portrait) the 3D noticeboard text would be too small to read,
 * so the scene frames the train instead and the board content shows as a paper card on top.
 */
export const COMPACT_W = 768;

/** Shared state the 3D scene reads every frame (no React re-renders). */
export const ride = {
  /** Fractional station: where the train actually is (driven smoothly towards target). */
  p: 0,
  /** Where the scroll position says the train should be. */
  target: 0,
  /** Current speed, in stations per second. */
  v: 0,
  /** True for the first frames: everything is drawn once so the GPU prepares it before the ride. */
  warm: true,
};

/**
 * Drive the train towards its target like a real one: it pulls away with a steady
 * acceleration, holds a cruising speed, then brakes on a smooth curve that stops it
 * exactly at the station. Speed only ever changes gradually, so the ride never jerks,
 * even when the target moves (scrolling) or reverses.
 */
export function driveTrain(dt: number) {
  const d = ride.target - ride.p;
  const dist = Math.abs(d);
  if (dist < 1e-4 && Math.abs(ride.v) < 0.03) {
    ride.p = ride.target;
    ride.v = 0;
    return;
  }
  const dir = Math.sign(d);
  // stations/s and stations/s²: gentle between neighbours, quicker on long jumps
  // (one station takes ~2s; Start → Contact ~5-6s)
  const accel = Math.min(1.5, 0.7 + 0.08 * dist);
  const brake = 1.0;
  const cruise = Math.min(3.0, 0.45 + 0.28 * dist);
  // once up to speed, hold it until the braking curve takes over
  const cap = Math.max(cruise, ride.v * dir);
  const wanted = dir * Math.min(cap, Math.sqrt(2 * brake * dist));
  const speedingUp = Math.abs(wanted) > Math.abs(ride.v) && wanted * ride.v >= 0;
  const step = (speedingUp ? accel : brake * 1.8) * dt;
  ride.v += Math.max(-step, Math.min(step, wanted - ride.v));
  const next = ride.p + ride.v * dt;
  // arriving: stop exactly at the target, never overshoot it
  if ((ride.target - next) * d < 0) {
    ride.p = ride.target;
    ride.v = 0;
    return;
  }
  ride.p = next;
}

/** Ask the page to scroll so the train pulls into a station. */
export function goToStation(id: StationId) {
  window.dispatchEvent(new CustomEvent("train:goto", { detail: stationIndex(id) }));
}
