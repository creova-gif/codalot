import { describe, expect, it, beforeEach } from "vitest";
import {
  isSoundMuted,
  setSoundMuted,
  toggleSoundMuted,
  playSnap,
  playPop,
  playBoing,
  playVictory,
  playCoin,
} from "../lib/soundFx";

describe("Web Audio Sound FX (client/lib/soundFx.ts)", () => {
  beforeEach(() => {
    setSoundMuted(false);
    if (typeof localStorage !== "undefined" && typeof localStorage.clear === "function") {
      localStorage.clear();
    }
  });

  it("defaults to sound unmuted", () => {
    expect(isSoundMuted()).toBe(false);
  });

  it("toggles sound muted state correctly", () => {
    const next = toggleSoundMuted();
    expect(next).toBe(true);
    expect(isSoundMuted()).toBe(true);

    const reverted = toggleSoundMuted();
    expect(reverted).toBe(false);
    expect(isSoundMuted()).toBe(false);
  });

  it("allows setting sound muted explicitly", () => {
    setSoundMuted(true);
    expect(isSoundMuted()).toBe(true);

    setSoundMuted(false);
    expect(isSoundMuted()).toBe(false);
  });

  it("sound functions safely execute without errors even in non-browser environment", () => {
    expect(() => playSnap()).not.toThrow();
    expect(() => playPop()).not.toThrow();
    expect(() => playBoing()).not.toThrow();
    expect(() => playVictory()).not.toThrow();
    expect(() => playCoin()).not.toThrow();
  });
});
