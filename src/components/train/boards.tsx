"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { career, intro, numbers, profile, projects, sideProjects, stack } from "@/data/content";
import { BLUE, Hand, INK, PINK } from "@/components/studio/ink";
import { ANTON_TTF, Copy } from "./text3d";
import type { StationId } from "./stations";

/* Noticeboard poster, in board-local units: x across (−W/2…W/2), y up (0 bottom … H top). */
export const BOARD_W = 6.2;
export const BOARD_H = 3.5;

const L = -BOARD_W / 2 + 0.35;
const R = BOARD_W / 2 - 0.35;
const TOP = BOARD_H - 0.32;
const WIDTH = BOARD_W - 0.7;
const SOFT = "#6b6259";

export const clickable = (onClick: () => void) => ({
  onClick: (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClick();
  },
  onPointerOver: (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
  },
  onPointerOut: () => {
    document.body.style.cursor = "";
  },
});

const open = (url: string) => window.open(url, url.startsWith("mailto:") ? "_self" : "_blank", "noopener");

function Kicker({ children }: { children: string }) {
  return (
    <Copy size={0.13} color={PINK} position={[L, TOP, 0]}>
      {children}
    </Copy>
  );
}

function Title({ children, y = TOP - 0.25, size = 0.56, color = INK, width = WIDTH }: { children: string; y?: number; size?: number; color?: string; width?: number }) {
  return (
    <Copy size={size} font={ANTON_TTF} color={color} width={width} position={[L, y, 0]} lineHeight={1}>
      {children.toUpperCase()}
    </Copy>
  );
}

function Body({ children, y, x = L, width = WIDTH, size = 0.16, color = INK }: { children: string; y: number; x?: number; width?: number; size?: number; color?: string }) {
  return (
    <Copy size={size} color={color} width={width} position={[x, y, 0]} lineHeight={1.42}>
      {children}
    </Copy>
  );
}

function Link({ label, href, x, y }: { label: string; href: string; x: number; y: number }) {
  return (
    <group {...clickable(() => open(href))}>
      <Hand size={0.22} color={PINK} anchorX="left" anchorY="top" position={[x, y, 0]}>
        {label}
      </Hand>
    </group>
  );
}

