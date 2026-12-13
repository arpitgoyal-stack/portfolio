"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BLUE, Hand, Ink, PINK, toon } from "@/components/studio/ink";
import { TRACK, ride, uAt } from "./stations";

/*
 * A hand-built steam train. Each vehicle is modelled facing +x (forward),
 * with +z towards the camera, and placed on the curve every frame.
 */

const IRON = "#2d2f38";
const BRASS = "#d9a441";
const CREAM = "#f6efe2";
const RED = "#c8423b";
const COAL = "#26262b";
const GLASS = "#ffe1a1";

type Spinner = { g: THREE.Group; r: number };

/* ───────── wheels ───────── */

/** A spoked wheel. Registers itself so the train can spin it by distance travelled. */
function Wheel({ r, hub = PINK, spin, position }: { r: number; hub?: string; spin: React.RefObject<Spinner[]>; position: [number, number, number] }) {
  const side = Math.sign(position[2]) || 1;
  return (
    <group position={position}>
      <group
        ref={(g) => {
          if (g && !spin.current!.some((w) => w.g === g)) spin.current!.push({ g, r });
        }}
      >
        <Ink color={IRON} rotation={[Math.PI / 2, 0, 0]} outline={0.02}>
          <cylinderGeometry args={[r, r, 0.09, 24]} />
        </Ink>
        <mesh position={[0, 0, side * 0.047]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={toon(hub)}>
          <circleGeometry args={[r * 0.82, 24]} />
        </mesh>
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={i} position={[0, 0, side * 0.05]} rotation={[0, side === 1 ? 0 : Math.PI, (i * Math.PI) / 4]} material={toon(IRON)}>
            <planeGeometry args={[r * 1.62, r * 0.11]} />
          </mesh>
        ))}
        <mesh position={[0, 0, side * 0.055]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={toon(BRASS)}>
          <circleGeometry args={[r * 0.18, 16]} />
        </mesh>
      </group>
    </group>
  );
}

/* ───────── vehicles ───────── */

