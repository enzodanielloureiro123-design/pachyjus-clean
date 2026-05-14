// Som de feedback usando Web Audio API (sem arquivos externos).
// "Ding" suave de duas notas para acertos.
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = (window.AudioContext || (window as any).webkitAudioContext) as
      | typeof AudioContext
      | undefined;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

function tone(freq: number, start: number, dur: number, gain = 0.18) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.02);
}

export function playDing() {
  // Ré–Lá agudos, gratificante.
  tone(880, 0, 0.18);
  tone(1320, 0.08, 0.22);
}

export function playSoft() {
  // Nota intermediária, "quase lá".
  tone(660, 0, 0.14, 0.14);
}

export function playFail() {
  // Dois tons descendentes.
  tone(220, 0, 0.16, 0.14);
  tone(165, 0.12, 0.22, 0.12);
}
