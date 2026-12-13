"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { INK, Ink, WOOD, toon } from "@/components/studio/ink";
import { STATIONS, STATION_U, TRACK, ride } from "./stations";
import { Ground, Mountains, heightAt } from "./terrain";

const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const GAUGE = 0.42;
const LEAVES = ["#7fb069", "#93c47d", "#6da35c", "#a7d08c"];
const TRUNK = "#8a6446";

/* ───────── sky ───────── */

/** A soft sky dome (blue overhead, warm cream at the horizon) with a gentle sun glow. */
export function SkyDome() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { sunDir: { value: new THREE.Vector3(-0.5, 0.35, -0.8).normalize() } },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec3 sunDir; varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 horizon = vec3(0.94, 0.95, 0.93);
            vec3 mid = vec3(0.74, 0.86, 0.95);
            vec3 top = vec3(0.45, 0.68, 0.9);
            vec3 c = mix(horizon, mid, smoothstep(0.0, 0.25, h));
            c = mix(c, top, smoothstep(0.25, 0.8, h));
            float s = max(dot(normalize(vDir), sunDir), 0.0);
            c += vec3(1.0, 0.86, 0.6) * (pow(s, 12.0) * 0.35 + smoothstep(0.9975, 0.999, s) * 0.6);
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={material} renderOrder={-1}>
      <sphereGeometry args={[300, 32, 16]} />
    </mesh>
  );
}

/* ───────── textures ───────── */

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}

const fieldTexture = (a: string, b: string) =>
  canvasTex(
    256,
    256,
    (g) => {
      g.fillStyle = a;
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = b;
      for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, 256, 14);
    },
    [1, 1],
  );

/* ───────── track ───────── */

export function Track() {
  const { rails, ties, bed } = useMemo(() => {
    const n = 900;
    const left: THREE.Vector3[] = [];
    const right: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = TRACK.getPointAt(u);
      const f = TRACK.getTangentAt(u).setY(0).normalize();
      const s = new THREE.Vector3(f.z, 0, -f.x);
      left.push(p.clone().addScaledVector(s, GAUGE).setY(0.18));
      right.push(p.clone().addScaledVector(s, -GAUGE).setY(0.18));
    }
    const rails = [left, right].map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.05, 6, false));
    const length = TRACK.getLength();
    const count = Math.floor(length / 0.7);
    const ties: THREE.Matrix4[] = [];
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const p = TRACK.getPointAt(u).setY(0.1);
      const f = TRACK.getTangentAt(u).setY(0).normalize();
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), f);
      ties.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
    const bed = new THREE.TubeGeometry(TRACK, 900, 1.05, 4, false);
    return { rails, ties, bed };
  }, []);

  const inst = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    ties.forEach((mat, i) => inst.current?.setMatrixAt(i, mat));
    if (inst.current) inst.current.instanceMatrix.needsUpdate = true;
  }, [ties]);

  return (
    <group>
      <mesh geometry={bed} scale={[1, 0.09, 1]} material={toon("#cbbfa8")} receiveShadow />
      <instancedMesh ref={inst} args={[undefined, undefined, ties.length]} material={toon("#7a5638")} receiveShadow>
        <boxGeometry args={[1.3, 0.1, 0.24]} />
      </instancedMesh>
      {rails.map((g, i) => (
        <mesh key={i} geometry={g} material={toon("#5b5e66")} />
      ))}
    </group>
  );
}

/* ───────── scenery pieces ───────── */

function RoundTree({ seed }: { seed: number }) {
  const c = (k: number) => LEAVES[(seed + k) % LEAVES.length];
  return (
    <group>
      <Ink color={TRUNK} position={[0, 0.95, 0]} outline={0.03}>
        <cylinderGeometry args={[0.13, 0.22, 1.9, 8]} />
      </Ink>
      <Ink color={c(0)} position={[0, 2.5, 0]}>
        <icosahedronGeometry args={[1.0, 2]} />
      </Ink>
      <Ink color={c(1)} position={[0.6, 2.15, 0.25]}>
        <icosahedronGeometry args={[0.7, 2]} />
      </Ink>
      <Ink color={c(2)} position={[-0.55, 2.25, -0.2]}>
        <icosahedronGeometry args={[0.72, 2]} />
      </Ink>
    </group>
  );
}

function PineTree({ seed }: { seed: number }) {
  return (
    <group>
      <Ink color={TRUNK} position={[0, 0.4, 0]} outline={0.03}>
        <cylinderGeometry args={[0.1, 0.15, 0.8, 7]} />
      </Ink>
      {[0, 1, 2, 3].map((k) => (
        <Ink key={k} color={k % 2 ? "#4f8a4f" : "#5e9a5a"} position={[0, 1.1 + k * 0.62, 0]} rotation={[0, seed + k, 0]}>
          <coneGeometry args={[1.05 - k * 0.22, 1.15, 8]} />
        </Ink>
      ))}
    </group>
  );
}

