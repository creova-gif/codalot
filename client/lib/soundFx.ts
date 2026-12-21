/**
 * LittleMinds Tactile Web Audio Synthesizer
 * 
 * Zero external audio files or network requests.
 * Uses Web Audio API to synthesize responsive, playful sound effects for kids.
 */

let audioCtx: AudioContext | null = null;
const STORAGE_KEY = "littleminds_sound_muted";
let memoryMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  if (typeof localStorage !== "undefined" && typeof localStorage.getItem === "function") {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val !== null) return val === "true";
    } catch {}
  }
  return memoryMuted;
}

export function setSoundMuted(muted: boolean): void {
  memoryMuted = muted;
  if (typeof localStorage !== "undefined" && typeof localStorage.setItem === "function") {
    try {
      localStorage.setItem(STORAGE_KEY, muted ? "true" : "false");
    } catch {}
  }
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  return next;
}

/**
 * Snappy block snap / button click sound
 */
export function playSnap(): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(700, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.045);
  } catch {
    // Audio synthesis failure should never crash the UI
  }
}

/**
 * Bubble pop for icon selection
 */
export function playPop(): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  } catch {}
}

/**
 * Star collect / coin chime
 */
export function playCoin(): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.07); // E6

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  } catch {}
}

/**
 * Playful cartoon spring boing on loop errors or wrong gate answers
 */
export function playBoing(): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.27);
  } catch {}
}

/**
 * Uplifting 4-note victory chime (C5, E5, G5, C6) when code runs or mission passes
 */
export function playVictory(): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const startTime = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const noteStart = startTime + idx * 0.07;
      const duration = 0.22;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, noteStart);

      gain.gain.setValueAtTime(0.2, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(noteStart);
      osc.stop(noteStart + duration + 0.02);
    });
  } catch {}
}

const NOTE_FREQS: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.00,
  A4: 440.00,
  B4: 493.88,
  C5: 523.25,
};

/**
 * Play sound effect by name (used by Blockly ms_play_sound block)
 */
export function playNamedSound(name: string): void {
  switch (name) {
    case "snap":
      playSnap();
      break;
    case "pop":
      playPop();
      break;
    case "coin":
    case "star":
      playCoin();
      break;
    case "boing":
      playBoing();
      break;
    case "chime":
    case "victory":
      playVictory();
      break;
    default:
      playPop();
  }
}

/**
 * Play custom musical note (used by Blockly ms_play_tone block)
 */
export function playTone(note: string, duration = 0.25): void {
  if (isSoundMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const freq = NOTE_FREQS[note.toUpperCase()] || 440;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {}
}

let campfireTimer: any = null;

/**
 * Procedural Web Audio Campfire Wind-Down Sound
 * Generates cozy gentle crackles and soft ambient hiss without external audio files.
 */
export function playCampfireCrackle(): () => void {
  if (isSoundMuted()) return () => {};
  try {
    const ctx = getAudioContext();
    if (!ctx) return () => {};

    // Generate 1-second white noise buffer
    const bufferSize = ctx.sampleRate * 1;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter to warm low-frequency hiss
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.04, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    whiteNoise.start();

    // Occasional gentle wood pop bursts
    campfireTimer = setInterval(() => {
      if (isSoundMuted() || !ctx || ctx.state === "suspended") return;
      try {
        const now = ctx.currentTime;
        const popOsc = ctx.createOscillator();
        const popGain = ctx.createGain();

        popOsc.type = "triangle";
        popOsc.frequency.setValueAtTime(140 + Math.random() * 120, now);
        popOsc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

        popGain.gain.setValueAtTime(0.08 + Math.random() * 0.07, now);
        popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        popOsc.connect(popGain);
        popGain.connect(ctx.destination);
        popOsc.start(now);
        popOsc.stop(now + 0.09);
      } catch {}
    }, 450 + Math.random() * 300);

    return () => {
      if (campfireTimer) {
        clearInterval(campfireTimer);
        campfireTimer = null;
      }
      try {
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        setTimeout(() => whiteNoise.stop(), 350);
      } catch {}
    };
  } catch {
    return () => {};
  }
}


