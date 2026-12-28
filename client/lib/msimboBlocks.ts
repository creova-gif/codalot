import * as Blockly from "blockly";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import { pythonGenerator } from "blockly/python";

// Custom Msimbo block definitions — shared between the Msimbo studio and the
// read-only shared-project viewer so saved workspaces render identically.
export function registerMsimboBlocks() {
  Blockly.Blocks.ms_when_run = {
    init() {
      this.appendDummyInput().appendField("when run / anza");
      this.setNextStatement(true);
      this.setColour("#E86755");
    },
  };
  javascriptGenerator.forBlock.ms_when_run = () => "";

  Blockly.Blocks.ms_say = {
    init() {
      this.appendValueInput("TEXT").setCheck("String").appendField("say / sema");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#E3A72F");
    },
  };
  javascriptGenerator.forBlock.ms_say = (block) => `say(${javascriptGenerator.valueToCode(block, "TEXT", 0) || "''"});\n`;

  Blockly.Blocks.ms_move = {
    init() {
      this.appendDummyInput()
        .appendField("move / sogea")
        .appendField(new Blockly.FieldDropdown([["right / kulia", "right"], ["left / kushoto", "left"], ["up / juu", "up"], ["down / chini", "down"]]), "DIR");
      this.appendValueInput("N").setCheck("Number");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#2E806B");
    },
  };
  javascriptGenerator.forBlock.ms_move = (block) => `move(${JSON.stringify(block.getFieldValue("DIR"))}, ${javascriptGenerator.valueToCode(block, "N", 0) || "1"});\n`;

  Blockly.Blocks.ms_play_sound = {
    init() {
      this.appendDummyInput()
        .appendField("play sound / piga sauti")
        .appendField(
          new Blockly.FieldDropdown([
            ["pop / kiputo", "pop"],
            ["snap / bonyeza", "snap"],
            ["star / nyota", "star"],
            ["chime / ushindi", "chime"],
            ["boing / ruka", "boing"],
          ]),
          "SOUND"
        );
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#E86755");
    },
  };
  javascriptGenerator.forBlock.ms_play_sound = (block) =>
    `playSound(${JSON.stringify(block.getFieldValue("SOUND"))});\n`;

  Blockly.Blocks.ms_play_tone = {
    init() {
      this.appendDummyInput()
        .appendField("play note / piga noti")
        .appendField(
          new Blockly.FieldDropdown([
            ["C4 (Do)", "C4"],
            ["D4 (Re)", "D4"],
            ["E4 (Mi)", "E4"],
            ["F4 (Fa)", "F4"],
            ["G4 (Sol)", "G4"],
            ["A4 (La)", "A4"],
            ["B4 (Si)", "B4"],
            ["C5 (Do)", "C5"],
          ]),
          "NOTE"
        );
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#B751A9");
    },
  };
  javascriptGenerator.forBlock.ms_play_tone = (block) =>
    `playTone(${JSON.stringify(block.getFieldValue("NOTE"))});\n`;

  // Python Generators for Msimbo Blocks (Dual-Code Live Engine)
  pythonGenerator.forBlock.ms_when_run = () => "# --- Main Mission Program ---\n";
  pythonGenerator.forBlock.ms_say = (block) => {
    const text = pythonGenerator.valueToCode(block, "TEXT", 0) || "''";
    return `nova.say(${text})\n`;
  };
  pythonGenerator.forBlock.ms_move = (block) => {
    const dir = JSON.stringify(block.getFieldValue("DIR"));
    const steps = pythonGenerator.valueToCode(block, "N", 0) || "1";
    return `nova.move(direction=${dir}, steps=${steps})\n`;
  };
  pythonGenerator.forBlock.ms_play_sound = (block) => {
    const sound = JSON.stringify(block.getFieldValue("SOUND"));
    return `sound.play(${sound})\n`;
  };
  pythonGenerator.forBlock.ms_play_tone = (block) => {
    const note = JSON.stringify(block.getFieldValue("NOTE"));
    return `synth.play_tone(note=${note})\n`;
  };
}

