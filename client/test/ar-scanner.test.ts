import { describe, expect, it } from "vitest";
import { parseCardPayload, sortCardsSpatially, cardsToBlocklyXml, ScannedCard } from "@/lib/arCardScanner";

describe("Tangible AR Code Card Scanner & Sorter", () => {
  it("parses valid LM barcode payloads", () => {
    expect(parseCardPayload("LM:1:MOVE_F")).toEqual({ step: 1, action: "MOVE_F" });
    expect(parseCardPayload("LM:3:SAY_JAMBO")).toEqual({ step: 3, action: "SAY_JAMBO" });
    expect(parseCardPayload("INVALID")).toBeNull();
  });

  it("sorts cards spatially left-to-right by X coordinate", () => {
    const cards: ScannedCard[] = [
      { raw: "LM:2:SAY_JAMBO", step: 2, action: "SAY_JAMBO", x: 350, y: 100, width: 80, height: 80 },
      { raw: "LM:1:MOVE_F", step: 1, action: "MOVE_F", x: 50, y: 100, width: 80, height: 80 },
      { raw: "LM:3:MOVE_R", step: 3, action: "MOVE_R", x: 600, y: 100, width: 80, height: 80 },
    ];

    const sorted = sortCardsSpatially(cards);
    expect(sorted[0].action).toBe("MOVE_F");
    expect(sorted[1].action).toBe("SAY_JAMBO");
    expect(sorted[2].action).toBe("MOVE_R");
  });

  it("generates valid Blockly XML from sorted physical card sequence", () => {
    const cards: ScannedCard[] = [
      { raw: "LM:1:MOVE_F", step: 1, action: "MOVE_F", x: 100, y: 100, width: 80, height: 80 },
      { raw: "LM:2:SAY_JAMBO", step: 2, action: "SAY_JAMBO", x: 250, y: 100, width: 80, height: 80 },
    ];

    const xml = cardsToBlocklyXml(cards);
    expect(xml).toContain('<block type="ms_when_run">');
    expect(xml).toContain('<block type="ms_move">');
    expect(xml).toContain('<block type="ms_say">');
    expect(xml).toContain("Jambo Arusha!");
  });
});
