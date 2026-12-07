export type SoundName = 'tap' | 'pick' | 'snap' | 'complete' | 'medal' | 'hint';

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean): void {
  enabled = on;
}

/** iOS solo permite sonido tras un toque: se crea/reanuda el AudioContext en la primera interacción. */
export function unlockAudio(): void {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Sonidos sintetizados (sin ficheros de audio). */
export function playSound(name: SoundName): void {
  if (!enabled) return;
  unlockAudio();
  if (!ctx) return;
  switch (name) {
    case 'tap':
      tone(440, 0, 0.06, 'triangle', 0.08);
      break;
    case 'pick':
      tone(520, 0, 0.07, 'triangle', 0.1);
      break;
    case 'snap':
      tone(660, 0, 0.09, 'sine');
      tone(990, 0.07, 0.14, 'sine');
      break;
    case 'hint':
      tone(880, 0, 0.12, 'sine', 0.1);
      tone(1175, 0.12, 0.18, 'sine', 0.1);
      break;
    case 'complete':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.2, 'triangle'));
      [523, 659, 784].forEach((f) => tone(f, 0.55, 0.6, 'sine', 0.12));
      break;
    case 'medal':
      [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.08, 0.18, 'sine', 0.1));
      break;
  }
}
