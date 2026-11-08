/**
 * LittleMinds 8-Bit Chiptune Sound Synthesizer & Step Sequencer
 * 100% procedural Web Audio synthesis with pentatonic scale locks.
 * Zero external audio file weight (0 KB bundle bloat).
 */

// Pentatonic scale frequencies in Hz (C4, D4, E4, G4, A4, C5, D5, E5)
export const PENTATONIC_SCALE = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
} as const;

export type NoteName = keyof typeof PENTATONIC_SCALE;
export type DrumType = "kick" | "snare" | "hihat";

let audioCtx: AudioContext | null = null;
let isAudioUnlocked = false;

export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended" && isAudioUnlocked) {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Call on first pointerdown/click to satisfy browser autoplay policies (especially iOS Safari).
 */
export function unlockAudioContext(): void {
  const ctx = getAudioContext();
  if (ctx.state === "suspended") {
    ctx.resume().then(() => {
      isAudioUnlocked = true;
    }).catch(() => {});
  } else {
    isAudioUnlocked = true;
  }
}

/**
 * Synthesizes an 8-bit retro square-wave musical note with customizable envelope.
 */
export function playChiptuneNote(note: NoteName, durationSec = 0.25, volume = 0.2): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "square";
    const freq = PENTATONIC_SCALE[note] || 440;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    // Subtle 8-bit vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(6, ctx.currentTime); // 6 Hz vibrato
    lfoGain.gain.setValueAtTime(4, ctx.currentTime);
    lfo.connect(osc.frequency);
    lfo.start();

    // ADSR Envelope
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + durationSec);
    lfo.stop(ctx.currentTime + durationSec);
  } catch {
    // Ignore audio errors gracefully on uninitialized environments
  }
}

/**
 * Synthesizes retro 8-bit percussion (Kick, Snare, Hi-hat) using filtered noise and pitch drops.
 */
export function playChiptuneDrum(drum: DrumType, volume = 0.25): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") ctx.resume();

    if (drum === "kick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (drum === "snare") {
      // Noise buffer for snappy snare
      const bufferSize = ctx.sampleRate * 0.1;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1000, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume * 0.8, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } else if (drum === "hihat") {
      const bufferSize = ctx.sampleRate * 0.05;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(7000, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    }
  } catch {
    // Ignore audio errors gracefully
  }
}

/**
 * 8-step chiptune pattern player
 */
export class ChiptuneStepSequencer {
  private bpm = 120;
  private intervalId: number | null = null;
  private step = 0;
  private melodySteps: (NoteName | null)[] = ["C4", null, "E4", "G4", "A4", "G4", "E4", "D4"];
  private drumSteps: (DrumType | null)[] = ["kick", "hihat", "snare", "hihat", "kick", "hihat", "snare", "hihat"];
  private onStepCallback?: (currentStep: number) => void;

  constructor(bpm = 120) {
    this.bpm = bpm;
  }

  public setStepCallback(cb: (currentStep: number) => void) {
    this.onStepCallback = cb;
  }

  public setPattern(melody: (NoteName | null)[], drums: (DrumType | null)[]) {
    this.melodySteps = melody;
    this.drumSteps = drums;
  }

  public start() {
    this.stop();
    unlockAudioContext();
    const stepDurationMs = (60 / this.bpm / 2) * 1000; // 16th notes
    this.intervalId = window.setInterval(() => {
      const note = this.melodySteps[this.step];
      const drum = this.drumSteps[this.step];

      if (note) playChiptuneNote(note, 0.2);
      if (drum) playChiptuneDrum(drum, 0.25);

      if (this.onStepCallback) this.onStepCallback(this.step);
      this.step = (this.step + 1) % 8;
    }, stepDurationMs);
  }

  public stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.step = 0;
  }

  public isPlaying(): boolean {
    return this.intervalId !== null;
  }
}