function Bush({ seed }: { seed: number }) {
  return (
    <group>
      {[-0.35, 0.1, 0.45].map((x, i) => (
        <Ink key={i} color={LEAVES[(seed + i) % LEAVES.length]} position={[x, 0.3, (i - 1) * 0.15]} outline={0.025}>
          <icosahedronGeometry args={[0.38 + i * 0.05, 1]} />
        </Ink>
      ))}
      {seed % 3 === 0 && (
        <Ink color="#ff8ec2" position={[0.1, 0.72, 0.1]} outline={0.01}>
          <icosahedronGeometry args={[0.08, 1]} />
        </Ink>
      )}
    </group>
  );
}

function TelegraphPole() {
  return (
    <group>
      <Ink color={TRUNK} position={[0, 2.4, 0]} outline={0.025}>
        <cylinderGeometry args={[0.07, 0.1, 4.8, 7]} />
      </Ink>
      <Ink color={TRUNK} position={[0, 4.45, 0]} outline={0.02}>
        <boxGeometry args={[0.08, 0.08, 1.1]} />
      </Ink>
    </group>
  );
}

const trackSamples = Array.from({ length: 400 }, (_, i) => TRACK.getPointAt(i / 399));
function distToTrack(x: number, z: number) {
  let best = Infinity;
  for (const p of trackSamples) best = Math.min(best, (p.x - x) ** 2 + (p.z - z) ** 2);
  return Math.sqrt(best);
}

type Thing = { kind: "round" | "pine" | "bush" | "hill" | "field"; x: number; y: number; z: number; s: number; seed: number; rot: number };

/** Scenery split into one chunk per station; only chunks near the train are drawn. */
function useChunks() {
  return useMemo(() => {
    const chunks: Thing[][] = STATIONS.map(() => []);
    const stationPts = STATION_U.map((u) => TRACK.getPointAt(u));
    const chunkOf = (z: number) => {
      let ci = 0;
      for (let k = 0; k < stationPts.length; k++) if (Math.abs(stationPts[k].z - z) < Math.abs(stationPts[ci].z - z)) ci = k;
      return ci;
    };
    const endZ = Math.abs(stationPts[stationPts.length - 1].z) + 50;
    for (let i = 0; i < 520; i++) {
      const z = 25 - rand(i) * endZ;
      const x = (rand(i + 1000) - 0.5) * 100;
      const d = distToTrack(x, z);
      if (d < 4.5) continue;
      // keep each station and the camera's view of it clear
      if (stationPts.some((p) => Math.hypot(p.x - x, p.z - z) < 16)) continue;
      const r = rand(i + 2000);
      const kind: Thing["kind"] = d > 14 && d < 22 && r > 0.62 ? "field" : r > 0.55 ? "pine" : r > 0.2 ? "round" : "bush";
      chunks[chunkOf(z)].push({ kind, x, y: heightAt(x, z, d) - 0.05, z, s: 0.8 + rand(i + 3000) * 0.6, seed: i, rot: rand(i + 4000) * 6.28 });
    }
    return chunks;
  }, []);
}

