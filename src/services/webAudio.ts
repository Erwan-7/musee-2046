// Pure Web Audio API synthesizer — 0 Ko audio assets (Red Bull + CGI Casino bonus)
export type CasinoSound = 'chip' | 'card' | 'spin' | 'win' | 'bluff' | 'jackpot';

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedContext || sharedContext.state === 'closed') {
    sharedContext = new AudioCtx();
  }
  if (sharedContext.state === 'suspended') {
    void sharedContext.resume();
  }
  return sharedContext;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCasinoSound(sound: CasinoSound, muted = false): boolean {
  if (muted) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  switch (sound) {
    case 'chip':
      playTone(ctx, 1320, 0, 0.07, 'sine', 0.07);
      playTone(ctx, 1760, 0.04, 0.06, 'triangle', 0.05);
      return true;
    case 'card':
      playTone(ctx, 420, 0, 0.05, 'square', 0.04);
      playTone(ctx, 640, 0.03, 0.05, 'triangle', 0.04);
      return true;
    case 'spin':
      for (let i = 0; i < 6; i += 1) {
        playTone(ctx, 320 + i * 75, i * 0.06, 0.05, 'triangle', 0.05);
      }
      return true;
    case 'win':
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.08);
      playTone(ctx, 659.25, 0.1, 0.12, 'triangle', 0.08);
      playTone(ctx, 783.99, 0.2, 0.2, 'triangle', 0.09);
      return true;
    case 'bluff':
      playTone(ctx, 260, 0, 0.14, 'sawtooth', 0.05);
      playTone(ctx, 195, 0.12, 0.2, 'sawtooth', 0.05);
      return true;
    case 'jackpot': {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        playTone(ctx, n, idx * 0.08, 0.16, 'triangle', 0.09);
      });
      return true;
    }
  }
}

export function closeAudioContext(): void {
  if (sharedContext && sharedContext.state !== 'closed') {
    void sharedContext.close();
  }
  sharedContext = null;
}
