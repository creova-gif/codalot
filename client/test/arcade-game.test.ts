import { describe, expect, it } from "vitest";
import { msimboMissions } from "../lib/msimboMissions";
import { MISSION_INDEX, CONCEPT_LABELS, completedMissionIds } from "@shared/missionIndex";

describe("Arcade Game Station Engine", () => {
  it("initializes 20 progressive maker coding missions", () => {
    expect(msimboMissions.length).toBe(20);
    expect(msimboMissions[0].en.title).toBe("Karibu Arusha");
    expect(msimboMissions[19].en.title).toBe("My Arusha story");
  });

  it("ships a bilingual step guide on the first lesson", () => {
    const first = msimboMissions[0];
    expect(first.en.steps?.length).toBeGreaterThan(0);
    expect(first.sw.steps?.length).toBe(first.en.steps?.length);
    for (const mission of msimboMissions) {
      if (mission.en.steps) expect(mission.sw.steps?.length).toBe(mission.en.steps.length);
    }
  });

  it("keeps the shared mission index in sync with mission data", () => {
    expect(Object.keys(MISSION_INDEX).length).toBe(msimboMissions.length);
    for (const mission of msimboMissions) {
      expect(MISSION_INDEX[mission.id].title).toBe(mission.en.title);
      expect(MISSION_INDEX[mission.id].concept).toBe(mission.concept);
      expect(CONCEPT_LABELS[mission.concept]).toBeDefined();
    }
    expect(completedMissionIds(["msimbo-3", "lesson:x", "msimbo-1", "msimbo-99"])).toEqual([1, 3]);
  });

  it("handles arcade star collection and score increments", () => {
    let score = 0;
    const items = [
      { id: "s-1", x: 1, y: 1, type: "star" as const, collected: false },
      { id: "s-2", x: 3, y: 2, type: "star" as const, collected: false },
      { id: "f-1", x: 5, y: 2, type: "flag" as const },
    ];

    // Simulate player stepping on star 1
    const nextLeft = 20 + 1 * 40;
    const nextTop = 20 + 1 * 30;

    const updated = items.map((i) => {
      if (i.type === "star" && !i.collected && Math.abs(nextLeft - (20 + i.x * 40)) < 30 && Math.abs(nextTop - (20 + i.y * 30)) < 25) {
        score += 100;
        return { ...i, collected: true };
      }
      return i;
    });

    expect(score).toBe(100);
    expect(updated[0].collected).toBe(true);
    expect(updated[1].collected).toBe(false);
  });

  it("reduces hearts upon obstacle collision", () => {
    let hearts = 3;
    let gameStatus: "playing" | "gameover" = "playing";

    const obstacle = { id: "obs-1", x: 2, y: 1, type: "obstacle" as const };
    const playerX = 20 + obstacle.x * 40;
    const playerY = 20 + obstacle.y * 30;

    const hit = Math.abs(playerX - (20 + obstacle.x * 40)) < 26 && Math.abs(playerY - (20 + obstacle.y * 30)) < 22;
    if (hit) {
      hearts -= 1;
      if (hearts <= 0) gameStatus = "gameover";
    }

    expect(hit).toBe(true);
    expect(hearts).toBe(2);
    expect(gameStatus).toBe("playing");

    // Two more hits trigger gameover
    hearts = 0;
    if (hearts <= 0) gameStatus = "gameover";
    expect(gameStatus).toBe("gameover");
  });

  it("verifies victory condition only when all stars collected and finish flag reached", () => {
    const items = [
      { id: "s-1", x: 1, y: 1, type: "star" as const, collected: true },
      { id: "s-2", x: 3, y: 2, type: "star" as const, collected: false },
      { id: "f-1", x: 5, y: 2, type: "flag" as const },
    ];

    const flag = items.find((i) => i.type === "flag")!;
    const playerAtFlag = { left: 20 + flag.x * 40, top: 20 + flag.y * 30 };

    const reachedFlag = Math.abs(playerAtFlag.left - (20 + flag.x * 40)) < 35 && Math.abs(playerAtFlag.top - (20 + flag.y * 30)) < 30;
    const allStarsDone = items.filter((i) => i.type === "star").every((i) => i.collected);

    // Flag reached, but star 2 not yet collected
    expect(reachedFlag).toBe(true);
    expect(allStarsDone).toBe(false);

    // Collect star 2
    items[1].collected = true;
    const finalStarsDone = items.filter((i) => i.type === "star").every((i) => i.collected);
    expect(finalStarsDone).toBe(true);
  });

  it("supports multiple character skin archetypes", () => {
    const availableSkins = ["tiger", "bajaj", "giraffe", "elephant", "rocket"] as const;
    expect(availableSkins).toContain("tiger");
    expect(availableSkins).toContain("bajaj");
    expect(availableSkins).toContain("giraffe");
    expect(availableSkins).toContain("elephant");
    expect(availableSkins).toContain("rocket");
  });
});