function Locomotive({ spin, rods }: { spin: React.RefObject<Spinner[]>; rods: React.RefObject<THREE.Group[]> }) {
  const chimney = useMemo(() => {
    const pts = [new THREE.Vector2(0.15, 0), new THREE.Vector2(0.15, 0.32), new THREE.Vector2(0.22, 0.46), new THREE.Vector2(0.27, 0.58), new THREE.Vector2(0.24, 0.6)];
    return new THREE.LatheGeometry(pts, 20);
  }, []);
  return (
    <group>
      {/* frame + running boards */}
      <RoundedBox args={[3.05, 0.24, 1.02]} radius={0.05} smoothness={2} position={[0.1, 0.66, 0]} castShadow receiveShadow material={toon(IRON)} />
      <RoundedBox args={[2.6, 0.06, 1.24]} radius={0.02} smoothness={2} position={[0.25, 0.82, 0]} castShadow material={toon(RED)} />
      {/* front buffer beam with buffers */}
      <Ink color={RED} position={[1.66, 0.7, 0]}>
        <boxGeometry args={[0.12, 0.28, 1.2]} />
      </Ink>
      {[-0.4, 0.4].map((z) => (
        <group key={z} position={[1.78, 0.72, z]}>
          <Ink color={IRON} rotation={[0, 0, Math.PI / 2]} outline={0.015}>
            <cylinderGeometry args={[0.06, 0.06, 0.18, 10]} />
          </Ink>
          <Ink color={IRON} position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} outline={0.015}>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 14]} />
          </Ink>
        </group>
      ))}

      {/* boiler with brass bands */}
      <Ink color={BLUE} position={[0.42, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.46, 0.46, 1.7, 28]} />
      </Ink>
      {[-0.25, 0.4, 1.0].map((x) => (
        <Ink key={x} color={BRASS} position={[x, 1.25, 0]} rotation={[0, Math.PI / 2, 0]} outline={false}>
          <torusGeometry args={[0.468, 0.025, 8, 32]} />
        </Ink>
      ))}
      {/* smokebox + round door */}
      <Ink color={IRON} position={[1.38, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.49, 0.49, 0.36, 28]} />
      </Ink>
      <Ink color={IRON} position={[1.58, 1.25, 0]} rotation={[0, 0, Math.PI / 2]} outline={0.02}>
        <cylinderGeometry args={[0.4, 0.42, 0.06, 28]} />
      </Ink>
      <Ink color={BRASS} position={[1.62, 1.25, 0]} rotation={[0, 0, Math.PI / 2]} outline={false}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
      </Ink>
      {/* chimney */}
      <mesh geometry={chimney} position={[1.36, 1.62, 0]} material={toon(IRON)} castShadow />
      {/* domes and whistle */}
      <Ink color={BRASS} position={[0.6, 1.66, 0]}>
        <sphereGeometry args={[0.22, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </Ink>
      <Ink color={BRASS} position={[0.6, 1.62, 0]} outline={false}>
        <cylinderGeometry args={[0.22, 0.25, 0.1, 20]} />
      </Ink>
      <Ink color={PINK} position={[0.05, 1.64, 0]}>
        <sphereGeometry args={[0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </Ink>
      <Ink color={BRASS} position={[-0.22, 1.78, 0]} outline={0.015}>
        <cylinderGeometry args={[0.035, 0.05, 0.3, 10]} />
      </Ink>
      {/* handrails */}
      {[-1, 1].map((s) => (
        <Ink key={s} color={BRASS} position={[0.45, 1.4, s * 0.5]} rotation={[0, 0, Math.PI / 2]} outline={false}>
          <cylinderGeometry args={[0.018, 0.018, 1.6, 6]} />
        </Ink>
      ))}
      {/* headlamp, lit */}
      <group position={[1.5, 1.86, 0]}>
        <Ink color={IRON} outline={0.015}>
          <boxGeometry args={[0.2, 0.22, 0.22]} />
        </Ink>
        <mesh position={[0.105, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshBasicMaterial color="#fff3b0" toneMapped={false} />
        </mesh>
      </group>
      {/* steam cylinders, where the rods start */}
      {[-1, 1].map((s) => (
        <Ink key={s} color={IRON} position={[1.05, 0.72, s * 0.58]} rotation={[0, 0, Math.PI / 2]} outline={0.015}>
          <cylinderGeometry args={[0.16, 0.16, 0.5, 16]} />
        </Ink>
      ))}

      {/* cab */}
      <group position={[-0.85, 1.35, 0]}>
        <RoundedBox args={[1.05, 1.15, 1.12]} radius={0.04} smoothness={2} castShadow receiveShadow material={toon(CREAM)} />
        {/* curved cab roof: arches upward side to side, overhanging a little front and back */}
        <Ink color={PINK} position={[-0.02, 0.575, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.3, 1, 1]} outline={0.025}>
          <cylinderGeometry args={[0.64, 0.64, 1.25, 24, 1, false, 0, Math.PI]} />
        </Ink>
        {[-1, 1].map((s) => (
          <group key={s} position={[0.05, 0.18, s * 0.565]} rotation={[0, s === 1 ? 0 : Math.PI, 0]}>
            <mesh material={toon(IRON)}>
              <planeGeometry args={[0.56, 0.46]} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.46, 0.36]} />
              <meshBasicMaterial color="#9bd1e8" toneMapped={false} />
            </mesh>
          </group>
        ))}
        <group position={[0, -0.32, 0.565]}>
          <mesh material={toon(BRASS)}>
            <planeGeometry args={[0.86, 0.22]} />
          </mesh>
          <Hand size={0.1} color={IRON} position={[0, 0, 0.004]}>
            ARPIT EXPRESS
          </Hand>
        </group>
      </group>

      {/* wheels: a leading wheel and two big drivers each side */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Wheel r={0.26} hub={RED} spin={spin} position={[1.2, 0.26, s * 0.5]} />
          <Wheel r={0.44} hub={RED} spin={spin} position={[0.42, 0.44, s * 0.5]} />
          <Wheel r={0.44} hub={RED} spin={spin} position={[-0.6, 0.44, s * 0.5]} />
        </group>
      ))}
      {/* coupling rods, moved every frame to follow the crank pins */}
      {[-1, 1].map((s) => (
        <group
          key={s}
          ref={(g) => {
            if (g && !rods.current!.includes(g)) rods.current!.push(g);
          }}
          position={[0, 0, s * 0.6]}
        >
          <Ink color="#9aa0aa" position={[-0.09, 0.44, 0]} outline={0.012}>
            <boxGeometry args={[1.2, 0.07, 0.04]} />
          </Ink>
        </group>
      ))}
    </group>
  );
}