function Chunk({ index, things }: { index: number; things: Thing[] }) {
  const g = useRef<THREE.Group>(null);
  const fields = useMemo(() => [fieldTexture("#e9d27a", "#dcc063"), fieldTexture("#b5d98f", "#a2c97c"), fieldTexture("#f1b9c9", "#e9a5b8")], []);
  useFrame(({ clock }) => {
    const grp = g.current;
    if (!grp) return;
    grp.visible = ride.warm || Math.abs(ride.p - index) < 2.6;
    if (!grp.visible) return;
    // trees lean a touch in the breeze
    const t = clock.elapsedTime;
    grp.children.forEach((c, i) => {
      if (things[i].kind === "round" || things[i].kind === "pine") c.rotation.z = Math.sin(t * 0.9 + things[i].seed) * 0.025;
    });
  });
  return (
    <group ref={g}>
      {things.map((t) => (
        <group key={t.seed} position={[t.x, t.y, t.z]} rotation={[0, t.rot, 0]} scale={t.kind === "hill" || t.kind === "field" ? 1 : t.s}>
          {t.kind === "round" && <RoundTree seed={t.seed} />}
          {t.kind === "pine" && <PineTree seed={t.seed} />}
          {t.kind === "bush" && <Bush seed={t.seed} />}
          {t.kind === "hill" && (
            <Ink color={LEAVES[t.seed % LEAVES.length]} scale={[1, 0.38, 1]} outline={0.06}>
              <sphereGeometry args={[7 + t.s * 5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </Ink>
          )}
          {t.kind === "field" && (
            <group>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={toon("#ffffff", fields[t.seed % 3])} receiveShadow>
                <planeGeometry args={[7, 5]} />
              </mesh>
              {/* a little fence along one edge */}
              {Array.from({ length: 8 }, (_, k) => (
                <Ink key={k} color={WOOD} position={[-3.5 + k, 0.35, 2.6]} outline={0.015}>
                  <boxGeometry args={[0.08, 0.7, 0.08]} />
                </Ink>
              ))}
              <Ink color={WOOD} position={[0, 0.5, 2.6]} outline={0.015}>
                <boxGeometry args={[7.1, 0.07, 0.05]} />
              </Ink>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

/** Telegraph poles along the line (camera side), with sagging wires; kept clear of stations. */
function Telegraph() {
  const { poles, wire } = useMemo(() => {
    const length = TRACK.getLength();
    const stationDist = STATION_U.map((u) => u * length);
    const poles: { p: THREE.Vector3; q: THREE.Quaternion; d: number }[] = [];
    for (let d = 0; d < length; d += 11) {
      if (stationDist.some((s) => Math.abs(s - d) < 14)) continue;
      const u = d / length;
      const p = TRACK.getPointAt(u);
      const f = TRACK.getTangentAt(u).setY(0).normalize();
      const side = new THREE.Vector3(f.z, 0, -f.x);
      poles.push({ p: p.clone().addScaledVector(side, -4.2), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), side), d });
    }
    // wires between neighbouring poles, sagging in the middle
    const pts: number[] = [];
    for (let i = 0; i < poles.length - 1; i++) {
      if (poles[i + 1].d - poles[i].d > 12) continue;
      const a = poles[i].p;
      const b = poles[i + 1].p;
      for (let k = 0; k < 10; k++) {
        const t0 = k / 10;
        const t1 = (k + 1) / 10;
        const sag = (t: number) => 4.35 - Math.sin(t * Math.PI) * 0.45;
        pts.push(a.x + (b.x - a.x) * t0, sag(t0), a.z + (b.z - a.z) * t0, a.x + (b.x - a.x) * t1, sag(t1), a.z + (b.z - a.z) * t1);
      }
    }
    const wire = new THREE.BufferGeometry();
    wire.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return { poles, wire };
  }, []);
  return (
    <group>
      {poles.map((pl, i) => (
        <group key={i} position={pl.p} quaternion={pl.q}>
          <TelegraphPole />
        </group>
      ))}
      <lineSegments geometry={wire}>
        <lineBasicMaterial color={INK} />
      </lineSegments>
    </group>
  );
}

export function Scenery() {
  const chunks = useChunks();
  return (
    <group>
      <Ground />
      <Mountains />
      {chunks.map((things, i) => (
        <Chunk key={i} index={i} things={things} />
      ))}
      <Telegraph />
    </group>
  );
}

/** Cumulus clouds: a flat-bottomed base of wide puffs with taller puffs heaped on top, drifting slowly. */
const cloudMat = new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#fff6ec", emissiveIntensity: 0.25 });
export function Clouds() {
  const clouds = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const base = Array.from({ length: 5 }, (_, k) => [(k - 2) * 1.1 + (rand(i * 7 + k) - 0.5) * 0.5, 0, (rand(i * 13 + k) - 0.5) * 1.2, 1.0 + rand(i * 17 + k) * 0.4]);
        const top = Array.from({ length: 4 }, (_, k) => [(k - 1.5) * 0.9 + (rand(i * 19 + k) - 0.5) * 0.6, 0.8 + rand(i * 23 + k) * 0.7, (rand(i * 29 + k) - 0.5) * 0.8, 0.8 + rand(i * 31 + k) * 0.5]);
        const side = rand(i + 40) > 0.5 ? 1 : -1;
        return {
          x: side * (18 + rand(i + 50) * 90),
          y: 20 + rand(i + 60) * 10,
          z: 30 - rand(i + 70) * 360,
          s: 2 + rand(i + 80) * 1.8,
          puffs: [...base, ...top],
        };
      }),
    [],
  );
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    g.current?.children.forEach((c) => {
      c.position.x += dt * 0.35;
      if (c.position.x > 130) c.position.x = -130;
    });
  });
  return (
    <group ref={g}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.8, c.s]}>
          {c.puffs.map(([x, y, z, r], k) => (
            <mesh key={k} position={[x, y, z]} material={cloudMat} scale={[1, y === 0 ? 0.62 : 1, 1]}>
              <icosahedronGeometry args={[r, 3]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** A few birds flapping across the sky. */
export function Birds() {
  const g = useRef<THREE.Group>(null);
  const wings = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    if (g.current) {
      g.current.position.set(camera.position.x + Math.sin(t * 0.05) * 20, 10, camera.position.z - 25 + Math.cos(t * 0.07) * 6);
      g.current.rotation.y = t * 0.05;
    }
    wings.current.forEach((w, i) => (w.rotation.x = Math.sin(t * 8 + i) * 0.6 * (i % 2 ? 1 : -1)));
  });
  return (
    <group ref={g}>
      {[0, 1, 2, 3].map((b) => (
        <group key={b} position={[b * 1.6, (b % 2) * 0.6, b * 0.8]}>
          {[1, -1].map((s, k) => (
            <mesh
              key={s}
              ref={(m) => {
                if (m && !wings.current.includes(m)) wings.current[b * 2 + k] = m;
              }}
              position={[0, 0, s * 0.25]}
            >
              <planeGeometry args={[0.2, 0.5]} />
              <meshBasicMaterial color={INK} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
