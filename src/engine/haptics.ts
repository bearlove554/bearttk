const patterns = { tap: 10, skill: 18, heavy: [20, 30, 28] };
let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function triggerHaptic(kind: keyof typeof patterns): void {
  if (hapticsEnabled !== true || typeof navigator === 'undefined') return;
  try {
    if (typeof navigator.vibrate === 'function') navigator.vibrate(patterns[kind]);
  } catch {
    return;
  }
}
