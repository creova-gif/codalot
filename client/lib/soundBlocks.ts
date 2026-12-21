/**
 * LittleMinds Blockly Audio & Musical Synthesis Blocks
 *
 * Integrates procedural 8-bit chiptune synthesis and drum loops into Blockly.
 * Emits JavaScript code invoking `playChiptuneNote` and `playChiptuneDrum`
 * from `client/lib/soundStudio.ts`.
 */

import * as Blockly from "blockly";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import { pythonGenerator } from "blockly/python";
import { PENTATONIC_SCALE, NoteName, DrumType } from "./soundStudio";

export interface MelodyPreset {
  id: string;
  name: string;
  notes: NoteName[];
}

export const MELODY_PRESETS: Record<string, MelodyPreset> = {
  savanna_sunrise: {
    id: "savanna_sunrise",
    name: "Savanna Sunrise",
    notes: ["C4", "E4", "G4", "A4"],
  },
  kilimanjaro_heights: {
    id: "kilimanjaro_heights",
    name: "Kilimanjaro Heights",
    notes: ["E4", "G4", "A4", "C5", "D5", "E5"],
  },
  serengeti_groove: {
    id: "serengeti_groove",
    name: "Serengeti Groove",
    notes: ["A4", "G4", "E4", "D4", "C4"],
  },
};

export const MELODY_PRESET_FREQUENCIES: Record<string, number[]> = {
  savanna_sunrise: MELODY_PRESETS.savanna_sunrise.notes.map((n) => PENTATONIC_SCALE[n]),
  kilimanjaro_heights: MELODY_PRESETS.kilimanjaro_heights.notes.map((n) => PENTATONIC_SCALE[n]),
  serengeti_groove: MELODY_PRESETS.serengeti_groove.notes.map((n) => PENTATONIC_SCALE[n]),
};

export function getMelodyFrequencies(key: string): number[] {
  const normalized = normalizeMelodyKey(key);
  if (MELODY_PRESETS[normalized]) {
    return MELODY_PRESETS[normalized].notes.map((n) => PENTATONIC_SCALE[n]);
  }
  if (normalized in PENTATONIC_SCALE) {
    return [PENTATONIC_SCALE[normalized as NoteName]];
  }
  return [];
}

export function normalizeMelodyKey(key: string): string {
  if (!key) return "savanna_sunrise";
  const lower = key.toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (MELODY_PRESETS[lower]) return lower;
  if (MELODY_PRESETS[key]) return key;
  if (key in PENTATONIC_SCALE) return key;
  for (const [id, preset] of Object.entries(MELODY_PRESETS)) {
    if (preset.name.toLowerCase() === key.toLowerCase().trim()) return id;
  }
  return key;
}

export const MELODY_DROPDOWN_OPTIONS: [string, string][] = [
  // Presets
  ["Savanna Sunrise", "savanna_sunrise"],
  ["Kilimanjaro Heights", "kilimanjaro_heights"],
  ["Serengeti Groove", "serengeti_groove"],
  // Custom Pentatonic Notes
  ["Note: C4 (261.63 Hz)", "C4"],
  ["Note: D4 (293.66 Hz)", "D4"],
  ["Note: E4 (329.63 Hz)", "E4"],
  ["Note: G4 (392.00 Hz)", "G4"],
  ["Note: A4 (440.00 Hz)", "A4"],
  ["Note: C5 (523.25 Hz)", "C5"],
  ["Note: D5 (587.33 Hz)", "D5"],
  ["Note: E5 (659.25 Hz)", "E5"],
];

export const BPM_OPTIONS: [string, string][] = [
  ["BPM: 90", "90"],
  ["BPM: 120", "120"],
  ["BPM: 140", "140"],
];

export interface DrumPattern {
  id: string;
  name: string;
  drums: DrumType[];
}

export const DRUM_PATTERNS: Record<string, DrumPattern> = {
  kick: {
    id: "kick",
    name: "Kick",
    drums: ["kick"],
  },
  snare: {
    id: "snare",
    name: "Snare",
    drums: ["snare"],
  },
  hihat: {
    id: "hihat",
    name: "Hi-Hat",
    drums: ["hihat"],
  },
  kick_snare: {
    id: "kick_snare",
    name: "Kick-Snare Loop",
    drums: ["kick", "snare"],
  },
  hihat_groove: {
    id: "hihat_groove",
    name: "Hi-Hat Groove",
    drums: ["hihat", "hihat", "snare", "hihat"],
  },
  rock_beat: {
    id: "rock_beat",
    name: "8-Bit Rock Loop",
    drums: ["kick", "hihat", "snare", "hihat"],
  },
};

