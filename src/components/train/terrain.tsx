"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { TRACK } from "./stations";

/* ───────── noise (deterministic, no libraries) ───────── */

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Smooth value noise in 0…1. */
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

/** Fractal noise: several octaves of detail. */
function fbm(x: number, y: number, octaves = 5) {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    v += amp * noise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return v;
}

/** Ridged noise for sharp mountain crests. */
function ridged(x: number, y: number, octaves = 5) {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise(x * f, y * f) * 2 - 1);
    v += amp * n * n;
    f *= 2.1;
    amp *= 0.5;
  }
  return v;
}

/* ───────── rolling ground ───────── */

const samples = Array.from({ length: 500 }, (_, i) => TRACK.getPointAt(i / 499));
export function distToTrack(x: number, z: number) {
  let best = Infinity;
  for (const p of samples) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/** Ground height: flat along the railway (and its stations), rolling hills further out. */
export function heightAt(x: number, z: number, d = distToTrack(x, z)) {
  const flat = THREE.MathUtils.smoothstep(d, 14, 40);
  const hills = fbm(x * 0.018, z * 0.018) * 9 - 2.5;
  return Math.max(0, hills) * flat;
}

const GRASS_LIGHT = new THREE.Color("#a9d384");
const GRASS_DARK = new THREE.Color("#6fa556");
const GRASS_DRY = new THREE.Color("#c9cf86");

export function Ground() {
  const geometry = useMemo(() => {
    const endZ = TRACK.getPointAt(1).z;
    const width = 260;
    const depth = Math.abs(endZ) + 180;
    const g = new THREE.PlaneGeometry(width, depth, 130, 220);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, endZ / 2);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = heightAt(x, z);
      pos.setY(i, h);
      // greener in the valleys, paler and drier up the slopes, with soft patches
      const patch = fbm(x * 0.06 + 40, z * 0.06);
      c.copy(GRASS_DARK).lerp(GRASS_LIGHT, 0.35 + patch * 0.6).lerp(GRASS_DRY, THREE.MathUtils.clamp(h / 9, 0, 0.6));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshLambertMaterial vertexColors />
    </mesh>
  );
}

/* ───────── mountain ranges ───────── */

const ROCK = new THREE.Color("#8d97a6");
const ROCK_DARK = new THREE.Color("#6c7686");
const FOOT = new THREE.Color("#7ea374");
const SNOW = new THREE.Color("#fbfcff");

/**
 * A long range of mountains: a strip of ground pushed up by ridged noise,
 * tallest along its middle, coloured from green foothills through rock to snow.
 */
function useRange(length: number, width: number, height: number, seed: number) {
  return useMemo(() => {
    const g = new THREE.PlaneGeometry(width, length, 60, 140);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // tallest along the spine of the strip, falling to zero at its edges
      const across = 1 - Math.pow(Math.abs(x) / (width / 2), 1.6);
      const r = ridged((x + seed * 37) * 0.012, (z + seed * 91) * 0.012);
      const h = Math.max(0, across) * (0.25 + r * 1.05) * height;
      pos.setY(i, h);
      const t = h / height;
      const snowLine = 0.62 + (noise(x * 0.05, z * 0.05) - 0.5) * 0.12;
      if (t > snowLine) c.copy(SNOW);
      else if (t > 0.18) c.copy(ROCK_DARK).lerp(ROCK, noise(x * 0.08 + 5, z * 0.08));
      else c.copy(FOOT).lerp(ROCK, t / 0.18);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [length, width, height, seed]);
}

function Range({ position, length, width, height, seed, rotation = 0 }: { position: [number, number, number]; length: number; width: number; height: number; seed: number; rotation?: number }) {
  const geometry = useRange(length, width, height, seed);
  return (
    <mesh geometry={geometry} position={position} rotation={[0, rotation, 0]}>
      <meshLambertMaterial vertexColors flatShading />
    </mesh>
  );
}

export function Mountains() {
  const endZ = TRACK.getPointAt(1).z;
  const mid = endZ / 2;
  const len = Math.abs(endZ) + 220;
  return (
    <group>
      {/* nearer ranges either side */}
      <Range position={[-95, -2, mid]} length={len} width={70} height={30} seed={1} />
      <Range position={[95, -2, mid]} length={len} width={70} height={30} seed={2} />
      {/* taller, further ranges, fading into the haze */}
      <Range position={[-150, -4, mid]} length={len} width={90} height={55} seed={3} />
      <Range position={[150, -4, mid]} length={len} width={90} height={55} seed={4} />
      {/* across the end of the line */}
      <Range position={[0, -4, endZ - 110]} length={260} width={80} height={50} seed={5} rotation={Math.PI / 2} />
    </group>
  );
}