// Coal bunker (front two-thirds of the tender) and a low heap of coal inside it.
const TANK_TOP = 1.46;
const BUNKER = { x: 0.25, halfX: 0.56, halfZ: 0.48, heap: 0.17 };
const heapHeight = (x: number, z: number) =>
  BUNKER.heap * Math.sqrt(Math.max(0, 1 - ((x - BUNKER.x) / BUNKER.halfX) ** 2 - (z / BUNKER.halfZ) ** 2));
const seeded = (n: number) => {
  const v = Math.sin(n * 91.345 + 12.9) * 43758.5453;
  return v - Math.floor(v);
};
/** Small lumps scattered over the heap so it reads as coal, not one blob. */
const LUMPS = Array.from({ length: 16 }, (_, i) => {
  const x = BUNKER.x + (seeded(i) - 0.5) * BUNKER.halfX * 1.6;
  const z = (seeded(i + 40) - 0.5) * BUNKER.halfZ * 1.5;
  return { x, z, y: TANK_TOP + heapHeight(x, z) + 0.015, r: 0.06 + seeded(i + 80) * 0.045, rot: seeded(i + 120) * 6 };
});

function Tender({ spin }: { spin: React.RefObject<Spinner[]> }) {
  return (
    <group>
      <RoundedBox args={[1.75, 0.2, 1.0]} radius={0.04} smoothness={2} position={[0, 0.56, 0]} castShadow material={toon(IRON)} />
      {/* water tank body */}
      <RoundedBox args={[1.7, 0.8, 1.12]} radius={0.07} smoothness={3} position={[0, 1.06, 0]} castShadow receiveShadow material={toon(BLUE)} />
      {/* brass lining and a dark beading line under the top edge, both sides */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * 0.566]}>
          <mesh position={[0, 1.02, 0]} material={toon(BRASS)}>
            <boxGeometry args={[1.5, 0.05, 0.012]} />
          </mesh>
          <mesh position={[0, 1.38, 0]} material={toon(IRON)}>
            <boxGeometry args={[1.62, 0.035, 0.012]} />
          </mesh>
        </group>
      ))}

      {/* coal bunker: low iron walls around the front of the deck */}
      {[-1, 1].map((s) => (
        <Ink key={s} color={IRON} position={[BUNKER.x, TANK_TOP + 0.07, s * 0.53]} outline={0.015}>
          <boxGeometry args={[1.22, 0.14, 0.05]} />
        </Ink>
      ))}
      <Ink color={IRON} position={[0.84, TANK_TOP + 0.07, 0]} outline={0.015}>
        <boxGeometry args={[0.05, 0.14, 1.1]} />
      </Ink>
      <Ink color={IRON} position={[-0.34, TANK_TOP + 0.1, 0]} outline={0.015}>
        <boxGeometry args={[0.05, 0.2, 1.1]} />
      </Ink>
      {/* the coal: a low heap with lumps on top */}
      <Ink color={COAL} position={[BUNKER.x, TANK_TOP, 0]} scale={[BUNKER.halfX, BUNKER.heap, BUNKER.halfZ]} outline={false}>
        <icosahedronGeometry args={[1, 1]} />
      </Ink>
      {LUMPS.map((l, i) => (
        <mesh key={i} position={[l.x, l.y, l.z]} rotation={[l.rot, l.rot * 1.7, 0]} material={toon(i % 3 ? COAL : "#3a3b42")} castShadow>
          <dodecahedronGeometry args={[l.r, 0]} />
        </mesh>
      ))}

      {/* water deck at the back: a round filler hatch with a handle */}
      <Ink color={IRON} position={[-0.64, TANK_TOP + 0.03, 0]} outline={0.015}>
        <cylinderGeometry args={[0.17, 0.19, 0.06, 20]} />
      </Ink>
      <mesh position={[-0.64, TANK_TOP + 0.08, 0]} material={toon(BRASS)}>
        <boxGeometry args={[0.2, 0.03, 0.04]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Wheel r={0.28} spin={spin} position={[-0.5, 0.28, s * 0.5]} />
          <Wheel r={0.28} spin={spin} position={[0.5, 0.28, s * 0.5]} />
        </group>
      ))}
    </group>
  );
}

