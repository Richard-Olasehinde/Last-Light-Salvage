import { audio } from "./buses";

/**
 * Zero-quota audio: every cue is synthesized with WebAudio on top of the
 * existing mute/bus architecture (docs/05 rule — no generated audio files
 * today; file-based Flow cues can layer in later through the same buses).
 * Nothing here ever throws: browsers may block AudioContext until the
 * first gesture, and QA runs headless.
 */
export type SfxName =
  | "ui"
  | "error"
  | "fire"
  | "enemy-fire"
  | "hit"
  | "kill"
  | "emp"
  | "frag"
  | "barrier"
  | "dash"
  | "pickup"
  | "component"
  | "ready"
  | "extract-start"
  | "extract-complete"
  | "hurt"
  | "warning"
  | "defeat"
  | "wave"
  | "spawn"
  | "purchase";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicNodes: { stop: () => void } | null = null;
let musicWanted = false;
let unlocked = false;
let pulseTimer: ReturnType<typeof setInterval> | undefined;

function applyGains(): void {
  if (!ctx || !master || !musicGain || !sfxGain) return;
  const now = ctx.currentTime;
  master.gain.setTargetAtTime(audio.muted() ? 0 : 1, now, 0.02);
  musicGain.gain.setTargetAtTime(audio.musicMuted() ? 0 : 0.9, now, 0.05);
  sfxGain.gain.setTargetAtTime(audio.soundMuted() ? 0 : 0.9, now, 0.02);
}
function ensure(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = audio.muted() ? 0 : 1;
      musicGain = ctx.createGain();
      musicGain.gain.value = audio.musicMuted() ? 0 : 0.9;
      sfxGain = ctx.createGain();
      sfxGain.gain.value = audio.soundMuted() ? 0 : 0.9;
      musicGain.connect(master);
      sfxGain.connect(master);
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    applyGains();
    return ctx;
  } catch {
    return null;
  }
}
/** Call from the first user gesture; safe to call repeatedly. */
export function unlockAudio(): void {
  if (unlocked) {
    applyGains();
    if (musicWanted) startMusic();
    return;
  }
  unlocked = true;
  const c = ensure();
  if (c && musicWanted) startMusic();
}
/** Re-apply mute state (settings toggles, platform/ad reasons). */
export function syncAudio(): void {
  applyGains();
  if (musicWanted) startMusic();
}

function tone(
  c: AudioContext,
  freq: number,
  dur: number,
  type: OscillatorType,
  gain: number,
  slideTo?: number,
  delay = 0,
  dest?: GainNode,
): void {
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo !== undefined)
    o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dest ?? sfxGain!);
  o.start(t);
  o.stop(t + dur + 0.03);
}
function noise(
  c: AudioContext,
  dur: number,
  freq: number,
  gain: number,
  type: BiquadFilterType = "bandpass",
  delay = 0,
  sweepTo?: number,
): void {
  const t = c.currentTime + delay;
  const frames = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (sweepTo !== undefined)
    f.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), t + dur);
  f.Q.value = 1.1;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(sfxGain!);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export function playSfx(name: SfxName): void {
  try {
    if (audio.soundMuted()) return;
    const c = ensure();
    if (!c || !sfxGain) return;
    switch (name) {
      case "ui":
        tone(c, 1180, 0.05, "sine", 0.1);
        break;
      case "error":
        tone(c, 220, 0.12, "square", 0.08, 170);
        break;
      case "fire":
        tone(c, 240, 0.07, "square", 0.09, 120);
        noise(c, 0.05, 2400, 0.05, "highpass");
        break;
      case "enemy-fire":
        tone(c, 160, 0.09, "sawtooth", 0.06, 90);
        break;
      case "hit":
        noise(c, 0.07, 2100, 0.12, "bandpass");
        break;
      case "kill":
        tone(c, 150, 0.24, "sine", 0.16, 55);
        noise(c, 0.18, 900, 0.12, "lowpass");
        break;
      case "emp":
        tone(c, 640, 0.45, "sawtooth", 0.12, 70);
        noise(c, 0.35, 1600, 0.08, "bandpass", 0, 200);
        break;
      case "frag":
        tone(c, 320, 0.1, "square", 0.1, 90);
        noise(c, 0.3, 500, 0.16, "lowpass", 0.05);
        break;
      case "barrier":
        tone(c, 300, 0.35, "triangle", 0.12, 720);
        break;
      case "dash":
        noise(c, 0.18, 500, 0.1, "bandpass", 0, 1500);
        break;
      case "pickup":
        tone(c, 660, 0.09, "sine", 0.12);
        tone(c, 990, 0.1, "sine", 0.1, undefined, 0.07);
        break;
      case "component":
        tone(c, 740, 0.1, "sine", 0.12);
        tone(c, 1110, 0.12, "sine", 0.11, undefined, 0.08);
        tone(c, 1480, 0.14, "sine", 0.1, undefined, 0.16);
        break;
      case "ready":
        tone(c, 523, 0.14, "triangle", 0.12);
        tone(c, 784, 0.2, "triangle", 0.12, undefined, 0.12);
        break;
      case "extract-start":
        tone(c, 440, 0.16, "triangle", 0.12);
        break;
      case "extract-complete":
        tone(c, 523, 0.5, "triangle", 0.13);
        tone(c, 659, 0.5, "triangle", 0.11, undefined, 0.06);
        tone(c, 784, 0.6, "triangle", 0.11, undefined, 0.12);
        break;
      case "hurt":
        tone(c, 110, 0.16, "sawtooth", 0.15, 60);
        noise(c, 0.12, 700, 0.1, "lowpass");
        break;
      case "warning":
        tone(c, 880, 0.09, "square", 0.1);
        tone(c, 880, 0.09, "square", 0.1, undefined, 0.16);
        break;
      case "defeat":
        tone(c, 220, 0.9, "sawtooth", 0.14, 50);
        noise(c, 0.6, 300, 0.1, "lowpass", 0.1);
        break;
      case "wave":
        tone(c, 330, 0.16, "square", 0.1, 495);
        tone(c, 495, 0.22, "square", 0.1, 660, 0.14);
        break;
      case "spawn":
        noise(c, 0.2, 300, 0.1, "lowpass", 0, 900);
        break;
      case "purchase":
        tone(c, 440, 0.1, "triangle", 0.12);
        tone(c, 554, 0.1, "triangle", 0.12, undefined, 0.09);
        tone(c, 659, 0.18, "triangle", 0.12, undefined, 0.18);
        break;
    }
  } catch {
    /* audio must never break gameplay */
  }
}

