/**
 * Tangible DIY Code Cards & Camera AR Scanner Engine
 * 100% on-device WebRTC camera frame processing (Zero-PII).
 * No images or video frames are ever sent over the network.
 */

export type ScannedCard = {
  raw: string;
  step: number;
  action: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export const CARD_ACTIONS: Record<string, { label: string; swahili: string; icon: string; blockType: string }> = {
  MOVE_F: { label: "Move Forward", swahili: "Sogea Mbele", icon: "➡️", blockType: "ms_move" },
  MOVE_R: { label: "Move Right", swahili: "Sogea Kulia", icon: "↗️", blockType: "ms_move" },
  TURN_L: { label: "Turn Left", swahili: "Pinda Kushoto", icon: "⬅️", blockType: "ms_move" },
  REPEAT_3: { label: "Repeat 3 Times", swahili: "Rudia Mara 3", icon: "🔁", blockType: "controls_repeat_ext" },
  SAY_JAMBO: { label: "Say Jambo!", swahili: "Sema Jambo!", icon: "💬", blockType: "ms_say" },
  SAY_ASANTE: { label: "Say Asante!", swahili: "Sema Asante!", icon: "🌟", blockType: "ms_say" },
};

/**
 * Parses raw barcode payload: "LM:<step>:<action>"
 * Example: "LM:1:MOVE_F" -> { step: 1, action: "MOVE_F" }
 */
export function parseCardPayload(raw: string): { step: number; action: string } | null {
  if (!raw.startsWith("LM:")) return null;
  const parts = raw.split(":");
  if (parts.length < 3) return null;
  const step = parseInt(parts[1], 10);
  const action = parts[2];
  if (isNaN(step) || !action) return null;
  return { step, action };
}

/**
 * Spatially sorts scanned cards left-to-right along the horizontal X axis.
 * Falls back to explicit step index if available.
 */
export function sortCardsSpatially(cards: ScannedCard[]): ScannedCard[] {
  return [...cards].sort((a, b) => {
    // If cards have non-zero X coordinates, sort left to right (natural reading order)
    if (Math.abs(a.x - b.x) > 20) {
      return a.x - b.x;
    }
    // Fall back to encoded step index
    return a.step - b.step;
  });
}

/**
 * Converts an ordered sequence of scanned cards into a Blockly XML string
 */
export function cardsToBlocklyXml(cards: ScannedCard[]): string {
  const sorted = sortCardsSpatially(cards);
  if (sorted.length === 0) return "<xml></xml>";

  let innerBlocks = "";
  for (let i = sorted.length - 1; i >= 0; i--) {
    const card = sorted[i];
    const def = CARD_ACTIONS[card.action];
    if (!def) continue;

    if (card.action === "MOVE_F" || card.action === "MOVE_R") {
      innerBlocks = `<block type="ms_move"><field name="DIR">right</field><value name="N"><shadow type="math_number"><field name="NUM">1</field></shadow></value>${innerBlocks ? `<next>${innerBlocks}</next>` : ""}</block>`;
    } else if (card.action === "SAY_JAMBO") {
      innerBlocks = `<block type="ms_say"><value name="TEXT"><shadow type="text"><field name="TEXT">Jambo Arusha!</field></shadow></value>${innerBlocks ? `<next>${innerBlocks}</next>` : ""}</block>`;
    } else if (card.action === "SAY_ASANTE") {
      innerBlocks = `<block type="ms_say"><value name="TEXT"><shadow type="text"><field name="TEXT">Asante sana!</field></shadow></value>${innerBlocks ? `<next>${innerBlocks}</next>` : ""}</block>`;
    } else if (card.action === "REPEAT_3") {
      innerBlocks = `<block type="controls_repeat_ext"><value name="TIMES"><shadow type="math_number"><field name="NUM">3</field></shadow></value><statement name="DO">${innerBlocks}</statement></block>`;
    }
  }

  return `<xml><block type="ms_when_run">${innerBlocks ? `<next>${innerBlocks}</next>` : ""}</block></xml>`;
}