function Carriage({ band, roof, spin }: { band: string; roof: string; spin: React.RefObject<Spinner[]> }) {
  return (
    <group>
      <RoundedBox args={[2.7, 0.18, 0.98]} radius={0.04} smoothness={2} position={[0, 0.58, 0]} castShadow material={toon(IRON)} />
      <RoundedBox args={[2.6, 1.05, 1.1]} radius={0.07} smoothness={3} position={[0, 1.2, 0]} castShadow receiveShadow material={toon(CREAM)} />
      <RoundedBox args={[2.62, 0.3, 1.12]} radius={0.05} smoothness={2} position={[0, 0.83, 0]} material={toon(band)} />
      {/* curved roof running along the carriage, gently arched */}
      <Ink color={roof} position={[0, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.22, 1, 1]} outline={0.025}>
        <cylinderGeometry args={[0.6, 0.6, 2.72, 24, 1, false, 0, Math.PI]} />
      </Ink>
      {[-1, 1].map((s) =>
        [-0.78, -0.26, 0.26, 0.78].map((x) => (
          <group key={`${s}${x}`} position={[x, 1.33, s * 0.556]} rotation={[0, s === 1 ? 0 : Math.PI, 0]}>
            <mesh material={toon(IRON)}>
              <planeGeometry args={[0.4, 0.42]} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.32, 0.34]} />
              <meshBasicMaterial color={GLASS} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.12, 0.004]} material={toon(band)}>
              <planeGeometry args={[0.32, 0.1]} />
            </mesh>
          </group>
        )),
      )}
      {[-1.38, 1.38].map((x) => (
        <group key={x} position={[x, 0.95, 0]}>
          {[-0.4, 0, 0.4].map((z) => (
            <Ink key={z} color={IRON} position={[0, 0.2, z]} outline={false}>
              <boxGeometry args={[0.03, 0.4, 0.03]} />
            </Ink>
          ))}
          <Ink color={IRON} position={[0, 0.4, 0]} outline={false}>
            <boxGeometry args={[0.03, 0.03, 0.9]} />
          </Ink>
        </group>
      ))}
      {[-0.85, 0.85].map((x) => (
        <group key={x}>
          <Ink color={IRON} position={[x, 0.36, 0]} outline={0.015}>
            <boxGeometry args={[0.9, 0.12, 1.06]} />
          </Ink>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Wheel r={0.24} spin={spin} position={[x - 0.26, 0.24, s * 0.5]} />
              <Wheel r={0.24} spin={spin} position={[x + 0.26, 0.24, s * 0.5]} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ───────── placing it on the track ───────── */

const PUFFS = 14;
const _q = new THREE.Quaternion();
const _x = new THREE.Vector3(1, 0, 0);
const _chimney = new THREE.Vector3();

/** Put a vehicle on the track at curve parameter u, facing along it. */
function place(g: THREE.Group | null, u: number) {
  if (!g) return;
  const uc = THREE.MathUtils.clamp(u, 0, 1);
  const p = TRACK.getPointAt(uc);
  const f = TRACK.getTangentAt(uc).setY(0).normalize();
  g.position.set(p.x, 0, p.z);
  g.quaternion.copy(_q.setFromUnitVectors(_x, f));
}

export function Train() {
  const loco = useRef<THREE.Group>(null);
  const cars = useRef<(THREE.Group | null)[]>([]);
  const spin = useRef<Spinner[]>([]);
  const rods = useRef<THREE.Group[]>([]);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const puffState = useRef(Array.from({ length: PUFFS }, () => ({ age: 99, pos: new THREE.Vector3(), drift: 0 })));
  const last = useRef({ u: -1, spawn: 0, next: 0, angle: 0 });
  const length = useMemo(() => TRACK.getLength(), []);
  const smokeMats = useMemo(() => Array.from({ length: PUFFS }, () => new THREE.MeshToonMaterial({ color: "#ffffff", transparent: true, depthWrite: false })), []);

  // distance from the engine to each following vehicle
  const offsets = [2.45, 4.75, 7.6];

  useFrame((_, dt) => {
    const u = uAt(ride.p);
    place(loco.current, u);
    cars.current.forEach((c, i) => place(c, u - offsets[i] / length));

    const moved = last.current.u < 0 ? 0 : (u - last.current.u) * length;
    last.current.u = u;
    spin.current.forEach((w) => (w.g.rotation.z -= moved / w.r));

    // coupling rods ride round on the driving wheels' crank pins
    last.current.angle -= moved / 0.44;
    const a = last.current.angle;
    rods.current.forEach((g) => {
      g.position.x = Math.cos(a) * 0.2;
      g.position.y = Math.sin(a) * 0.2;
    });

    // smoke: plenty while moving, a lazy wisp while waiting at a station
    const speed = Math.abs(moved) / Math.max(dt, 1e-3);
    last.current.next -= dt;
    if (last.current.next <= 0 && loco.current) {
      last.current.next = speed > 0.5 ? 0.1 : 1.3;
      const puff = puffState.current[last.current.spawn % PUFFS];
      last.current.spawn++;
      puff.age = 0;
      puff.drift = Math.random() - 0.5;
      _chimney.set(1.36, 2.25, 0).applyQuaternion(loco.current.quaternion).add(loco.current.position);
      puff.pos.copy(_chimney);
    }
    puffState.current.forEach((pf, i) => {
      const m = puffs.current[i];
      if (!m) return;
      pf.age += dt;
      const t = pf.age / 2.6;
      m.visible = t < 1;
      if (t >= 1) return;
      m.position.set(pf.pos.x + pf.drift * t * 1.5, pf.pos.y + t * 2.4, pf.pos.z + pf.drift * t);
      m.scale.setScalar(0.18 + t * 0.7);
      smokeMats[i].opacity = 0.8 * (1 - t) * Math.min(1, t * 8);
    });
  });

  return (
    <group>
      <group ref={loco}>
        <Locomotive spin={spin} rods={rods} />
      </group>
      <group ref={(g) => void (cars.current[0] = g)}>
        <Tender spin={spin} />
      </group>
      <group ref={(g) => void (cars.current[1] = g)}>
        <Carriage band={PINK} roof={PINK} spin={spin} />
      </group>
      <group ref={(g) => void (cars.current[2] = g)}>
        <Carriage band={BLUE} roof={BLUE} spin={spin} />
      </group>
      {smokeMats.map((mat, i) => (
        <mesh key={i} ref={(m) => void (puffs.current[i] = m)} material={mat} visible={false}>
          <icosahedronGeometry args={[0.5, 2]} />
        </mesh>
      ))}
    </group>
  );
}
