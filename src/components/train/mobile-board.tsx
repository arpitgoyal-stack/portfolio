"use client";

import { useSyncExternalStore } from "react";
import { career, intro, numbers, profile, projects, sideProjects, stack, tagline } from "@/data/content";
import { COMPACT_W, STATIONS, ride, type StationId } from "./stations";

/*
 * On phones the 3D noticeboard's text would be far too small to read, so the station's
 * content is shown here instead: a paper notice pinned near the top of the screen that
 * appears when the train pulls into a station and fades while it travels.
 */

const PINK = "#ff2d95";
const BLUE = "#1f8fc4";

/* ── which station the train is at (read from the ride state every frame) ── */

const compactQuery = `(max-width: ${COMPACT_W - 1}px)`;
function subscribeCompact(onChange: () => void) {
  const mq = window.matchMedia(compactQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function subscribeRide(onChange: () => void) {
  let raf = 0;
  const loop = () => {
    onChange();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}
/** "index:shown", so React only re-renders when the station or visibility changes. */
function rideSnapshot() {
  const i = Math.max(0, Math.min(STATIONS.length - 1, Math.round(ride.p)));
  return `${i}:${Math.abs(ride.p - i) < 0.2 ? 1 : 0}`;
}

export function MobileBoard() {
  const compact = useSyncExternalStore(subscribeCompact, () => window.matchMedia(compactQuery).matches, () => false);
  const snap = useSyncExternalStore(subscribeRide, rideSnapshot, () => "0:1");
  if (!compact) return null;

  const [i, shown] = snap.split(":").map(Number);
  const accent = i % 2 ? BLUE : PINK;
  return (
    <section
      aria-label="Station notice"
      className={`fixed inset-x-3 top-[64px] z-40 transition duration-500 ease-out ${shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
    >
      <div className="relative max-h-[56svh] -rotate-[0.6deg] overflow-y-auto overscroll-contain border-2 border-[#1d1b19] bg-[#fbf7ef] px-4 pb-4 pt-5 [font-family:Archivo,system-ui,sans-serif] text-[14px] leading-[1.45] text-[#1d1b19] shadow-[4px_5px_0_rgba(29,27,25,0.85)]">
        <div className="absolute inset-x-0 top-0 h-2" style={{ background: accent }} />
        <Content id={STATIONS[i].id} accent={accent} />
      </div>
    </section>
  );
}

/* ── the card's content, the same as each 3D board ── */

function Kicker({ children }: { children: string }) {
  return <p className="text-[11px] font-medium uppercase tracking-wide text-[#ff2d95]">{children}</p>;
}

function Title({ children, color = "#1d1b19", size = "text-[34px]" }: { children: string; color?: string; size?: string }) {
  return (
    <h2 className={`mt-1 [font-family:Anton,Impact,sans-serif] uppercase leading-[0.95] ${size}`} style={{ color }}>
      {children}
    </h2>
  );
}

function Soft({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[12px] text-[#6b6259] ${className}`}>{children}</p>;
}

function HandLink({ href, children }: { href: string; children: string }) {
  const external = !href.startsWith("mailto:");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="text-[17px] font-bold text-[#ff2d95] underline decoration-[#ff2d95]/40 underline-offset-4"
      style={{ fontFamily: "var(--font-hand)" }}
    >
      {children}
    </a>
  );
}

function Content({ id, accent }: { id: StationId; accent: string }) {
  if (id === "start") {
    return (
      <>
        <Kicker>Now boarding · Platform 1</Kicker>
        <Title color={PINK} size="text-[44px]">
          {profile.name}
        </Title>
        <p className="mt-2 text-[15px]">{`${profile.role} at HomeLane, since Feb 2024.`}</p>
        <p className="mt-2">{tagline}</p>
        <p className="mt-3 text-[15px] text-[#6b6259]" style={{ fontFamily: "var(--font-hand)" }}>
          swipe up to ride the train · next stop: About
        </p>
      </>
    );
  }

  if (id === "about") {
    return (
      <>
        <Kicker>Station 2 · About</Kicker>
        <Title>A bit about me</Title>
        <p className="mt-2">{intro}</p>
        <ul className="mt-3 space-y-2 border-t border-[#1d1b19]/15 pt-3">
          {career.map((c) => (
            <li key={c.role}>
              <p className="text-[13px]">{c.role}</p>
              <Soft>{`${c.place.replace(", Dehradun", "")} · ${c.when}`}</Soft>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (id === "numbers") {
    return (
      <>
        <Kicker>Station 3 · Numbers</Kicker>
        <Title>Numbers that moved</Title>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
          {numbers.map((n, k) => (
            <div key={n.label}>
              <p className="[font-family:Anton,Impact,sans-serif] text-[28px] leading-none" style={{ color: k % 2 ? BLUE : PINK }}>
                {`${n.prefix ?? ""}${n.value}${n.suffix ?? ""}`}
              </p>
              <p className="mt-1 text-[12px] leading-[1.4]">{`${n.label}. ${n.note}`}</p>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (id.startsWith("work-")) {
    const k = Number(id.split("-")[1]);
    const p = projects[k];
    return (
      <>
        <Kicker>{`Station ${4 + k} · Work ${p.index}/${String(projects.length).padStart(2, "0")} · ${p.kind}`}</Kicker>
        <Title color={accent}>{p.name}</Title>
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <Soft>{p.role}</Soft>
          {p.href && <HandLink href={p.href}>visit the site</HandLink>}
        </div>
        <p className="mt-2">{p.summary}</p>
        <ul className="mt-2 space-y-1 text-[13px]">
          {p.detail.map((d) => (
            <li key={d}>— {d}</li>
          ))}
        </ul>
        <Soft className="mt-2">{p.stack.join("  ·  ")}</Soft>
      </>
    );
  }

  if (id === "side") {
    return (
      <>
        <Kicker>Station 9 · Side projects</Kicker>
        <Title>Built after hours</Title>
        <div className="mt-3 space-y-3">
          {sideProjects.map((s, k) => (
            <div key={s.name}>
              <p className="[font-family:Anton,Impact,sans-serif] text-[24px] uppercase leading-none" style={{ color: k ? BLUE : PINK }}>
                {s.name}
              </p>
              <Soft className="mt-0.5">{s.kind}</Soft>
              <p className="mt-1 text-[13px]">{s.line}</p>
              <HandLink href={s.url}>open it live</HandLink>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (id === "skills") {
    return (
      <>
        <Kicker>Station 10 · Toolbox</Kicker>
        <Title>What I reach for</Title>
        <dl className="mt-3 space-y-2">
          {stack.map((g) => (
            <div key={g.group}>
              <dt className="text-[11px] uppercase tracking-wide text-[#ff2d95]">{g.group}</dt>
              <dd className="text-[13px]">{g.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  }

  // contact
  return (
    <>
      <Kicker>Last stop · Contact</Kicker>
      <Title size="text-[28px]">Slow page? Leaky form?</Title>
      <Title color={PINK} size="text-[48px]">
        {"Let's talk."}
      </Title>
      <a href={`mailto:${profile.email}`} className="mt-3 block text-[17px] underline decoration-[#1d1b19]/30 underline-offset-4">
        {profile.email}
      </a>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        <HandLink href={profile.resume}>my résumé</HandLink>
        <HandLink href={profile.coverLetter}>cover letter</HandLink>
        {profile.linkedin && <HandLink href={profile.linkedin}>linkedin</HandLink>}
        {profile.github && <HandLink href={profile.github}>github</HandLink>}
      </div>
      <Soft className="mt-3">Designed and built by Arpit, with three.js.</Soft>
    </>
  );
}
