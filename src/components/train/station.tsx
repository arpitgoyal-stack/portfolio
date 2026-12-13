"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BLUE, Hand, INK, Ink, PINK, WOOD, toon, woodTexture } from "@/components/studio/ink";
import { BOARD_H, BOARD_W, BoardContent, clickable } from "./boards";
import { COMPACT_W, STATIONS, STATION_U, frameAt, goToStation, ride } from "./stations";

const IRON = "#2f5d50"; // the green of old station ironwork
const CREAM = "#f6efe2";
const STONE = "#d9d2c3";
/** Noticeboards are drawn bigger than their layout units, so text reads clearly from the camera. */
const BOARD_SCALE = 1;

/* ───────── hand-drawn textures ───────── */

function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

const redBrick = (repeat: [number, number]) =>
  canvas(
    256,
    128,
    (g) => {
      g.fillStyle = "#b8644a";
      g.fillRect(0, 0, 256, 128);
      g.strokeStyle = "rgba(255,240,225,0.65)";
      g.lineWidth = 3;
      for (let r = 0; r < 4; r++) {
        g.beginPath();
        g.moveTo(0, r * 32);
        g.lineTo(256, r * 32);
        g.stroke();
        for (let c = 0; c < 5; c++) {
          const x = c * 64 + (r % 2 ? 32 : 0);
          g.beginPath();
          g.moveTo(x, r * 32);
          g.lineTo(x, r * 32 + 32);
          g.stroke();
        }
      }
    },
    repeat,
  );

const paving = (repeat: [number, number]) =>
  canvas(
    256,
    256,
    (g) => {
      g.fillStyle = "#e6dfd1";
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(29,27,25,0.22)";
      g.lineWidth = 2;
      for (let i = 0; i <= 4; i++) {
        g.beginPath();
        g.moveTo(i * 64, 0);
        g.lineTo(i * 64, 256);
        g.moveTo(0, i * 64);
        g.lineTo(256, i * 64);
        g.stroke();
      }
    },
    repeat,
  );

const roofTiles = (color: string, repeat: [number, number]) =>
  canvas(
    256,
    256,
    (g) => {
      g.fillStyle = color;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(29,27,25,0.35)";
      g.lineWidth = 2.5;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 9; c++) {
          const x = c * 32 + (r % 2 ? 16 : 0);
          g.beginPath();
          g.arc(x, r * 32 + 32, 16, Math.PI, 0);
          g.stroke();
        }
      }
    },
    repeat,
  );

/* ───────── pieces ───────── */

/** The live clock that hangs under the canopy. */
function Clock() {
  const hour = useRef<THREE.Mesh>(null);
  const minute = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const d = new Date();
    const m = d.getMinutes() + d.getSeconds() / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });
  return (
    <group>
      <Ink color={IRON} rotation={[Math.PI / 2, 0, 0]} outline={0.02}>
        <cylinderGeometry args={[0.36, 0.36, 0.14, 28]} />
      </Ink>
      <mesh position={[0, 0, 0.075]}>
        <circleGeometry args={[0.3, 28]} />
        <meshBasicMaterial color="#fffdf6" />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.24, Math.cos((i / 12) * Math.PI * 2) * 0.24, 0.078]}>
          <circleGeometry args={[i % 3 ? 0.012 : 0.022, 8]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ))}
      <mesh ref={hour} position={[0, 0, 0.08]}>
        <planeGeometry args={[0.03, 0.3]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh ref={minute} position={[0, 0, 0.082]}>
        <planeGeometry args={[0.02, 0.46]} />
        <meshBasicMaterial color={PINK} />
      </mesh>
    </group>
  );
}

function Lamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Ink color={IRON} position={[0, 1.3, 0]} outline={0.02}>
        <cylinderGeometry args={[0.05, 0.08, 2.6, 10]} />
      </Ink>
      <Ink color={IRON} position={[0, 2.68, 0]} outline={0.015}>
        <coneGeometry args={[0.24, 0.18, 4]} />
      </Ink>
      <mesh position={[0, 2.46, 0]}>
        <boxGeometry args={[0.26, 0.3, 0.26]} />
        <meshBasicMaterial color="#ffe7a8" toneMapped={false} />
      </mesh>
    </group>
  );
}

