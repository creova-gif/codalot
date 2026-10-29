import { describe, expect, it } from "vitest";
import * as Blockly from "blockly";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import { pythonGenerator } from "blockly/python";

describe("Dual-Code Live Generator (Blockly <-> Python / JS)", () => {
  it("generates Python code for Msimbo blocks", () => {
    Blockly.Blocks.ms_when_run = {
      init(this: Blockly.Block) {
        this.appendDummyInput().appendField("when run");
        this.setNextStatement(true);
      },
    };
    pythonGenerator.forBlock.ms_when_run = () => "# --- Main Mission Program ---\n";

    const workspace = new Blockly.Workspace();
    workspace.newBlock("ms_when_run");
    const py = pythonGenerator.workspaceToCode(workspace);

    expect(py).toContain("# --- Main Mission Program ---");
  });

  it("generates JavaScript code for Msimbo blocks", () => {
    Blockly.Blocks.ms_when_run = {
      init(this: Blockly.Block) {
        this.appendDummyInput().appendField("when run");
        this.setNextStatement(true);
      },
    };
    javascriptGenerator.forBlock.ms_when_run = () => "say('hello');\n";

    const workspace = new Blockly.Workspace();
    workspace.newBlock("ms_when_run");
    const js = javascriptGenerator.workspaceToCode(workspace);

    expect(js).toContain("say('hello')");
  });
});