export function BoardContent({ id }: { id: StationId }) {
  if (id === "start") {
    return (
      <group>
        <Kicker>NOW BOARDING · PLATFORM 1</Kicker>
        <Title size={0.95} color={PINK}>
          {profile.name}
        </Title>
        <Body y={TOP - 1.35} size={0.2}>
          {`${profile.role} at HomeLane, since Feb 2024.`}
        </Body>
        <Body y={TOP - 1.8} width={WIDTH - 0.4}>
          I build the parts of a website that decide whether someone stays — pages that load fast, forms people actually finish, and the tracking that proves it.
        </Body>
        <Hand size={0.2} color={SOFT} anchorX="left" position={[L, 0.35, 0]}>
          {"scroll to ride the train - next stop: About"}
        </Hand>
      </group>
    );
  }

  if (id === "about") {
    return (
      <group>
        <Kicker>STATION 2 · ABOUT</Kicker>
        <Title>A bit about me</Title>
        <Body y={TOP - 0.85} width={3.6} size={0.135}>
          {intro}
        </Body>
        {career.map((c, i) => (
          <group key={c.role} position={[1.1, TOP - 0.95 - i * 0.62, 0]}>
            <Copy size={0.135} color={INK} width={1.85}>
              {c.role}
            </Copy>
            <Copy size={0.115} color={SOFT} width={1.85} position={[0, -0.22, 0]}>
              {`${c.place.replace(", Dehradun", "")} · ${c.when}`}
            </Copy>
          </group>
        ))}
      </group>
    );
  }

  if (id === "numbers") {
    return (
      <group>
        <Kicker>STATION 3 · NUMBERS</Kicker>
        <Title>Numbers that moved</Title>
        {numbers.map((num, i) => (
          <group key={num.label} position={[L + (i % 2) * 2.8, TOP - 0.95 - Math.floor(i / 2) * 1.12, 0]}>
            <Copy size={0.42} font={ANTON_TTF} color={i % 2 ? BLUE : PINK}>
              {`${num.prefix ?? ""}${num.value}${num.suffix ?? ""}`}
            </Copy>
            <Copy size={0.12} color={INK} width={2.55} position={[0, -0.5, 0]} lineHeight={1.35}>
              {`${num.label}. ${num.note}`}
            </Copy>
          </group>
        ))}
      </group>
    );
  }

  if (id.startsWith("work-")) {
    const k = Number(id.split("-")[1]);
    const p = projects[k];
    return (
      <group>
        <Kicker>{`STATION ${4 + k} · WORK ${p.index}/${String(projects.length).padStart(2, "0")} · ${p.kind.toUpperCase()}`}</Kicker>
        <Title size={0.72} color={k % 2 ? BLUE : PINK}>
          {p.name}
        </Title>
        <Copy size={0.13} color={SOFT} position={[L, TOP - 1.05, 0]}>
          {p.role}
        </Copy>
        <Body y={TOP - 1.32} width={3.5} size={0.135}>
          {p.summary}
        </Body>
        <Copy size={0.12} color={INK} width={1.75} position={[1.15, TOP - 1.32, 0]} lineHeight={1.4}>
          {p.detail.map((d) => `—  ${d}`).join("\n")}
        </Copy>
        <Copy size={0.11} color={SOFT} width={4} position={[L, 0.42, 0]}>
          {p.stack.join("  ·  ")}
        </Copy>
        {p.href && <Link label="visit the site" href={p.href} x={L + 1.75} y={TOP - 0.99} />}
      </group>
    );
  }

  if (id === "side") {
    return (
      <group>
        <Kicker>STATION 9 · SIDE PROJECTS</Kicker>
        <Title>Built after hours</Title>
        {sideProjects.map((s, i) => (
          <group key={s.name} position={[L + i * 2.85, TOP - 0.95, 0]}>
            <Copy size={0.34} font={ANTON_TTF} color={i ? BLUE : PINK}>
              {s.name.toUpperCase()}
            </Copy>
            <Copy size={0.115} color={SOFT} position={[0, -0.42, 0]}>
              {s.kind}
            </Copy>
            <Copy size={0.12} color={INK} width={2.6} position={[0, -0.66, 0]} lineHeight={1.4}>
              {s.line}
            </Copy>
            <Link label="open it live" href={s.url} x={0} y={-1.75} />
          </group>
        ))}
      </group>
    );
  }

  if (id === "skills") {
    return (
      <group>
        <Kicker>STATION 10 · TOOLBOX</Kicker>
        <Title>What I reach for</Title>
        {stack.map((g, i) => (
          <group key={g.group} position={[L + (i % 2) * 2.8, TOP - 0.95 - Math.floor(i / 2) * 0.78, 0]}>
            <Copy size={0.11} color={PINK}>
              {g.group.toUpperCase()}
            </Copy>
            <Copy size={0.12} color={INK} width={2.6} position={[0, -0.18, 0]} lineHeight={1.35}>
              {g.items.join(", ")}
            </Copy>
          </group>
        ))}
      </group>
    );
  }

  if (id === "contact") {
    return (
      <group>
        <Kicker>LAST STOP · CONTACT</Kicker>
        <Title size={0.5}>Slow page? Leaky form?</Title>
        <Title size={0.95} color={PINK} y={TOP - 0.85}>
          {"Let's talk."}
        </Title>
        <group {...clickable(() => open(`mailto:${profile.email}`))}>
          <Copy size={0.26} color={INK} position={[L, 1.0, 0]}>
            {profile.email}
          </Copy>
        </group>
        <Link label="my résumé" href={profile.resume} x={L} y={0.58} />
        <Link label="cover letter" href={profile.coverLetter} x={L + 1.5} y={0.58} />
        {profile.linkedin && <Link label="linkedin" href={profile.linkedin} x={L + 3.15} y={0.58} />}
        {profile.github && <Link label="github" href={profile.github} x={L + 4.4} y={0.58} />}
        <Copy size={0.1} color={SOFT} anchorX="right" position={[R, 0.3, 0]}>
          Designed and built by Arpit, with three.js.
        </Copy>
      </group>
    );
  }

  return null;
}
