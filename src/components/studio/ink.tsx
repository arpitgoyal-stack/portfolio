"use client";

import { Outlines, Text } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";

/*
 * The studio's art style: an ink-and-paper storybook.
 * Every object is flat paper-toned toon shading with a black ink outline.
 * Pink and blue appear only as accents (stickers, flags, a few details).
 */

export const INK = "#1d1b19";
const PAPER = "#f4efe5";
export const WOOD = "#e8d6b8";
export const PINK = "#ff2d95";
export const BLUE = "#1f8fc4";

const HAND_FONT = "/fonts/Kalam-Bold.ttf";

/** Four flat tones of light, like a printed illustration. */
const gradient = (() => {
  const data = new Uint8Array([118, 176, 222, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
})();

const toonCache = new Map<string, THREE.MeshToonMaterial>();
/** A shared toon material per colour (and optional texture). */
export function toon(color: string, map?: THREE.Texture | null) {
  const key = color + (map ? map.uuid : "");
  let m = toonCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: gradient, map: map ?? null });
    toonCache.set(key, m);
  }
  return m;
}

/**
 * A mesh drawn in the house style: toon-shaded with a black ink outline.
 * Put the geometry inside, e.g. <Ink color={PAPER}><boxGeometry args={[1,1,1]} /></Ink>
 */
export function Ink({
  color = PAPER,
  map,
  outline = 0.045,
  shadows = true,
  children,
  ...props
}: { color?: string; map?: THREE.Texture | null; outline?: number | false; shadows?: boolean; children: React.ReactNode } & Omit<ThreeElements["mesh"], "children">) {
  return (
    <mesh material={toon(color, map)} castShadow={shadows} receiveShadow={shadows} {...props}>
      {children}
      {outline !== false && <Outlines thickness={outline} color={INK} angle={Math.PI} />}
    </mesh>
  );
}

/** Handwritten text in ink. */
export function Hand({
  children,
  size = 0.3,
  color = INK,
  width,
  anchorX = "center",
  anchorY = "middle",
  align = "center",
  lineHeight = 1.15,
  ...props
}: {
  children: string;
  size?: number;
  color?: string;
  width?: number;
  anchorX?: "left" | "center" | "right";
  anchorY?: "top" | "middle" | "bottom";
  align?: "left" | "center" | "right";
  lineHeight?: number;
} & Omit<ThreeElements["group"], "children">) {
  return (
    <group {...props}>
      <Text font={HAND_FONT} fontSize={size} color={color} maxWidth={width} anchorX={anchorX} anchorY={anchorY} textAlign={align} lineHeight={lineHeight}>
        {children}
        <meshBasicMaterial color={color} toneMapped={false} />
      </Text>
    </group>
  );
}

/* ───────────── hand-drawn canvas textures ───────────── */

const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(...repeat);
  }
  return tex;
}

/** Wood planks with grain lines. */
export function woodTexture(seed = 1, repeat: [number, number] = [1, 1]) {
  return canvasTexture(
    512,
    256,
    (g) => {
      g.fillStyle = WOOD;
      g.fillRect(0, 0, 512, 256);
      g.strokeStyle = "rgba(29,27,25,0.45)";
      g.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        g.lineWidth = 1 + rand(seed + i) * 1.2;
        const y = 18 + i * 27 + (rand(seed + i * 3) - 0.5) * 8;
        g.beginPath();
        g.moveTo(10, y);
        for (let x = 10; x <= 500; x += 40) g.lineTo(x, y + Math.sin(x * 0.02 + seed + i) * 3);
        g.stroke();
      }
      // a knot
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(120 + rand(seed) * 260, 128, 18, 9, 0, 0, Math.PI * 2);
      g.stroke();
    },
    repeat,
  );
}
