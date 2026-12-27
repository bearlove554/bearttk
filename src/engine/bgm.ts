const chapters = ['oldtown', 'harbor', 'refinery', 'dam'];
export const BGM_MODES = [
  ['auto', '跟随章节'], [0, '老城夜幕'], [1, '港口暴雨'], [2, '熔炉重工'], [3, '极寒水坝'],
] as const;
export type BgmTrackMode = typeof BGM_MODES[number][0];

export function resolveBgmTrack(chapter: number, mode: BgmTrackMode = 'auto') {
  return chapters[mode === 'auto' ? chapter - 1 : mode];
}

const gestures = ['pointerdown', 'touchend', 'keydown'];
let current: { track: string; player: HTMLAudioElement; volume: number } | undefined;
let outgoing: HTMLAudioElement | undefined;
let fadeFrame = 0;
let attempt = 0;

function finishFade() {
  cancelAnimationFrame(fadeFrame);
  fadeFrame = 0;
  outgoing?.pause();
  outgoing = undefined;
  if (current) current.player.volume = current.volume;
}

function crossfade() {
  if (!current || (!outgoing && current.player.volume === current.volume)) return;
  const start = performance.now();
  const from = outgoing?.volume ?? 0;
  const tick = (now: number) => {
    if (!current) return;
    const progress = Math.min(1, Math.max(0, (now - start) / 650));
    if (outgoing) outgoing.volume = from * (1 - progress);
    current.player.volume = current.volume * progress;
    if (progress < 1) fadeFrame = requestAnimationFrame(tick);
    else finishFade();
  };
  fadeFrame = requestAnimationFrame(tick);
}

function clearRetry() {
  for (const event of gestures) window.removeEventListener(event, play, true);
}

async function play() {
  if (!current || document.hidden) return;
  clearRetry();
  const request = ++attempt;
  try {
    await current.player.play();
    if (request === attempt) crossfade();
  } catch (error) {
    if (request !== attempt) return;
    finishFade();
    if ((error as DOMException)?.name === 'NotSupportedError') return;
    for (const event of gestures) window.addEventListener(event, play, true);
  }
}

function onVisibilityChange() {
  if (document.hidden) {
    attempt++;
    clearRetry();
    finishFade();
    current?.player.pause();
  } else if (current?.player.paused) {
    void play();
  }
}

export function stopBgm(): void {
  if (!current) return;
  attempt++;
  finishFade();
  clearRetry();
  document.removeEventListener('visibilitychange', onVisibilityChange);
  current.player.pause();
  current = undefined;
}

export function syncBgm(chapter: number, enabled: boolean, volume: number, mode: BgmTrackMode = 'auto'): void {
  const track = resolveBgmTrack(chapter, mode);
  if (!enabled || !track || typeof Audio === 'undefined' || typeof document === 'undefined') {
    stopBgm();
    return;
  }
  const gain = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (current?.track === track) {
    if (current.volume === gain) return;
    current.volume = gain;
    if (!fadeFrame && !outgoing) current.player.volume = gain;
    return;
  }
  try {
    const player = new Audio(`${import.meta.env.BASE_URL}assets/ash/bgm/bgm_${track}.mp3`);
    finishFade();
    if (current && !current.player.paused) outgoing = current.player;
    player.loop = true;
    player.volume = 0;
    current = { track, player, volume: gain };
    document.addEventListener('visibilitychange', onVisibilityChange);
    void play();
  } catch {
    stopBgm();
  }
}
