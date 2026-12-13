"use client";

import { ride } from "@/components/train/stations";

/**
 * Background sound, composed in code with the Web Audio API (no audio files):
 *  - a soft pad of slow, warm chords with a gentle plucked melody now and then
 *  - steam "chuffs" whose rate and volume follow the train's speed
 *  - a two-tone whistle when the train pulls into a station
 *  - the odd bird chirp
 * Browsers only allow audio after a click or key press, so start() is called then.
 */

// Cmaj9 → Am9 → Fmaj7(#11) → G6, as frequencies (Hz)
const CHORDS = [
  [130.81, 196.0, 246.94, 293.66, 329.63],
  [110.0, 164.81, 196.0, 261.63, 329.63],
  [87.31, 174.61, 220.0, 261.63, 329.63],
  [98.0, 146.83, 196.0, 246.94, 329.63],
];
// C major pentatonic, two octaves up, for the melody
const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private reverb!: ConvolverNode;
  private noise!: AudioBuffer;
  private timers: number[] = [];
  private raf = 0;
  private chord = 0;
  private chuffClock = 0;
  private lastTime = 0;
  private wasMoving = false;
  private stillFor = 0;

  get running() {
    return !!this.ctx && this.ctx.state === "running";
  }

  start() {
    if (this.ctx) {
      if (this.running) return;
      // blocked until now: once the browser lets it run, fade in and start the music
      void this.ctx.resume().then(() => {
        if (!this.running) return;
        this.fadeTo(0.55, 1.5);
        this.playChord();
      });
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // a soft reverb from a decaying noise burst
    this.reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 3.2;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.reverb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.reverb.connect(wet).connect(this.master);

    this.music = ctx.createGain();
    this.music.gain.value = 0.32;
    this.music.connect(this.master);
    this.music.connect(this.reverb);

    this.sfx = ctx.createGain();
    this.sfx.gain.value = 0.5;
    this.sfx.connect(this.master);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    this.fadeTo(0.55, 2.5);
    // music is only scheduled while the browser lets audio run (nothing queues up while blocked)
    if (this.running) this.playChord();
    this.timers.push(window.setInterval(() => this.running && this.playChord(), 7000));
    this.timers.push(window.setInterval(() => this.running && Math.random() < 0.55 && this.pluck(), 1700));
    this.timers.push(window.setInterval(() => this.running && Math.random() < 0.35 && this.bird(), 5200));
    this.lastTime = performance.now();
    const loop = (t: number) => {
      this.tick((t - this.lastTime) / 1000);
      this.lastTime = t;
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private fadeTo(v: number, seconds: number) {
    if (!this.ctx) return;
    const g = this.master.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setValueAtTime(g.value, this.ctx.currentTime);
    g.linearRampToValueAtTime(v, this.ctx.currentTime + seconds);
  }

  /** A slow, warm chord: detuned triangle waves through a soft low-pass, long swell in and out. */
  private playChord() {
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const notes = CHORDS[this.chord % CHORDS.length];
    this.chord++;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.Q.value = 0.4;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(0.16, now + 2.5);
    env.gain.setValueAtTime(0.16, now + 5);
    env.gain.linearRampToValueAtTime(0, now + 8.5);
    filter.connect(env).connect(this.music);
    for (const f of notes) {
      for (const detune of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = f;
        o.detune.value = detune;
        o.connect(filter);
        o.start(now);
        o.stop(now + 8.6);
      }
    }
  }

  /** A soft plucked note from the pentatonic scale. */
  private pluck() {
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = MELODY[Math.floor(Math.random() * MELODY.length)];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    o.connect(g).connect(this.music);
    o.start(now);
    o.stop(now + 1.7);
  }

  /** A quick bird chirp: two or three fast upward sweeps. */
  private bird() {
    const ctx = this.ctx!;
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      const t = ctx.currentTime + i * 0.13;
      const o = ctx.createOscillator();
      o.type = "sine";
      const base = 2600 + Math.random() * 900;
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.07);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.03, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g).connect(this.sfx);
      o.start(t);
      o.stop(t + 0.12);
    }
  }

  /** One steam chuff: a short burst of filtered noise. */
  private chuff(volume: number) {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 700 + Math.random() * 300;
    bp.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    src.connect(bp).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 0.25);
  }

  /** A two-tone steam whistle. */
  private whistle() {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.08);
    g.gain.setValueAtTime(0.07, t + 0.75);
    g.gain.linearRampToValueAtTime(0, t + 1.0);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 1.2;
    g.connect(bp).connect(this.sfx);
    g.connect(this.reverb);
    for (const f of [587.33, 739.99]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.connect(g);
      o.start(t);
      o.stop(t + 1.05);
    }
  }

  /** Follow the train: chuffs while it moves, a whistle once it settles at a station. */
  private tick(dt: number) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const speed = Math.abs(ride.v); // stations per second
    const moving = speed > 0.04;
    if (moving) {
      this.stillFor = 0;
      this.wasMoving = true;
      // four chuffs per wheel turn; faster train, faster chuffs
      this.chuffClock += dt * (2 + Math.min(speed, 0.9) * 9);
      if (this.chuffClock >= 1) {
        this.chuffClock = 0;
        this.chuff(0.05 + Math.min(0.12, speed * 0.25));
      }
    } else {
      this.stillFor += dt;
      if (this.wasMoving && this.stillFor > 0.25) {
        this.wasMoving = false;
        this.whistle();
      }
    }
  }
}

export const sound = new SoundEngine();
