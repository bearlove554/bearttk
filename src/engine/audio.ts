type Tone = [wave: OscillatorType, fromHz: number, toHz: number, duration: number, peak: number, delay?: number];
type Cue = { cooldown: number; tones: Tone[]; sample?: [name: string, gain: number] };

const anvil: Cue = { cooldown: 0.15, sample: ['anvil', 0.55], tones: [
  ['triangle', 310, 110, 0.09, 0.12],
  ['sine', 840, 1280, 0.25, 0.09, 0.05],
] };

const cues = {
  rifle: { cooldown: 0.095, sample: ['blade_rapid', 0.16], tones: [
    ['square', 1250, 240, 0.025, 0.035],
    ['triangle', 420, 115, 0.07, 0.055],
  ] },
  shotgun: { cooldown: 0.14, tones: [
    ['sawtooth', 850, 90, 0.09, 0.055],
    ['square', 510, 65, 0.11, 0.035, 0.008],
    ['triangle', 180, 48, 0.2, 0.1, 0.015],
  ] },
  rocket: { cooldown: 0.2, tones: [
    ['triangle', 120, 55, 0.14, 0.09],
    ['sawtooth', 75, 560, 0.38, 0.065, 0.03],
  ] },
  crit: { cooldown: 0.16, sample: ['blade_rapid', 0.42], tones: [['sine', 2100, 260, 0.16, 0.07]] },
  frost: { cooldown: 0.45, sample: ['blizzard', 0.22], tones: [['sine', 1600, 600, 0.28, 0.06]] },
  sniper: { cooldown: 0.18, tones: [
    ['square', 1800, 120, 0.04, 0.045],
    ['triangle', 340, 55, 0.22, 0.1],
  ] },
  hit: { cooldown: 0.055, tones: [['square', 190, 75, 0.055, 0.04]] },
  death: { cooldown: 0.22, sample: ['body_fall_big', 0.24], tones: [['triangle', 155, 38, 0.18, 0.08]] },
  block: { cooldown: 0.14, sample: ['block', 0.38], tones: [['square', 220, 70, 0.18, 0.08]] },
  wall: anvil,
  anvil,
  boom: { cooldown: 0.12, tones: [
    ['sawtooth', 160, 40, 0.16, 0.07],
    ['sine', 95, 32, 0.32, 0.12],
  ] },
  coin: { cooldown: 0.08, tones: [
    ['sine', 1319, 1319, 0.065, 0.06],
    ['sine', 1760, 1760, 0.15, 0.055, 0.045],
  ] },
  boss: { cooldown: 0.9, tones: [
    ['sawtooth', 90, 150, 0.35, 0.08],
    ['sawtooth', 90, 150, 0.45, 0.08, 0.32],
  ] },
  level: { cooldown: 0.35, tones: [
    ['sine', 523, 523, 0.15, 0.09],
    ['sine', 659, 659, 0.15, 0.09, 0.07],
    ['sine', 784, 784, 0.24, 0.1, 0.14],
  ] },
  ult: { cooldown: 0.4, tones: [
    ['sawtooth', 220, 880, 0.22, 0.08],
    ['triangle', 880, 70, 0.36, 0.14, 0.18],
  ] },
  missile: { cooldown: 0.4, tones: [
    ['sawtooth', 160, 920, 0.25, 0.08],
    ['sine', 180, 36, 0.45, 0.16, 0.2],
  ] },
  lightning: { cooldown: 0.4, sample: ['arc', 0.55], tones: [['sawtooth', 1800, 55, 0.35, 0.1]] },
  barrage: { cooldown: 0.5, sample: ['arrow_rain', 0.5], tones: [
    ['sawtooth', 240, 45, 0.2, 0.08],
    ['sawtooth', 180, 40, 0.22, 0.08, 0.12],
    ['sine', 110, 32, 0.35, 0.13, 0.24],
  ] },
} satisfies Record<string, Cue>;

export type SfxKind = keyof typeof cues;
const nextPlay = new Map<SfxKind, number>();
const samples = new Map<string, Promise<AudioBuffer | null>>();
let audio: { ctx: AudioContext; master: GainNode } | undefined;
let resumePending = false;
let volume = 1;
let muted = false;

const updateMaster = (): void => {
  if (audio) audio.master.gain.value = muted ? 0 : volume;
};

export const setSfxVolume = (value: number): void => {
  volume = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  updateMaster();
};

export const setSfxMuted = (value: boolean): void => {
  muted = value;
  updateMaster();
};

async function loadSample(ctx: AudioContext, name: string) {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}assets/ash/sfx/${name}.mp3`);
    if (!response.ok) return null;
    return await ctx.decodeAudioData(await response.arrayBuffer());
  } catch {
    return null;
  }
}

const resumeOnGesture = (ctx: AudioContext, kind: SfxKind): void => {
  if (resumePending) return;
  resumePending = true;
  const active = window.navigator.userActivation?.isActive;
  const listeners = new AbortController();
  const resume = async (): Promise<void> => {
    listeners.abort();
    try {
      await ctx.resume();
      if (active && ctx.state === 'running') playSfx(kind);
    } catch {
      return;
    } finally {
      resumePending = false;
    }
  };
  if (active) {
    void resume();
    return;
  }
  for (const event of ['pointerdown', 'touchend', 'keydown']) {
    window.addEventListener(event, resume, { capture: true, signal: listeners.signal });
  }
};

export const playSfx = (kind: SfxKind): void => {
  if (muted || volume === 0 || typeof window === 'undefined' || typeof document === 'undefined' || document.hidden) return;
  if (!audio || audio.ctx.state === 'closed') {
    const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 6;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.15;
      master.connect(compressor);
      compressor.connect(ctx.destination);
      audio = { ctx, master };
      nextPlay.clear();
      updateMaster();
    } catch {
      return;
    }
  }

  const { ctx, master } = audio;
  if (ctx.state === 'suspended') {
    resumeOnGesture(ctx, kind);
    return;
  }
  const now = ctx.currentTime;
  if (now < (nextPlay.get(kind) ?? 0)) return;
  const cue: Cue = cues[kind];
  nextPlay.set(kind, now + cue.cooldown);
  void playCue(ctx, master, kind, cue, now).catch(() => {});
};

async function playCue(ctx: AudioContext, master: GainNode, kind: SfxKind, cue: Cue, requestedAt: number) {
  if (cue.sample) {
    const [name, gain] = cue.sample;
    if (!samples.has(name)) samples.set(name, loadSample(ctx, name));
    const buffer = await samples.get(name);
    if (muted || !volume || document.hidden || ctx.state !== 'running' || audio?.ctx !== ctx) return;
    if (nextPlay.get(kind) !== requestedAt + cue.cooldown || ctx.currentTime - requestedAt > 0.3) return;
    if (buffer) {
      const source = ctx.createBufferSource();
      const level = ctx.createGain();
      level.gain.value = gain;
      source.buffer = buffer;
      source.connect(level);
      level.connect(master);
      source.start();
      return;
    }
  }

  const now = ctx.currentTime;
  for (const [wave, fromHz, toHz, duration, peak, delay = 0] of cue.tones) {
    const start = now + delay;
    const end = start + duration;
    const osc = ctx.createOscillator();
    const envelope = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(fromHz, start);
    osc.frequency.exponentialRampToValueAtTime(toHz, end);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(peak, start + 0.003);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(envelope);
    envelope.connect(master);
    osc.start(start);
    osc.stop(end);
  }
}
