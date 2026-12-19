// Timer cues. Web Audio must be unlocked by a tap (iOS), so unlockAudio() runs on Start.
let ctx: AudioContext | null = null;

export function unlockAudio(): void {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!ctx && Ctor) ctx = new Ctor();
    void ctx?.resume();
  } catch {
    // No sound is fine.
  }
}

/** Two short beeps (and a buzz where the device supports it). */
export function beep(): void {
  navigator.vibrate?.(200);
  const c = ctx;
  if (!c) return;
  for (const t of [0, 0.25]) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = 880;
    const at = c.currentTime + t;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    o.connect(g).connect(c.destination);
    o.start(at);
    o.stop(at + 0.22);
  }
}
