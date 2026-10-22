import { describe, expect, it } from "vitest";
import { injectLoopGuard } from "../lib/loopGuard";

describe("Blockly Loop Guard (client/lib/loopGuard.ts)", () => {
  it("allows normal loops that finish within iteration limit", () => {
    const rawCode = `
      let count = 0;
      for (let i = 0; i < 10; i++) {
        count += 1;
      }
    `;
    const guarded = injectLoopGuard(rawCode, 100);
    const fn = new Function(`${guarded} return count;`);
    expect(fn()).toBe(10);
  });

  it("throws LOOP_TIMEOUT when a while loop exceeds 5,000 operations", () => {
    const rawCode = `
      let x = 0;
      while (true) {
        x++;
      }
    `;
    const guarded = injectLoopGuard(rawCode, 5000);
    const fn = new Function(guarded);
    expect(() => fn()).toThrow("LOOP_TIMEOUT");
  });

  it("safely handles nested loops without false-positive triggers", () => {
    const rawCode = `
      let sum = 0;
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
          sum++;
        }
      }
    `;
    const guarded = injectLoopGuard(rawCode, 5000);
    const fn = new Function(`${guarded} return sum;`);
    expect(fn()).toBe(25);
  });
});
