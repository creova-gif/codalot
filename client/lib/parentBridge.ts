import type { ParentFeedResponse, MealtimeCard } from "@shared/api";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { CONCEPT_LABELS, completedMissionIds, MISSION_INDEX } from "@shared/missionIndex";
import type { ActiveRoomState } from "./roomSession";

export interface MathChallenge {
  num1: number;
  num2: number;
  op: string;
  answer: number;
  question: string;
}

/**
 * Generates an adult arithmetic challenge to guard sensitive parent settings & data export.
 * Follows COPPA Zero-PII adult gate standards (e.g. "14 × 3 = ?").
 */
export function generateParentGateChallenge(): MathChallenge {
  // Adult multiplication challenge (two-digit x single-digit, e.g. 11-19 × 3-9)
  const num1 = Math.floor(12 + Math.random() * 8); // 12 to 19
  const num2 = Math.floor(3 + Math.random() * 7); // 3 to 9
  const answer = num1 * num2;

  return {
    num1,
    num2,
    op: "×",
    answer,
    question: `${num1} × ${num2} = ?`,
  };
}

/**
 * Verifies the user's answer against the parent gate challenge.
 */
export function verifyParentGateAnswer(
  challenge: MathChallenge,
  userInput: string | number | null | undefined
): boolean {
  if (userInput === null || userInput === undefined) return false;
  const parsed = typeof userInput === "number" ? userInput : parseInt(String(userInput).trim(), 10);
  if (isNaN(parsed)) return false;
  return parsed === challenge.answer;
}

export interface ParentBridgeViewModel {
  roomSlug: string;
  kidAvatar: string;
  kidAvatarEmoji: string;
  totalStars: number;
  missionsCompleted: number;
  conceptsMastered: string[];
  recentCreations: Array<{
    id: string;
    title: string;
    date: string;
    shareUrl?: string;
    shareToken?: string;
  }>;
  dinnerTalkingPoint: string;
  mealtimeCards: MealtimeCard[];
  primaryShareUrl: string;
}

export const FALLBACK_MEALTIME_CARDS: MealtimeCard[] = [
  {
    id: "dinner-loop",
    category: "dinner",
    title: "The Pancake Loop 🥞",
    prompt: `Ask your kid: "If you had to write a repeat loop for making pancakes or tying shoes, which steps repeat?"`,
    realWorldParallel: "Loops teach algorithmic efficiency—repeating actions without rewriting instructions every single time.",
    concept: "Loops & Sequencing",
  },
  {
    id: "bedtime-debug",
    category: "bedtime",
    title: "Nova's Bedtime Clue 🌙",
    prompt: `Ask your kid: "When Nova didn't move the way you expected, how did you find the clue to fix it?"`,
    realWorldParallel: "Debugging builds emotional resilience. An error isn't a failure—it's just a friendly clue.",
    concept: "Systematic Debugging",
  },
  {
    id: "car-conditional",
    category: "car-ride",
    title: "Traffic Light Logic 🚦",
    prompt: `Ask your kid: "If traffic lights were made of code, what 'if/else' rule would decide when cars can cross?"`,
    realWorldParallel: "Conditionals help software (and drivers!) make safe choices when the environment changes.",
    concept: "Conditionals & Decisions",
  },
];

/**
 * Maps live server parent feed response and active kid room session into clean UI view model.
 */
export function mapParentFeedData(
  feed: ParentFeedResponse | null,
  activeRoom: ActiveRoomState | null
): ParentBridgeViewModel {
  const roomSlug = feed?.roomSlug || activeRoom?.roomSlug || "curious-explorer";
  const kidAvatar = feed?.kidAvatar || activeRoom?.avatar || "tiger";

  const iconObj = PASSCODE_ICONS.find((i) => i.id === kidAvatar);
  const kidAvatarEmoji = iconObj ? iconObj.emoji : "🐯";

  const missionsCompleted =
    feed?.totalMissionsCompleted ?? activeRoom?.completedMissions.length ?? 0;

  const totalStars =
    feed?.totalStars ?? activeRoom?.stars ?? 0;

  const localConcepts = (() => {
    if (!activeRoom) return [] as string[];
    const labels: string[] = [];
    for (const id of completedMissionIds(activeRoom.completedMissions)) {
      const label = CONCEPT_LABELS[MISSION_INDEX[id].concept];
      if (label && !labels.includes(label)) labels.push(label);
    }
    return labels;
  })();

  const conceptsMastered = feed?.conceptsMastered?.length
    ? feed.conceptsMastered
    : localConcepts;

  const recentCreations = feed?.recentCreations ?? [];

  const localMissionIds = activeRoom
    ? completedMissionIds(activeRoom.completedMissions)
    : [];
  const localLatest = localMissionIds.length
    ? MISSION_INDEX[localMissionIds[localMissionIds.length - 1]]
    : undefined;

  const dinnerTalkingPoint =
    feed?.dinnerTalkingPoint ||
    (localLatest
      ? `Ask your kid about "${localLatest.title}" — the newest mission they finished in Msimbo!`
      : "Ask your kid which 3 secret icons they picked for their creative room!");

  const mealtimeCards = feed?.mealtimeCards?.length ? feed.mealtimeCards : FALLBACK_MEALTIME_CARDS;

  const creationWithShare = recentCreations.find((c) => c.shareUrl);
  const primaryShareUrl = creationWithShare?.shareUrl || `/share/${roomSlug}`;

  return {
    roomSlug,
    kidAvatar,
    kidAvatarEmoji,
    totalStars,
    missionsCompleted,
    conceptsMastered,
    recentCreations,
    dinnerTalkingPoint,
    mealtimeCards,
    primaryShareUrl,
  };
}

/**
 * Formats date into an official diploma date string (e.g., "November 8, 2026").
 */
export function formatCertificateDate(dateInput?: Date | string | number): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(date.getTime())) {
    return new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