/** Ambient score: low drone + slow pulse; runs while music is wanted. */
export function startMusic(): void {
  try {
    if (musicNodes || audio.musicMuted()) return;
    const c = ensure();
    if (!c || !musicGain) return;
    const bus = c.createGain();
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(0.05, c.currentTime, 1.2);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 260;
    lp.Q.value = 0.7;
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.06;
    lfoGain.gain.value = 70;
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);
    lfo.start();
    const oscs: OscillatorNode[] = [];
    for (const [f, det] of [
      [55, -6],
      [55, 7],
      [110.5, 3],
      [82.5, -4],
    ] as const) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.detune.value = det;
      o.connect(lp);
      o.start();
      oscs.push(o);
    }
    lp.connect(bus);
    bus.connect(musicGain);
    // Sparse heartbeat pulse keeps the drone alive without a sequencer.
    pulseTimer = setInterval(() => {
      try {
        if (!ctx || audio.musicMuted() || !musicWanted || !musicGain) return;
        tone(ctx, 49, 0.5, "sine", 0.5, 40, 0, musicGain);
      } catch {
        /* ignore */
      }
    }, 2400);
    musicNodes = {
      stop: () => {
        try {
          if (pulseTimer) clearInterval(pulseTimer);
          const t = c.currentTime;
          bus.gain.setTargetAtTime(0, t, 0.4);
          setTimeout(() => {
            for (const o of oscs) try { o.stop(); } catch { /* ok */ }
            try { lfo.stop(); } catch { /* ok */ }
          }, 1400);
        } catch {
          /* ignore */
        }
      },
    };
  } catch {
    /* ignore */
  }
}
export function stopMusic(): void {
  try {
    musicWanted = false;
    musicNodes?.stop();
    musicNodes = null;
    if (pulseTimer) clearInterval(pulseTimer);
  } catch {
    /* ignore */
  }
}
export function setMusicWanted(wanted: boolean): void {
  musicWanted = wanted;
  if (wanted) {
    if (unlocked) startMusic();
  } else stopMusic();
}

// Wire bus changes into the live graph (mute toggles, platform/ad reasons).
audio.onChange = () => {
  applyGains();
  if (musicWanted && unlocked) startMusic();
};
let gesturesBound = false;
/** Bind once from app boot: first gesture unlocks the AudioContext. */
export function bindAudioGestures(): void {
  if (gesturesBound) return;
  gesturesBound = true;
  const unlock = () => unlockAudio();
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock);
}
