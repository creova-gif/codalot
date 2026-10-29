import { describe, expect, it } from "vitest";

describe("Parent & Kid Co-Pilot Mode (Architect & Lead Coder)", () => {
  interface CoPilotItem {
    id: string;
    x: number;
    y: number;
    type: "star" | "obstacle" | "flag";
    collected?: boolean;
  }

  function simulateCoPilotRun(
    steps: Array<{ x: number; y: number }>,
    items: CoPilotItem[]
  ) {
    let currentItems = items.map((i) => ({ ...i, collected: false }));
    let hitObstacle = false;

    for (const pos of steps) {
      // 1. Check obstacle
      const obstacle = currentItems.find(
        (i) => i.type === "obstacle" && i.x === pos.x && i.y === pos.y
      );
      if (obstacle) {
        hitObstacle = true;
        break;
      }

      // 2. Check star
      currentItems = currentItems.map((i) => {
        if (i.type === "star" && !i.collected && i.x === pos.x && i.y === pos.y) {
          return { ...i, collected: true };
        }
        return i;
      });
    }

    const lastPos = steps[steps.length - 1];
    const flag = currentItems.find((i) => i.type === "flag");
    const reachedFlag = flag ? flag.x === lastPos.x && flag.y === lastPos.y : true;
    const allStarsCollected = currentItems.filter((i) => i.type === "star").every((i) => i.collected);

    return {
      hitObstacle,
      allStarsCollected,
      reachedFlag,
      success: !hitObstacle && allStarsCollected && reachedFlag,
      collectedCount: currentItems.filter((i) => i.type === "star" && i.collected).length,
    };
  }

  it("detects obstacle collision and fails run safely", () => {
    const items: CoPilotItem[] = [
      { id: "1", x: 1, y: 1, type: "star" },
      { id: "2", x: 2, y: 1, type: "obstacle" },
      { id: "3", x: 3, y: 1, type: "flag" },
    ];

    const path = [
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 }, // Steps on obstacle!
    ];

    const result = simulateCoPilotRun(path, items);
    expect(result.hitObstacle).toBe(true);
    expect(result.success).toBe(false);
  });

  it("completes family challenge when all stars are collected and flag is reached", () => {
    const items: CoPilotItem[] = [
      { id: "1", x: 1, y: 1, type: "star" },
      { id: "2", x: 2, y: 0, type: "star" },
      { id: "3", x: 3, y: 0, type: "flag" },
    ];

    const path = [
      { x: 0, y: 1 },
      { x: 1, y: 1 }, // Collects star 1
      { x: 2, y: 0 }, // Collects star 2
      { x: 3, y: 0 }, // Reaches flag
    ];

    const result = simulateCoPilotRun(path, items);
    expect(result.hitObstacle).toBe(false);
    expect(result.allStarsCollected).toBe(true);
    expect(result.reachedFlag).toBe(true);
    expect(result.success).toBe(true);
    expect(result.collectedCount).toBe(2);
  });
});
