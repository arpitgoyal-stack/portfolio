"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stats } from "@react-three/drei";
import * as THREE from "three";
import { Birds, Clouds, Scenery, SkyDome, Track } from "./railway";
import { Station } from "./station";
import { Train } from "./train";
import { COMPACT_W, STATIONS, driveTrain, frameAt, ride, uAt } from "./stations";

const goalPos = new THREE.Vector3();
const goalLook = new THREE.Vector3();
/** Where the camera is looking; the sun follows it so shadows stay crisp. */
const focus = new THREE.Vector3();

/**
 * The camera rides beside the train on the side away from the platforms, so
 * each stop frames the train in front of that station's noticeboard.
 */
function Rig() {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const pointer = useRef(new THREE.Vector2());
  const first = useRef(true);

  useEffect(() => {
    const move = (e: PointerEvent) => pointer.current.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, dt) => {
    const { pos, fwd, side } = frameAt(uAt(ride.p));
    const aspect = size.width / size.height;
    if (size.width < COMPACT_W) {
      // Phone: the board content is a paper card at the top of the screen, so frame the
      // engine and tender (about 6.5 units wide) and aim above them, which puts the
      // train in the lower part of the screen, below the card.
      const dist = Math.min(24, Math.max(12, 6.5 / (0.69 * aspect)));
      goalLook.copy(pos).addScaledVector(side, 1.2).addScaledVector(fwd, -0.8).setY(1.3 + dist * 0.17);
      goalPos.copy(goalLook).addScaledVector(side, -dist).setY(goalLook.y + 0.6);
    } else {
      const back = Math.min(2.3, Math.max(1, 1.5 / aspect));
      // look at the noticeboard (a little ahead of the engine, behind the platform edge)
      goalLook.copy(pos).addScaledVector(side, 3).addScaledVector(fwd, 1.4).setY(2.9);
      goalPos
        .copy(goalLook)
        .addScaledVector(side, -12.5 * back)
        .addScaledVector(fwd, pointer.current.x * 0.9)
        .setY(4.6 + pointer.current.y * 0.45 + (back - 1) * 2);
    }

    if (first.current) {
      camera.position.copy(goalPos);
      look.current.copy(goalLook);
      first.current = false;
    }
    const k = 1 - Math.pow(0.003, dt);
    camera.position.lerp(goalPos, k);
    look.current.lerp(goalLook, k);
    camera.lookAt(look.current);
    focus.copy(look.current);
  });
  return null;
}

/** Moves the train towards wherever the scroll says it should be. Mounted first, so it runs first each frame. */
function Driver() {
  useFrame((_, dt) => driveTrain(Math.min(dt, 0.1)));
  return null;
}

/**
 * Warm-up while the loader still covers the page: every station and scenery chunk is
 * made visible for a few frames, all shaders are compiled and all textures uploaded,
 * so nothing has to be prepared on the GPU mid-ride (which made the train hitch).
 */
function Warmup() {
  const frames = useRef(0);
  useFrame(({ gl, scene, camera }) => {
    if (!ride.warm) return;
    frames.current += 1;
    if (frames.current === 3) {
      gl.compile(scene, camera);
      scene.traverse((o) => {
        const mats = (o as THREE.Mesh).material;
        if (!mats) return;
        for (const m of Array.isArray(mats) ? mats : [mats]) {
          const map = (m as THREE.MeshStandardMaterial).map;
          if (map) gl.initTexture(map);
        }
      });
    }
    if (frames.current >= 6) ride.warm = false;
  });
  return null;
}

/** Warm afternoon sun with soft shadows, following the camera's focus. */
function Sun() {
  const light = useRef<THREE.DirectionalLight>(null);
  const shadowSize = useThree((s) => (s.size.width < COMPACT_W ? 1024 : 2048));
  const toSun = new THREE.Vector3(-11, 10, 9); // late afternoon: lower sun, longer shadows
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    l.position.copy(focus).add(toSun);
    l.target.position.copy(focus);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={light}
      color="#ffe2b8"
      intensity={2.3}
      castShadow
      shadow-mapSize={[shadowSize, shadowSize]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.04}
      shadow-radius={4}
      shadow-camera-left={-16}
      shadow-camera-right={16}
      shadow-camera-top={16}
      shadow-camera-bottom={-16}
      shadow-camera-near={1}
      shadow-camera-far={60}
    />
  );
}

export default function TrainScene() {
  const showFps = typeof location !== "undefined" && location.search.includes("fps");
  return (
    <Canvas
      shadows
      // phones already have dense screens; cap the pixel ratio there to keep the ride smooth
      dpr={typeof window !== "undefined" && window.innerWidth < COMPACT_W ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: 38, near: 0.1, far: 400 }}
      gl={{ antialias: true }}
      flat
      // The invisible scroll layer sits on top of the canvas, so listen for the mouse on the whole page;
      // otherwise signs and links in the 3D world never get hover or clicks.
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <Driver />
      <fog attach="fog" args={["#eef1ee", 60, 240]} />
      <SkyDome />
      <hemisphereLight args={["#cfe3f7", "#8fbf6f", 0.85]} />
      <ambientLight intensity={0.55} />
      <Sun />
      <Suspense fallback={null}>
        <Scenery />
        <Track />
        <Clouds />
        <Birds />
        {STATIONS.map((s, i) => (
          <Station key={s.id} index={i} />
        ))}
        <Train />
        {/* mounts once everything above has loaded */}
        <Warmup />
      </Suspense>
      <Rig />
      {showFps && <Stats />}
    </Canvas>
  );
}
