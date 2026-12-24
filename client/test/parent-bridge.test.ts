import { describe, expect, it } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import {
  generateParentGateChallenge,
  verifyParentGateAnswer,
  mapParentFeedData,
  formatCertificateDate,
  FALLBACK_MEALTIME_CARDS,
} from "@/lib/parentBridge";
import {
  generateParentGateChallenge as pageGenerateChallenge,
  verifyParentGateAnswer as pageVerifyAnswer,
  mapParentFeedData as pageMapFeedData,
} from "@/pages/Parents";
import {
  ExplorerCertificate,
  GoldFoilSeal,
  generateQrPath,
} from "@/components/ExplorerCertificate";
import type { ParentFeedResponse } from "@shared/api";
import type { ActiveRoomState } from "@/lib/roomSession";

describe("Parent Bridge & Milestone Certification Suite", () => {
  describe("1. Dynamic Arithmetic Challenge Parent Gate", () => {
    it("exports matching gate helpers from lib and Parents page", () => {
      expect(pageGenerateChallenge).toBe(generateParentGateChallenge);
      expect(pageVerifyAnswer).toBe(verifyParentGateAnswer);
      expect(pageMapFeedData).toBe(mapParentFeedData);
    });

    it("generates a valid randomized multiplication challenge (e.g., '14 × 3 = ?')", () => {
      const challenge = generateParentGateChallenge();

      expect(challenge).toHaveProperty("num1");
      expect(challenge).toHaveProperty("num2");
      expect(challenge).toHaveProperty("op", "×");
      expect(challenge).toHaveProperty("answer");
      expect(challenge).toHaveProperty("question");

      expect(challenge.num1).toBeGreaterThanOrEqual(11);
      expect(challenge.num1).toBeLessThanOrEqual(20);
      expect(challenge.num2).toBeGreaterThanOrEqual(3);
      expect(challenge.num2).toBeLessThanOrEqual(10);
      expect(challenge.answer).toBe(challenge.num1 * challenge.num2);
      expect(challenge.question).toBe(`${challenge.num1} × ${challenge.num2} = ?`);
    });

    it("generates diverse randomized questions across consecutive invocations", () => {
      const challenges = Array.from({ length: 15 }, () => generateParentGateChallenge());
      const uniqueAnswers = new Set(challenges.map((c) => c.answer));
      // Over 15 samples with range [12..19] x [3..9], there should be multiple unique values
      expect(uniqueAnswers.size).toBeGreaterThan(3);
    });

    it("correctly verifies valid integer and string answers", () => {
      const challenge = {
        num1: 14,
        num2: 3,
        op: "×",
        answer: 42,
        question: "14 × 3 = ?",
      };

      expect(verifyParentGateAnswer(challenge, 42)).toBe(true);
      expect(verifyParentGateAnswer(challenge, "42")).toBe(true);
      expect(verifyParentGateAnswer(challenge, "  42  ")).toBe(true);
    });

    it("rejects incorrect or invalid gate inputs", () => {
      const challenge = {
        num1: 14,
        num2: 3,
        op: "×",
        answer: 42,
        question: "14 × 3 = ?",
      };

      expect(verifyParentGateAnswer(challenge, 41)).toBe(false);
      expect(verifyParentGateAnswer(challenge, 0)).toBe(false);
      expect(verifyParentGateAnswer(challenge, -42)).toBe(false);
      expect(verifyParentGateAnswer(challenge, "wrong")).toBe(false);
      expect(verifyParentGateAnswer(challenge, "")).toBe(false);
      expect(verifyParentGateAnswer(challenge, null)).toBe(false);
      expect(verifyParentGateAnswer(challenge, undefined)).toBe(false);
    });
  });

  describe("2. Parent Feed Real Data Mapping", () => {
    it("maps real server feed data into view model accurately", () => {
      const mockFeed: ParentFeedResponse = {
        kidAvatar: "lion",
        roomSlug: "brave-lion-88",
        totalMissionsCompleted: 6,
        totalStars: 130,
        conceptsMastered: ["Sequencing", "Loops", "Variables & State", "Conditions & Logic"],
        recentCreations: [
          {
            id: "proj-101",
            title: "Savanna Animal Dance",
            date: "11/8/2026",
            shareUrl: "/share/lion-share-123",
            shareToken: "lion-share-123",
          },
        ],
        dinnerTalkingPoint: "Ask your kid how they helped lion avoid the mud pit using conditionals!",
        mealtimeCards: [
          {
            id: "dinner-loop",
            category: "dinner",
            title: "The Pancake Loop 🥞",
            prompt: "What steps repeat during dinner?",
            realWorldParallel: "Loops repeat actions efficiently.",
            concept: "Loops",
          },
          {
            id: "bedtime-debug",
            category: "bedtime",
            title: "Nova's Bedtime Clue 🌙",
            prompt: "What clue helped fix the bug?",
            realWorldParallel: "Debugging builds resilience.",
            concept: "Debugging",
          },
          {
            id: "car-conditional",
            category: "car-ride",
            title: "Traffic Light Logic 🚦",
            prompt: "When does the light turn green?",
            realWorldParallel: "Conditionals make decisions.",
            concept: "Conditionals",
          },
        ],
      };

      const mockActiveRoom: ActiveRoomState = {
        token: "tok_lion_xyz",
        roomSlug: "brave-lion-88",
        avatar: "lion",
        passcode: ["lion", "rocket", "star"],
        stars: 130,
        completedMissions: ["m1", "m2", "m3", "m4", "m5", "m6"],
      };

      const result = mapParentFeedData(mockFeed, mockActiveRoom);

      expect(result.roomSlug).toBe("brave-lion-88");
      expect(result.kidAvatar).toBe("lion");
      expect(result.kidAvatarEmoji).toBe("🦁");
      expect(result.totalStars).toBe(130);
      expect(result.missionsCompleted).toBe(6);
      expect(result.conceptsMastered).toEqual([
        "Sequencing",
        "Loops",
        "Variables & State",
        "Conditions & Logic",
      ]);
      expect(result.dinnerTalkingPoint).toBe(
        "Ask your kid how they helped lion avoid the mud pit using conditionals!"
      );
      expect(result.mealtimeCards).toHaveLength(3);
      expect(result.mealtimeCards[0].category).toBe("dinner");
      expect(result.mealtimeCards[1].category).toBe("bedtime");
      expect(result.mealtimeCards[2].category).toBe("car-ride");
      expect(result.recentCreations).toHaveLength(1);
      expect(result.recentCreations[0].title).toBe("Savanna Animal Dance");
      expect(result.primaryShareUrl).toBe("/share/lion-share-123");
    });

    it("falls back gracefully when feed data is null but active room exists", () => {
      const mockActiveRoom: ActiveRoomState = {
        token: "tok_tiger_abc",
        roomSlug: "curious-tiger-42",
        avatar: "tiger",
        passcode: ["tiger", "pizza", "star"],
        stars: 45,
        completedMissions: ["msimbo-1", "msimbo-2"],
      };

      const result = mapParentFeedData(null, mockActiveRoom);

      expect(result.roomSlug).toBe("curious-tiger-42");
      expect(result.kidAvatar).toBe("tiger");
      expect(result.kidAvatarEmoji).toBe("🐯");
      expect(result.totalStars).toBe(45);
      expect(result.missionsCompleted).toBe(2);
      expect(result.conceptsMastered).toEqual(["Sequencing", "Loops"]);
      expect(result.dinnerTalkingPoint).toContain("Count the bananas");
      expect(result.mealtimeCards).toEqual(FALLBACK_MEALTIME_CARDS);
      expect(result.primaryShareUrl).toBe("/share/curious-tiger-42");
    });

    it("provides clean guest defaults when feed and room are both null", () => {
      const result = mapParentFeedData(null, null);

      expect(result.roomSlug).toBe("curious-explorer");
      expect(result.kidAvatar).toBe("tiger");
      expect(result.kidAvatarEmoji).toBe("🐯");
      expect(result.totalStars).toBe(0);
      expect(result.missionsCompleted).toBe(0);
      expect(result.conceptsMastered).toEqual([]);
      expect(result.recentCreations).toEqual([]);
      expect(result.dinnerTalkingPoint).toContain("Ask your kid");
      expect(result.mealtimeCards.length).toBe(3);
    });
  });

  describe("3. Explorer Certificate Properties & Print Artifacts", () => {
    it("generates crisp synchronous vector QR paths for share URLs", () => {
      const shareUrl = "https://codalot.app/share/explorer-token-99";
      const qrData = generateQrPath(shareUrl);

      expect(qrData).toHaveProperty("path");
      expect(qrData).toHaveProperty("size");
      expect(qrData.size).toBeGreaterThan(20);
      expect(qrData.path.length).toBeGreaterThan(100);
      expect(qrData.path).toContain("M");
      expect(qrData.path).toContain("h1v1h-1z");
    });

    it("formats certificate graduation dates cleanly", () => {
      const fixedDate = new Date(2026, 10, 8); // November 8, 2026
      const formatted = formatCertificateDate(fixedDate);
      expect(formatted).toBe("November 8, 2026");

      const isoFormatted = formatCertificateDate("2026-11-08T12:00:00Z");
      expect(isoFormatted).toContain("2026");

      const defaultDate = formatCertificateDate();
      expect(typeof defaultDate).toBe("string");
      expect(defaultDate.length).toBeGreaterThan(4);
    });

    it("renders official Codalot gold foil seal with authentic crest elements", () => {
      const sealHtml = renderToString(React.createElement(GoldFoilSeal));

      expect(sealHtml).toContain("data-testid=\"gold-foil-seal\"");
      expect(sealHtml).toContain("CODALOT ACADEMY");
      expect(sealHtml).toContain("OFFICIAL GOLD SEAL");
      expect(sealHtml).toContain("goldGradient");
      expect(sealHtml).toContain("foilShine");
    });

    it("renders printable ExplorerCertificate with child room, avatar, stars, missions, seal, and QR", () => {
      const certificateElement = React.createElement(ExplorerCertificate, {
        isOpen: true,
        roomSlug: "safari-cheetah-07",
        avatar: "tiger",
        stars: 175,
        missionsCompleted: 8,
        concepts: ["Sequencing", "Loops", "Variables", "Conditionals"],
        date: "November 8, 2026",
        shareUrl: "/share/cheetah-live-42",
      });

      const html = renderToString(certificateElement);

      // Verify Certificate Root
      expect(html).toContain("data-testid=\"explorer-certificate\"");
      expect(html).toContain("id=\"explorer-certificate-print-area\"");

      // Verify Child Room Slug and Avatar
      expect(html).toContain("safari-cheetah-07");
      expect(html).toContain("🐯");

      // Verify Stars and Missions
      expect(html).toContain("175 Stars Collected");
      expect(html).toContain("8 Missions Completed");

      // Verify Concepts
      expect(html).toContain("Sequencing");
      expect(html).toContain("Loops");
      expect(html).toContain("Variables");
      expect(html).toContain("Conditionals");

      // Verify Official Gold Foil Seal
      expect(html).toContain("data-testid=\"gold-foil-seal\"");

      // Verify Award Date
      expect(html).toContain("November 8, 2026");

      // Verify Vector QR Code
      expect(html).toContain("data-testid=\"certificate-qr-code\"");
      expect(html).toContain("Scan to Play Live");

      // Verify Print Action Button
      expect(html).toContain("data-testid=\"print-certificate-button\"");
      expect(html).toContain("Print Certificate 🖨️");

      // Verify Print CSS Media Rules
      expect(html).toContain("@media print");
      expect(html).toContain("letter landscape");
      expect(html).toContain("print:hidden");
    });

    it("returns null when isOpen is false", () => {
      const closedElement = React.createElement(ExplorerCertificate, {
        isOpen: false,
        roomSlug: "test-slug",
        avatar: "tiger",
        stars: 50,
        missionsCompleted: 2,
      });

      const html = renderToString(closedElement);
      expect(html).toBe("");
    });
  });
});