function Bench({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 1, 2].map((k) => (
        <Ink key={k} color={WOOD} position={[0, 0.45, -0.12 + k * 0.12]} outline={0.012}>
          <boxGeometry args={[1.5, 0.05, 0.1]} />
        </Ink>
      ))}
      {[0, 1].map((k) => (
        <Ink key={k} color={WOOD} position={[0, 0.65 + k * 0.14, -0.2]} rotation={[0.15, 0, 0]} outline={0.012}>
          <boxGeometry args={[1.5, 0.09, 0.04]} />
        </Ink>
      ))}
      {[-0.65, 0.65].map((x) => (
        <Ink key={x} color={IRON} position={[x, 0.4, -0.05]} outline={0.012}>
          <boxGeometry args={[0.06, 0.8, 0.42]} />
        </Ink>
      ))}
    </group>
  );
}

function Planter({ position, flower }: { position: [number, number, number]; flower: string }) {
  return (
    <group position={position}>
      <Ink color={WOOD} position={[0, 0.2, 0]} outline={0.015}>
        <boxGeometry args={[0.7, 0.4, 0.45]} />
      </Ink>
      {[-0.2, 0, 0.2].map((x, i) => (
        <group key={x} position={[x, 0.45, (i - 1) * 0.06]}>
          <Ink color="#7fb069" scale={[1, 1.3, 1]} outline={0.01}>
            <icosahedronGeometry args={[0.13, 1]} />
          </Ink>
          <Ink color={flower} position={[0.02, 0.17, 0.05]} outline={0.008}>
            <icosahedronGeometry args={[0.06, 1]} />
          </Ink>
        </group>
      ))}
    </group>
  );
}

function LuggageTrolley({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.3, 0]}>
      <Ink color={IRON} position={[0, 0.25, 0]} outline={0.012}>
        <boxGeometry args={[1.1, 0.06, 0.6]} />
      </Ink>
      {[-0.4, 0.4].map((x) => (
        <Ink key={x} color={INK} position={[x, 0.12, 0.3]} rotation={[Math.PI / 2, 0, 0]} outline={0.01}>
          <cylinderGeometry args={[0.11, 0.11, 0.05, 12]} />
        </Ink>
      ))}
      <RoundedBox args={[0.55, 0.38, 0.45]} radius={0.05} position={[-0.22, 0.48, 0]} castShadow material={toon("#a0522d")} />
      <RoundedBox args={[0.45, 0.3, 0.4]} radius={0.05} position={[0.3, 0.43, 0]} castShadow material={toon(BLUE)} />
      <RoundedBox args={[0.38, 0.26, 0.34]} radius={0.05} position={[0.05, 0.8, 0]} castShadow material={toon(PINK)} />
    </group>
  );
}

/** A classic platform canopy: iron columns, a pitched roof and a scalloped valance. */
function Canopy({ color }: { color: string }) {
  const tiles = useMemo(() => roofTiles(color, [3, 1]), [color]);
  const L = 4.2;
  return (
    <group>
      {[-1.75, 0, 1.75].map((x) => (
        <group key={x} position={[x, 0, 2.6]}>
          <Ink color={IRON} position={[0, 1.6, 0]} outline={0.02}>
            <cylinderGeometry args={[0.07, 0.09, 3.2, 10]} />
          </Ink>
          <Ink color={IRON} position={[0, 3.15, 0]} outline={0.015}>
            <cylinderGeometry args={[0.18, 0.08, 0.2, 10]} />
          </Ink>
        </group>
      ))}
      {/* roof, its front (track-side) edge at y ~3.75 */}
      <Ink color={color} map={tiles} position={[0, 3.45, 2.05]} rotation={[0.28, 0, 0]}>
        <boxGeometry args={[L, 0.1, 2.5]} />
      </Ink>
      {/* scalloped valance along the track-side edge */}
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[-L / 2 + 0.17 + i * 0.32, 3.6, 0.86]} rotation={[0, 0, Math.PI]} material={toon(CREAM)}>
          <circleGeometry args={[0.16, 12, 0, Math.PI]} />
        </mesh>
      ))}
      <Ink color={CREAM} position={[0, 3.7, 0.86]} outline={0.012}>
        <boxGeometry args={[L, 0.14, 0.03]} />
      </Ink>
      {/* the clock hangs from the middle, face turned towards the track */}
      <group position={[0, 2.55, 0.95]} rotation={[0, Math.PI, 0]}>
        <Ink color={IRON} position={[0, 0.7, 0]} outline={false}>
          <boxGeometry args={[0.04, 0.96, 0.04]} />
        </Ink>
        <Clock />
      </group>
    </group>
  );
}

