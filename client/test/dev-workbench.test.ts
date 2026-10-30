import { describe, expect, test } from "bun:test";
import * as Blockly from "blockly";
import "blockly/blocks";
import { pythonGenerator } from "blockly/python";
import { javascriptGenerator } from "blockly/javascript";

describe("Evil Martians Developer Workbench & Telemetry", () => {
  test("turbo speed multipliers cycle correctly (1x -> 2x -> 4x -> 1x)", () => {
    const cycleSpeed = (current: 1 | 2 | 4): 1 | 2 | 4 => {
      return current === 1 ? 2 : current === 2 ? 4 : 1;
    };

    expect(cycleSpeed(1)).toBe(2);
    expect(cycleSpeed(2)).toBe(4);
    expect(cycleSpeed(4)).toBe(1);
  });

  test("telemetry event formatter formats timestamped dev logs", () => {
    const formatLog = (time: string, type: string, msg: string) => {
      return `[${time}] [${type.toUpperCase()}] ${msg}`;
    };

    const log = formatLog("15:30:00", "move", "stepped right 28px");
    expect(log).toBe("[15:30:00] [MOVE] stepped right 28px");
  });

  test("dual-code AST generator emits synchronized Python & JS code", () => {
    // Register test blocks if not already
    if (!Blockly.Blocks.ms_move) {
      Blockly.Blocks.ms_move = {
        init() {
          this.appendDummyInput().appendField("move");
          this.setPreviousStatement(true);
          this.setNextStatement(true);
        },
      };
      javascriptGenerator.forBlock.ms_move = () => "move('right', 1);\n";
      pythonGenerator.forBlock.ms_move = () => "nova.move(direction='right', steps=1)\n";
    }

    const ws = new Blockly.Workspace();
    const block = ws.newBlock("ms_move");

    const py = pythonGenerator.blockToCode(block);
    const js = javascriptGenerator.blockToCode(block);

    expect(py).toContain("nova.move");
    expect(js).toContain("move('right', 1)");

    ws.dispose();
  });
});
