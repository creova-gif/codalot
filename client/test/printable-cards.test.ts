import { describe, expect, it } from "vitest";
import {
  PRINTABLE_CARDS,
  formatCardPayload,
  parseCardPayload,
  generateQrPath,
  PrintableCardDefinition,
} from "@/components/PrintableCardSheet";
import { CARD_ACTIONS, cardsToBlocklyXml, ScannedCard } from "@/lib/arCardScanner";

describe("Printable DIY Tangible Code Cards Kit", () => {
  describe("Card List Completeness & Constraints", () => {
    it("generates between 6 and 8 printable code cards formatted for standard paper", () => {
      expect(PRINTABLE_CARDS.length).toBeGreaterThanOrEqual(6);
      expect(PRINTABLE_CARDS.length).toBeLessThanOrEqual(8);
      expect(PRINTABLE_CARDS.length).toBe(8);
    });

    it("includes all 6 required core action cards with exact step and action codes", () => {
      const payloads = PRINTABLE_CARDS.map((c) => c.payload);

      // Verify the 6 required cards
      expect(payloads).toContain("LM:1:MOVE_F");
      expect(payloads).toContain("LM:2:MOVE_R");
      expect(payloads).toContain("LM:3:TURN_L");
      expect(payloads).toContain("LM:4:REPEAT_3");
      expect(payloads).toContain("LM:5:SAY_JAMBO");
      expect(payloads).toContain("LM:6:SAY_ASANTE");
    });

    it("verifies bilingual labels (English and Swahili) for all 6 required cards", () => {
      const cardMap = new Map<string, PrintableCardDefinition>(
        PRINTABLE_CARDS.map((c) => [c.action, c])
      );

      // Move Forward
      const moveF = cardMap.get("MOVE_F")!;
      expect(moveF.labelEn).toBe("Move Forward");
      expect(moveF.labelSw).toBe("Sogea Mbele");

      // Move Right
      const moveR = cardMap.get("MOVE_R")!;
      expect(moveR.labelEn).toBe("Move Right");
      expect(moveR.labelSw).toBe("Sogea Kulia");

      // Turn Left
      const turnL = cardMap.get("TURN_L")!;
      expect(turnL.labelEn).toBe("Turn Left");
      expect(turnL.labelSw).toBe("Pinda Kushoto");

      // Repeat 3 Times
      const repeat3 = cardMap.get("REPEAT_3")!;
      expect(repeat3.labelEn).toBe("Repeat 3 Times");
      expect(repeat3.labelSw).toBe("Rudia Mara 3");

      // Say Jambo!
      const sayJambo = cardMap.get("SAY_JAMBO")!;
      expect(sayJambo.labelEn).toBe("Say Jambo!");
      expect(sayJambo.labelSw).toBe("Sema Jambo!");

      // Say Asante!
      const sayAsante = cardMap.get("SAY_ASANTE")!;
      expect(sayAsante.labelEn).toBe("Say Asante!");
      expect(sayAsante.labelSw).toBe("Sema Asante!");
    });

    it("ensures every card has visual icons, safari explorer badges, and colors", () => {
      for (const card of PRINTABLE_CARDS) {
        expect(card.id).toBeTruthy();
        expect(card.step).toBeGreaterThan(0);
        expect(card.iconName).toBeTruthy();
        expect(card.iconEmoji).toBeTruthy();
        expect(card.accentColor).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(card.badgeBg).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(card.summaryEn.length).toBeGreaterThan(0);
        expect(card.summarySw.length).toBeGreaterThan(0);
      }
    });
  });

  describe("Payload Formatting & Parsing (LM:<step>:<action> Standard)", () => {
    it("formats card payloads matching exact standard", () => {
      expect(formatCardPayload(1, "MOVE_F")).toBe("LM:1:MOVE_F");
      expect(formatCardPayload(2, "MOVE_R")).toBe("LM:2:MOVE_R");
      expect(formatCardPayload(3, "TURN_L")).toBe("LM:3:TURN_L");
      expect(formatCardPayload(4, "REPEAT_3")).toBe("LM:4:REPEAT_3");
      expect(formatCardPayload(5, "SAY_JAMBO")).toBe("LM:5:SAY_JAMBO");
      expect(formatCardPayload(6, "SAY_ASANTE")).toBe("LM:6:SAY_ASANTE");
    });

    it("parses valid payloads into step and action", () => {
      expect(parseCardPayload("LM:1:MOVE_F")).toEqual({ step: 1, action: "MOVE_F" });
      expect(parseCardPayload("LM:2:MOVE_R")).toEqual({ step: 2, action: "MOVE_R" });
      expect(parseCardPayload("LM:3:TURN_L")).toEqual({ step: 3, action: "TURN_L" });
      expect(parseCardPayload("LM:4:REPEAT_3")).toEqual({ step: 4, action: "REPEAT_3" });
      expect(parseCardPayload("LM:5:SAY_JAMBO")).toEqual({ step: 5, action: "SAY_JAMBO" });
      expect(parseCardPayload("LM:6:SAY_ASANTE")).toEqual({ step: 6, action: "SAY_ASANTE" });
    });

    it("handles invalid or malformed payloads gracefully", () => {
      expect(parseCardPayload("")).toBeNull();
      expect(parseCardPayload("INVALID")).toBeNull();
      expect(parseCardPayload("LM:")).toBeNull();
      expect(parseCardPayload("LM:NaN:MOVE_F")).toBeNull();
      expect(parseCardPayload("LM:-1:MOVE_F")).toBeNull();
      expect(parseCardPayload("OTHER:1:MOVE_F")).toBeNull();
      expect(parseCardPayload(null as unknown as string)).toBeNull();
    });

    it("verifies payload format conforms to regex /^LM:\\d+:[A-Z0-9_]+$/", () => {
      const payloadRegex = /^LM:\d+:[A-Z0-9_]+$/;
      for (const card of PRINTABLE_CARDS) {
        expect(card.payload).toMatch(payloadRegex);
        const parsed = parseCardPayload(card.payload);
        expect(parsed).not.toBeNull();
        expect(parsed?.step).toBe(card.step);
        expect(parsed?.action).toBe(card.action);
      }
    });
  });

  describe("QR Code Vector Path Generation", () => {
    it("generates non-empty SVG path data for every printable card", () => {
      for (const card of PRINTABLE_CARDS) {
        const qr = generateQrPath(card.payload);
        expect(qr.size).toBeGreaterThan(20);
        expect(qr.path).toContain("M");
        expect(qr.path).toContain("h1v1h-1z");
      }
    });
  });

  describe("AR Scanner Interoperability", () => {
    it("matches actions in CARD_ACTIONS registry", () => {
      for (const card of PRINTABLE_CARDS) {
        expect(CARD_ACTIONS[card.action]).toBeDefined();
        expect(CARD_ACTIONS[card.action].label).toBe(card.labelEn);
        expect(CARD_ACTIONS[card.action].swahili).toBe(card.labelSw);
      }
    });

    it("translates printable card sequence directly into Blockly XML", () => {
      // Simulate scanning cards in order 1 through 6
      const scannedCards: ScannedCard[] = PRINTABLE_CARDS.slice(0, 6).map((card, idx) => ({
        raw: card.payload,
        step: card.step,
        action: card.action,
        x: (idx + 1) * 100,
        y: 100,
        width: 80,
        height: 80,
      }));

      const xml = cardsToBlocklyXml(scannedCards);
      expect(xml).toContain('<block type="ms_when_run">');
      expect(xml).toContain('<block type="ms_move">');
      expect(xml).toContain('<block type="controls_repeat_ext">');
      expect(xml).toContain('<block type="ms_say">');
      expect(xml).toContain("Jambo Arusha!");
      expect(xml).toContain("Asante sana!");
    });
  });
});