function StationHouse({ roof }: { roof: string }) {
  const tiles = useMemo(() => roofTiles(roof, [2, 1]), [roof]);
  return (
    <group>
      <RoundedBox args={[4, 2.6, 2.6]} radius={0.05} smoothness={2} position={[0, 1.3, 0]} castShadow receiveShadow material={toon(CREAM)} />
      {/* brick base course */}
      <Ink color="#b8644a" position={[0, 0.2, 0]} outline={0.015}>
        <boxGeometry args={[4.04, 0.4, 2.64]} />
      </Ink>
      {/* pitched roof */}
      <Ink color={roof} map={tiles} position={[0, 2.95, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1.55]}>
        <cylinderGeometry args={[1.0, 1.0, 4.5, 3]} />
      </Ink>
      {/* chimney */}
      <Ink color="#b8644a" position={[1.2, 3.55, 0.3]}>
        <boxGeometry args={[0.38, 1.0, 0.38]} />
      </Ink>
      <Ink color={INK} position={[1.2, 4.08, 0.3]} outline={false}>
        <boxGeometry args={[0.46, 0.08, 0.46]} />
      </Ink>
      {/* track-side face: door with awning, two windows */}
      <group position={[0, 0, -1.31]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 1.0, 0]} material={toon(WOOD)}>
          <planeGeometry args={[0.8, 1.6]} />
        </mesh>
        <Ink color={PINK} position={[0, 1.95, 0.2]} rotation={[0.35, 0, 0]} outline={0.012}>
          <boxGeometry args={[1.2, 0.06, 0.5]} />
        </Ink>
        <Hand size={0.14} color={INK} position={[0, 2.15, 0.01]}>
          TICKETS
        </Hand>
        {[-1.3, 1.3].map((x) => (
          <group key={x} position={[x, 1.45, 0]}>
            <mesh material={toon("#ffffff")}>
              <planeGeometry args={[0.9, 0.85]} />
            </mesh>
            <mesh position={[0, 0, 0.003]}>
              <planeGeometry args={[0.76, 0.7]} />
              <meshBasicMaterial color="#ffe7a8" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 0.006]} material={toon("#ffffff")}>
              <planeGeometry args={[0.04, 0.7]} />
            </mesh>
            <mesh position={[0, 0, 0.006]} material={toon("#ffffff")}>
              <planeGeometry args={[0.76, 0.04]} />
            </mesh>
            <Ink color={STONE} position={[0, -0.47, 0.05]} outline={0.01}>
              <boxGeometry args={[1.0, 0.07, 0.12]} />
            </Ink>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ───────── the station ───────── */

/** Platform length: long enough that the name sign (posts out to x = 6.55) stands on the paving. */
const PLATFORM_L = 14.6;

/**
 * One station, in its own frame: x along the track, +z towards the camera.
 * Everything is built on the far side of the track (negative z).
 */
export function Station({ index }: { index: number }) {
  const st = STATIONS[index];
  const g = useRef<THREE.Group>(null);
  const { pos, quat } = useMemo(() => {
    const { pos, fwd } = frameAt(STATION_U[index]);
    return { pos, quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), fwd) };
  }, [index]);
  const textures = useMemo(() => ({ brick: redBrick([6, 1]), top: paving([7, 2]), plank: woodTexture(index + 3) }), [index]);
  const accent = index % 2 ? BLUE : PINK;
  // on phones the board's content is shown as a readable paper card instead
  const compact = useThree((s) => s.size.width < COMPACT_W);

  useFrame(() => {
    if (g.current) g.current.visible = ride.warm || Math.abs(ride.p - index) < 1.6;
  });

  return (
    <group ref={g} position={[pos.x, 0, pos.z]} quaternion={quat}>
      {/* rotate so local +z points away from the camera, towards the platform */}
      <group rotation={[0, Math.PI, 0]}>
        {/* platform: brick face, paved top, stone coping, safety line */}
        <Ink color="#ffffff" map={textures.brick} position={[0, 0.3, 2.15]}>
          <boxGeometry args={[PLATFORM_L, 0.6, 2.4]} />
        </Ink>
        <Ink color="#ffffff" map={textures.top} position={[0, 0.62, 2.2]} outline={0.015}>
          <boxGeometry args={[PLATFORM_L, 0.06, 2.5]} />
        </Ink>
        <Ink color={STONE} position={[0, 0.63, 0.98]} outline={0.012}>
          <boxGeometry args={[PLATFORM_L, 0.08, 0.22]} />
        </Ink>
        <mesh position={[0, 0.672, 1.16]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[PLATFORM_L, 0.12]} />
          <meshBasicMaterial color="#ffd166" />
        </mesh>

        <group position={[0, 0.65, 0]}>
          {/* canopy at the far end, so it never hides the noticeboard */}
          <group position={[3.3, 0, 0]}>
            <Canopy color={accent} />
          </group>
          <Bench position={[-1.5, 0, 2.9]} />
          <Planter position={[1.6, 0, 3.0]} flower={accent} />
          <Planter position={[4.6, 0, 3.0]} flower="#ffd166" />
          <LuggageTrolley position={[3.0, 0, 2.0]} />
          <Lamp position={[5.1, 0, 1.6]} />

          {/* enamel station sign: click to come here */}
          <group position={[-5.6, 0, 1.6]} rotation={[0, Math.PI, 0]} {...clickable(() => goToStation(st.id))}>
            {[-0.95, 0.95].map((x) => (
              <Ink key={x} color={IRON} position={[x, 0.85, 0]} outline={0.012}>
                <boxGeometry args={[0.07, 1.7, 0.07]} />
              </Ink>
            ))}
            <RoundedBox args={[2.3, 0.6, 0.08]} radius={0.06} position={[0, 1.72, 0]} castShadow material={toon("#ffffff")} />
            <RoundedBox args={[2.16, 0.48, 0.09]} radius={0.05} position={[0, 1.72, 0]} material={toon(accent)} />
            <Hand size={0.25} color="#ffffff" position={[0, 1.72, 0.06]}>
              {st.name}
            </Hand>
          </group>
        </group>

        {/* station house behind the platform */}
        <group position={[2.4, 0.6, 5.4]}>
          <StationHouse roof={accent} />
        </group>

        {/* noticeboard with this station's content, under its own little roof */}
        <group position={[-1.6, 0.65, 3.6]} rotation={[0, Math.PI, 0]} scale={BOARD_SCALE} visible={!compact}>
          {[-BOARD_W / 2 + 0.25, BOARD_W / 2 - 0.25].map((x) => (
            <Ink key={x} color={WOOD} map={textures.plank} position={[x, 1.0, 0.05]} outline={0.02}>
              <boxGeometry args={[0.18, 2.0, 0.18]} />
            </Ink>
          ))}
          <group position={[0, 1.55, 0]}>
            <Ink color={WOOD} map={textures.plank} position={[0, BOARD_H / 2, -0.05]}>
              <boxGeometry args={[BOARD_W + 0.35, BOARD_H + 0.35, 0.14]} />
            </Ink>
            <Ink color={accent} position={[0, BOARD_H + 0.33, 0.05]} rotation={[-0.4, 0, 0]}>
              <boxGeometry args={[BOARD_W + 0.8, 0.08, 0.7]} />
            </Ink>
            <mesh position={[0, BOARD_H / 2, 0.025]}>
              <planeGeometry args={[BOARD_W, BOARD_H]} />
              <meshBasicMaterial color="#fbf7ef" />
            </mesh>
            <group position={[0, 0, 0.03]}>
              <BoardContent id={st.id} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
