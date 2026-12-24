/**
 * Lightweight index of the 20 Msimbo missions for server + parent-facing use.
 * Kept in sync with client/lib/msimboMissions.ts — enforced by the parity
 * test in client/test/msimbo-data.test.ts.
 */

export const MISSION_INDEX: Record<number, { concept: string; title: string }> = {
  1: { concept: "sequence", title: "Karibu Arusha" },
  2: { concept: "repeat", title: "Count the bananas" },
  3: { concept: "move", title: "Bajaj to Njiro" },
  4: { concept: "if", title: "Too much rain?" },
  5: { concept: "loop+counter", title: "Giraffe count" },
  6: { concept: "nested-loop-lite", title: "Kilimanjaro steps" },
  7: { concept: "events", title: "School bell" },
  8: { concept: "compare", title: "Password gate" },
  9: { concept: "operators", title: "Mama mboga change" },
  10: { concept: "nested-repeat", title: "Two camps" },
  11: { concept: "else-if", title: "Two roads" },
  12: { concept: "lists-intro", title: "Class register" },
  13: { concept: "list-pick", title: "Football scores" },
  14: { concept: "reuse", title: "Weather week" },
  15: { concept: "params-lite", title: "Ngorongoro jeep" },
  16: { concept: "while-lite", title: "Lost goat" },
  17: { concept: "coords", title: "Market map" },
  18: { concept: "input-if", title: "Quiz master" },
  19: { concept: "combine", title: "Catch the mangoes" },
  20: { concept: "showcase", title: "My Arusha story" },
};

/** Parent-friendly names for the machine-readable concept tags. */
export const CONCEPT_LABELS: Record<string, string> = {
  sequence: "Sequencing",
  repeat: "Loops",
  move: "Movement & Coordinates",
  if: "Conditionals",
  "loop+counter": "Loops & Counters",
  "nested-loop-lite": "Nested Loops",
  events: "Events",
  compare: "Comparisons",
  operators: "Math Operators",
  "nested-repeat": "Nested Loops",
  "else-if": "Branching Logic",
  "lists-intro": "Lists",
  "list-pick": "Lists & Lookup",
  reuse: "Reusing Blocks",
  "params-lite": "Inputs & Parameters",
  "while-lite": "While Loops",
  coords: "Coordinates",
  "input-if": "Input & Decisions",
  combine: "Combining Concepts",
  showcase: "Creative Showcase",
};

/** Extracts completed Msimbo mission ids from a room's completedMissions list. */
export function completedMissionIds(completedMissions: string[]): number[] {
  return completedMissions
    .filter((m) => m.startsWith("msimbo-"))
    .map((m) => Number(m.slice(7)))
    .filter((n) => Number.isFinite(n) && MISSION_INDEX[n] !== undefined)
    .sort((a, b) => a - b);
}

/** Difficulty bands for the 20-mission trail — used in teacher pickers + dashboards. */
export const MISSION_TIERS = [
  { min: 1, max: 4, label: "First steps" },
  { min: 5, max: 11, label: "Core skills" },
  { min: 12, max: 17, label: "Problem solving" },
  { min: 18, max: 20, label: "Challenge" },
] as const;

export function missionTier(missionId: string | number): string {
  const n = typeof missionId === "number" ? missionId : Number(missionId.replace("msimbo-", ""));
  return MISSION_TIERS.find((t) => n >= t.min && n <= t.max)?.label ?? "Challenge";
}
