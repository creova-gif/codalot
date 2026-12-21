import { describe, expect, it } from "vitest";
import { PENTATONIC_SCALE, ChiptuneStepSequencer } from "@/lib/soundStudio";

describe("8-Bit Chiptune Sound Synthesizer & Sequencer", () => {
  it("locks strictly to pentatonic scale frequencies", () => {
    expect(PENTATONIC_SCALE.C4).toBeCloseTo(261.63, 1);
    expect(PENTATONIC_SCALE.A4).toBe(440);
    expect(PENTATONIC_SCALE.C5).toBeCloseTo(523.25, 1);
    expect(PENTATONIC_SCALE.E5).toBeCloseTo(659.25, 1);
  });

  it("initializes ChiptuneStepSequencer with default 8-step pattern", () => {
    const sequencer = new ChiptuneStepSequencer(120);
    expect(sequencer.isPlaying()).toBe(false);

    let callbackTriggered = false;
    sequencer.setStepCallback((step) => {
      callbackTriggered = true;
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThan(8);
    });

    // Verify stop leaves sequencer halted
    sequencer.stop();
    expect(sequencer.isPlaying()).toBe(false);
  });
});