export const DRUM_DROPDOWN_OPTIONS: [string, string][] = [
  ["Kick", "kick"],
  ["Snare", "snare"],
  ["Hi-Hat", "hihat"],
  ["Kick + Snare Pattern", "kick_snare"],
  ["Hi-Hat Groove", "hihat_groove"],
  ["8-Bit Rock Loop", "rock_beat"],
];

/**
 * Toolbox category XML string for Music synthesis blocks.
 */
export const MUSIC_TOOLBOX_CATEGORY = `<category name="Music" colour="#8B5CF6">
  <block type="ms_play_melody"></block>
  <block type="ms_set_bpm"></block>
  <block type="ms_play_drum_beat"></block>
</category>`;

export const musicToolboxXml = MUSIC_TOOLBOX_CATEGORY;
export const SOUND_BLOCKS_TOOLBOX_XML = MUSIC_TOOLBOX_CATEGORY;

/**
 * Registers custom Blockly blocks and JS/Python code generators for Music synthesis.
 */
export function registerSoundBlocks(): void {
  // 1. ms_play_melody: Dropdown for preset melodies or custom pentatonic notes
  Blockly.Blocks.ms_play_melody = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField("play melody / muziki")
        .appendField(new Blockly.FieldDropdown(MELODY_DROPDOWN_OPTIONS), "MELODY");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#8B5CF6");
      this.setTooltip("Play a preset chiptune melody or a custom pentatonic note");
    },
  };

  javascriptGenerator.forBlock.ms_play_melody = (block: Blockly.Block) => {
    const rawVal = block.getFieldValue("MELODY") || "savanna_sunrise";
    const key = normalizeMelodyKey(rawVal);
    const preset = MELODY_PRESETS[key];

    if (preset) {
      return preset.notes
        .map((note) => `playChiptuneNote("${note}");\n`)
        .join("");
    }

    if (key in PENTATONIC_SCALE) {
      return `playChiptuneNote("${key}");\n`;
    }

    return `playChiptuneNote("C4");\n`;
  };

  pythonGenerator.forBlock.ms_play_melody = (block: Blockly.Block) => {
    const rawVal = block.getFieldValue("MELODY") || "savanna_sunrise";
    const key = normalizeMelodyKey(rawVal);
    const preset = MELODY_PRESETS[key];

    if (preset) {
      return preset.notes
        .map((note) => `synth.play_chiptune_note("${note}")\n`)
        .join("");
    }

    if (key in PENTATONIC_SCALE) {
      return `synth.play_chiptune_note("${key}")\n`;
    }

    return `synth.play_chiptune_note("C4")\n`;
  };

  // 2. ms_set_bpm: Tempo adjustment block (BPM: 90, 120, 140)
  Blockly.Blocks.ms_set_bpm = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField("set tempo / kasi")
        .appendField(new Blockly.FieldDropdown(BPM_OPTIONS), "BPM");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#8B5CF6");
      this.setTooltip("Set music playback tempo (BPM: 90, 120, 140)");
    },
  };

  javascriptGenerator.forBlock.ms_set_bpm = (block: Blockly.Block) => {
    const bpm = block.getFieldValue("BPM") || "120";
    return `setBpm(${bpm});\n`;
  };

  pythonGenerator.forBlock.ms_set_bpm = (block: Blockly.Block) => {
    const bpm = block.getFieldValue("BPM") || "120";
    return `synth.set_bpm(${bpm})\n`;
  };

  // 3. ms_play_drum_beat: 8-bit drum loop block (kick, snare, hihat patterns)
  Blockly.Blocks.ms_play_drum_beat = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField("play drum / ngoma")
        .appendField(new Blockly.FieldDropdown(DRUM_DROPDOWN_OPTIONS), "BEAT");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#8B5CF6");
      this.setTooltip("Play an 8-bit drum pattern or single percussion hit");
    },
  };

  javascriptGenerator.forBlock.ms_play_drum_beat = (block: Blockly.Block) => {
    const beat = block.getFieldValue("BEAT") || "kick";
    const pattern = DRUM_PATTERNS[beat];

    if (pattern) {
      return pattern.drums
        .map((drum) => `playChiptuneDrum("${drum}");\n`)
        .join("");
    }

    if (beat === "kick" || beat === "snare" || beat === "hihat") {
      return `playChiptuneDrum("${beat}");\n`;
    }

    return `playChiptuneDrum("kick");\n`;
  };

  pythonGenerator.forBlock.ms_play_drum_beat = (block: Blockly.Block) => {
    const beat = block.getFieldValue("BEAT") || "kick";
    const pattern = DRUM_PATTERNS[beat];

    if (pattern) {
      return pattern.drums
        .map((drum) => `synth.play_chiptune_drum("${drum}")\n`)
        .join("");
    }

    if (beat === "kick" || beat === "snare" || beat === "hihat") {
      return `synth.play_chiptune_drum("${beat}")\n`;
    }

    return `synth.play_chiptune_drum("kick")\n`;
  };
}
