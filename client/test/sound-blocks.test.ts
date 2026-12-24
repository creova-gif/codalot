import { describe, expect, it, beforeEach } from "vitest";
import * as Blockly from "blockly";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import { pythonGenerator } from "blockly/python";
import {
  registerSoundBlocks,
  MUSIC_TOOLBOX_CATEGORY,
  MELODY_PRESETS,
  MELODY_PRESET_FREQUENCIES,
  getMelodyFrequencies,
  normalizeMelodyKey,
  DRUM_PATTERNS,
} from "@/lib/soundBlocks";
import { PENTATONIC_SCALE } from "@/lib/soundStudio";

describe("Blockly Sound Blocks & Chiptune Presets", () => {
  let workspace: Blockly.Workspace;

  beforeEach(() => {
    registerSoundBlocks();
    workspace = new Blockly.Workspace();
    javascriptGenerator.init(workspace);
    pythonGenerator.init(workspace);
  });

  describe("1. Block Registration & XML Toolbox", () => {
    it("registers ms_play_melody, ms_set_bpm, and ms_play_drum_beat blocks", () => {
      expect(Blockly.Blocks.ms_play_melody).toBeDefined();
      expect(Blockly.Blocks.ms_set_bpm).toBeDefined();
      expect(Blockly.Blocks.ms_play_drum_beat).toBeDefined();
    });

    it("initializes blocks on a workspace without errors", () => {
      const melodyBlock = workspace.newBlock("ms_play_melody");
      const bpmBlock = workspace.newBlock("ms_set_bpm");
      const drumBlock = workspace.newBlock("ms_play_drum_beat");

      expect(melodyBlock.type).toBe("ms_play_melody");
      expect(bpmBlock.type).toBe("ms_set_bpm");
      expect(drumBlock.type).toBe("ms_play_drum_beat");
    });

    it("exports valid XML toolbox category for Music with pressed-berry colour", () => {
      expect(MUSIC_TOOLBOX_CATEGORY).toContain('<category name="Music" colour="#B751A9">');
      expect(MUSIC_TOOLBOX_CATEGORY).toContain('<block type="ms_play_melody"></block>');
      expect(MUSIC_TOOLBOX_CATEGORY).toContain('<block type="ms_set_bpm"></block>');
      expect(MUSIC_TOOLBOX_CATEGORY).toContain('<block type="ms_play_drum_beat"></block>');
      expect(MUSIC_TOOLBOX_CATEGORY).toContain("</category>");
    });
  });

  describe("2. JavaScript Code Generator Emission", () => {
    it("generates playChiptuneNote calls for preset melodies", () => {
      // Savanna Sunrise
      const block1 = workspace.newBlock("ms_play_melody");
      block1.setFieldValue("savanna_sunrise", "MELODY");
      const code1 = javascriptGenerator.blockToCode(block1) as string;

      expect(code1).toContain('playChiptuneNote("C4");');
      expect(code1).toContain('playChiptuneNote("E4");');
      expect(code1).toContain('playChiptuneNote("G4");');
      expect(code1).toContain('playChiptuneNote("A4");');

      // Kilimanjaro Heights
      const block2 = workspace.newBlock("ms_play_melody");
      block2.setFieldValue("kilimanjaro_heights", "MELODY");
      const code2 = javascriptGenerator.blockToCode(block2) as string;

      expect(code2).toContain('playChiptuneNote("E4");');
      expect(code2).toContain('playChiptuneNote("C5");');
      expect(code2).toContain('playChiptuneNote("E5");');

      // Serengeti Groove
      const block3 = workspace.newBlock("ms_play_melody");
      block3.setFieldValue("serengeti_groove", "MELODY");
      const code3 = javascriptGenerator.blockToCode(block3) as string;

      expect(code3).toContain('playChiptuneNote("A4");');
      expect(code3).toContain('playChiptuneNote("G4");');
      expect(code3).toContain('playChiptuneNote("E4");');
      expect(code3).toContain('playChiptuneNote("D4");');
      expect(code3).toContain('playChiptuneNote("C4");');
    });

    it("generates playChiptuneNote for individual pentatonic notes", () => {
      const block = workspace.newBlock("ms_play_melody");
      block.setFieldValue("C5", "MELODY");
      const code = javascriptGenerator.blockToCode(block) as string;

      expect(code.trim()).toBe('playChiptuneNote("C5");');
    });

    it("generates setBpm calls with tempo values (90, 120, 140)", () => {
      const block90 = workspace.newBlock("ms_set_bpm");
      block90.setFieldValue("90", "BPM");
      expect(javascriptGenerator.blockToCode(block90)).toBe("setBpm(90);\n");

      const block120 = workspace.newBlock("ms_set_bpm");
      block120.setFieldValue("120", "BPM");
      expect(javascriptGenerator.blockToCode(block120)).toBe("setBpm(120);\n");

      const block140 = workspace.newBlock("ms_set_bpm");
      block140.setFieldValue("140", "BPM");
      expect(javascriptGenerator.blockToCode(block140)).toBe("setBpm(140);\n");
    });

    it("generates playChiptuneDrum calls for single drums and pattern loops", () => {
      // Kick
      const blockKick = workspace.newBlock("ms_play_drum_beat");
      blockKick.setFieldValue("kick", "BEAT");
      expect(javascriptGenerator.blockToCode(blockKick)).toBe('playChiptuneDrum("kick");\n');

      // Snare
      const blockSnare = workspace.newBlock("ms_play_drum_beat");
      blockSnare.setFieldValue("snare", "BEAT");
      expect(javascriptGenerator.blockToCode(blockSnare)).toBe('playChiptuneDrum("snare");\n');

      // Hi-Hat
      const blockHihat = workspace.newBlock("ms_play_drum_beat");
      blockHihat.setFieldValue("hihat", "BEAT");
      expect(javascriptGenerator.blockToCode(blockHihat)).toBe('playChiptuneDrum("hihat");\n');

      // Kick + Snare pattern loop
      const blockKickSnare = workspace.newBlock("ms_play_drum_beat");
      blockKickSnare.setFieldValue("kick_snare", "BEAT");
      expect(javascriptGenerator.blockToCode(blockKickSnare)).toBe(
        'playChiptuneDrum("kick");\nplayChiptuneDrum("snare");\n'
      );

      // Rock Beat pattern loop
      const blockRock = workspace.newBlock("ms_play_drum_beat");
      blockRock.setFieldValue("rock_beat", "BEAT");
      expect(javascriptGenerator.blockToCode(blockRock)).toBe(
        'playChiptuneDrum("kick");\nplayChiptuneDrum("hihat");\nplayChiptuneDrum("snare");\nplayChiptuneDrum("hihat");\n'
      );
    });

    it("generates Dual-Code Python code alongside JavaScript", () => {
      const melodyBlock = workspace.newBlock("ms_play_melody");
      melodyBlock.setFieldValue("C4", "MELODY");
      expect(pythonGenerator.blockToCode(melodyBlock)).toBe('synth.play_chiptune_note("C4")\n');

      const bpmBlock = workspace.newBlock("ms_set_bpm");
      bpmBlock.setFieldValue("140", "BPM");
      expect(pythonGenerator.blockToCode(bpmBlock)).toBe("synth.set_bpm(140)\n");

      const drumBlock = workspace.newBlock("ms_play_drum_beat");
      drumBlock.setFieldValue("snare", "BEAT");
      expect(pythonGenerator.blockToCode(drumBlock)).toBe('synth.play_chiptune_drum("snare")\n');
    });
  });

  describe("3. Melody Preset Frequency Mappings", () => {
    it("maps Savanna Sunrise to correct pentatonic notes and frequencies", () => {
      const preset = MELODY_PRESETS.savanna_sunrise;
      expect(preset.name).toBe("Savanna Sunrise");
      expect(preset.notes).toEqual(["C4", "E4", "G4", "A4"]);

      const freqs = getMelodyFrequencies("savanna_sunrise");
      expect(freqs).toHaveLength(4);
      expect(freqs[0]).toBeCloseTo(261.63, 1);
      expect(freqs[1]).toBeCloseTo(329.63, 1);
      expect(freqs[2]).toBeCloseTo(392.00, 1);
      expect(freqs[3]).toBe(440);
      expect(MELODY_PRESET_FREQUENCIES.savanna_sunrise).toEqual(freqs);
    });

    it("maps Kilimanjaro Heights to soaring pentatonic frequencies reaching C5, D5, E5", () => {
      const preset = MELODY_PRESETS.kilimanjaro_heights;
      expect(preset.name).toBe("Kilimanjaro Heights");
      expect(preset.notes).toEqual(["E4", "G4", "A4", "C5", "D5", "E5"]);

      const freqs = getMelodyFrequencies("kilimanjaro_heights");
      expect(freqs).toHaveLength(6);
      expect(freqs[0]).toBeCloseTo(329.63, 1); // E4
      expect(freqs[1]).toBeCloseTo(392.00, 1); // G4
      expect(freqs[2]).toBe(440);              // A4
      expect(freqs[3]).toBeCloseTo(523.25, 1); // C5
      expect(freqs[4]).toBeCloseTo(587.33, 1); // D5
      expect(freqs[5]).toBeCloseTo(659.25, 1); // E5
      expect(MELODY_PRESET_FREQUENCIES.kilimanjaro_heights).toEqual(freqs);
    });

    it("maps Serengeti Groove to descending pentatonic frequencies", () => {
      const preset = MELODY_PRESETS.serengeti_groove;
      expect(preset.name).toBe("Serengeti Groove");
      expect(preset.notes).toEqual(["A4", "G4", "E4", "D4", "C4"]);

      const freqs = getMelodyFrequencies("serengeti_groove");
      expect(freqs).toHaveLength(5);
      expect(freqs[0]).toBe(440);              // A4
      expect(freqs[1]).toBeCloseTo(392.00, 1); // G4
      expect(freqs[2]).toBeCloseTo(329.63, 1); // E4
      expect(freqs[3]).toBeCloseTo(293.66, 1); // D4
      expect(freqs[4]).toBeCloseTo(261.63, 1); // C4
      expect(MELODY_PRESET_FREQUENCIES.serengeti_groove).toEqual(freqs);
    });

    it("normalizes flexible preset names (case-insensitive, whitespace)", () => {
      expect(normalizeMelodyKey("Savanna Sunrise")).toBe("savanna_sunrise");
      expect(normalizeMelodyKey("Kilimanjaro Heights")).toBe("kilimanjaro_heights");
      expect(normalizeMelodyKey("Serengeti Groove")).toBe("serengeti_groove");
      expect(normalizeMelodyKey("C4")).toBe("C4");
    });

    it("contains valid drum types in all predefined drum patterns", () => {
      const validDrums = ["kick", "snare", "hihat"];
      for (const pattern of Object.values(DRUM_PATTERNS)) {
        for (const drum of pattern.drums) {
          expect(validDrums).toContain(drum);
        }
      }
    });
  });
});
