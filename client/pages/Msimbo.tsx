import * as Blockly from "blockly";
import "blockly/blocks";
import { javascriptGenerator } from "blockly/javascript";
import { pythonGenerator } from "blockly/python";
import {
  ArrowLeft,
  Bot,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  HeartHandshake,
  KeyRound,
  Lightbulb,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { msimboMissions, msimboUi, type MsimboCheck, type MsimboLanguage } from "@/lib/msimboMissions";
import { injectLoopGuard } from "@/lib/loopGuard";
import {
  ActiveRoomState,
  getActiveRoom,
  logoutRoom,
  subscribeRoom,
} from "@/lib/roomSession";
import { PasscodeModal } from "@/components/PasscodeModal";
import { VoxelWorld } from "@/components/VoxelWorld";
import { playVictory, playBoing, playPop, playSnap, playNamedSound, playTone } from "@/lib/soundFx";
import "./Msimbo.css";

type RunState = "ready" | "ok" | "bad";

type SpritePosition = {
  left: number;
  top: number;
};

function checkMission(spec: MsimboCheck, log: string[], usedIf: boolean) {
  const says = log.filter((item) => item.startsWith("SAY:"));
  const moves = log.filter((item) => item.startsWith("MOVE:"));
  if (spec.minSay && says.length < spec.minSay) return false;
  if (spec.minMove && moves.length < spec.minMove) return false;
  if (spec.minMoveRight && log.filter((item) => item === "MOVE:right").length < spec.minMoveRight) return false;
  if (spec.requireIf && !usedIf) return false;
  if (spec.sayIncludes && !says.some((item) => item.toLowerCase().includes(spec.sayIncludes!.toLowerCase()))) return false;
  return true;
}

function registerBlocks() {
  Blockly.Blocks.ms_when_run = {
    init() {
      this.appendDummyInput().appendField("when run / anza");
      this.setNextStatement(true);
      this.setColour("#C45C26");
    },
  };
  javascriptGenerator.forBlock.ms_when_run = () => "";

  Blockly.Blocks.ms_say = {
    init() {
      this.appendValueInput("TEXT").setCheck("String").appendField("say / sema");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour("#C4A35A");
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
      this.setColour("#4E8FA8");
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
      this.setColour("#E06D53");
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
      this.setColour("#9368B7");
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

export default function Msimbo() {
  const blocklyRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const [language, setLanguage] = useState<MsimboLanguage>("en");
  const [englishOnly, setEnglishOnly] = useState(false);
  const [aiOff, setAiOff] = useState(false);
  const [missionIndex, setMissionIndex] = useState(0);
  const [runState, setRunState] = useState<RunState>("ready");
  const [logText, setLogText] = useState<string>(msimboUi.en.ready);
  const [bubble, setBubble] = useState("");
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [spritePosition, setSpritePosition] = useState<SpritePosition>({ left: 20, top: 70 });
  const [completedMissions, setCompletedMissions] = useState<number[]>([]);

  // Room Session State
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(getActiveRoom());
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [shareSuccessUrl, setShareSuccessUrl] = useState<string | null>(null);
  const [stageMode, setStageMode] = useState<"2d" | "3d" | "code">("2d");

  // Dual-Code Live Inspector State
  const [dualCodeLang, setDualCodeLang] = useState<"python" | "javascript">("python");
  const [livePythonCode, setLivePythonCode] = useState<string>("# Drag blocks to see Python code!");
  const [liveJsCode, setLiveJsCode] = useState<string>("// Drag blocks to see JavaScript code!");
  const [copiedCode, setCopiedCode] = useState(false);

  // Co-Pilot Mode State ("Level Architect & Lead Coder")
  const [isCoPilotActive, setIsCoPilotActive] = useState(false);
  const [coPilotTool, setCoPilotTool] = useState<"star" | "obstacle" | "flag">("star");
  const [coPilotItems, setCoPilotItems] = useState<Array<{
    id: string;
    x: number;
    y: number;
    type: "star" | "obstacle" | "flag";
    collected?: boolean;
  }>>([
    { id: "init-star-1", x: 2, y: 1, type: "star" },
    { id: "init-star-2", x: 4, y: 1, type: "star" },
    { id: "init-flag", x: 5, y: 2, type: "flag" },
  ]);

  const handleTileClick = (x: number, y: number) => {
    playPop();
    setCoPilotItems((current) => {
      const existing = current.find((item) => item.x === x && item.y === y);
      if (existing) {
        return current.filter((item) => !(item.x === x && item.y === y));
      }
      return [...current, { id: `cp-${Date.now()}-${x}-${y}`, x, y, type: coPilotTool }];
    });
  };

  const handleClearCoPilot = () => {
    playSnap();
    setCoPilotItems([]);
  };

  const handlePresetMaze = () => {
    playSnap();
    setCoPilotItems([
      { id: "m-star-1", x: 1, y: 1, type: "star" },
      { id: "m-obs-1", x: 2, y: 1, type: "obstacle" },
      { id: "m-star-2", x: 2, y: 2, type: "star" },
      { id: "m-obs-2", x: 3, y: 2, type: "obstacle" },
      { id: "m-star-3", x: 4, y: 2, type: "star" },
      { id: "m-flag", x: 5, y: 2, type: "flag" },
    ]);
  };

  const mission = msimboMissions[missionIndex];
  const copy = mission[language];
  const ui = msimboUi[language];
  const progressLabel = `${mission.id} / ${msimboMissions.length}`;
  const completionLabel = useMemo(() => `${completedMissions.length}/${msimboMissions.length} missions`, [completedMissions.length]);

  useEffect(() => {
    return subscribeRoom((room) => {
      setActiveRoom(room);
    });
  }, []);

  useEffect(() => {
    registerBlocks();
    if (!blocklyRef.current) return;

    const toolbox = Blockly.utils.xml.textToDom(`
      <xml>
        <category name="Start" colour="#C45C26"><block type="ms_when_run"></block></category>
        <category name="Say" colour="#C4A35A"><block type="ms_say"><value name="TEXT"><shadow type="text"><field name="TEXT">Habari Arusha!</field></shadow></value></block></category>
        <category name="Move" colour="#4E8FA8"><block type="ms_move"><field name="DIR">right</field><value name="N"><shadow type="math_number"><field name="NUM">1</field></shadow></value></block></category>
        <category name="Loops" colour="#3D4A38"><block type="controls_repeat_ext"><value name="TIMES"><shadow type="math_number"><field name="NUM">3</field></shadow></value></block></category>
        <category name="Sound" colour="#E06D53"><block type="ms_play_sound"></block><block type="ms_play_tone"></block></category>
        <category name="Logic" colour="#1A2744"><block type="controls_if"></block><block type="logic_boolean"></block></category>
      </xml>
    `);

    const workspace = Blockly.inject(blocklyRef.current, {
      toolbox,
      renderer: "zelos",
      grid: { spacing: 20, length: 3, colour: "#ecd9b8", snap: true },
      zoom: { controls: true, wheel: false },
      trashcan: true,
    });
    workspaceRef.current = workspace;

    const start = workspace.newBlock("ms_when_run");
    start.initSvg();
    start.render();
    start.moveBy(40, 40);

    const updateCodeFromWorkspace = (ws: Blockly.WorkspaceSvg) => {
      try {
        const py = pythonGenerator.workspaceToCode(ws);
        setLivePythonCode(py.trim() || "# Workspace is empty. Snap blocks onto 'when run'!");
        const js = javascriptGenerator.workspaceToCode(ws);
        setLiveJsCode(js.trim() || "// Workspace is empty. Snap blocks onto 'when run'!");
      } catch {
        // safe fallback
      }
    };

    workspace.addChangeListener(() => {
      updateCodeFromWorkspace(workspace);
    });
    updateCodeFromWorkspace(workspace);

    return () => {
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, []);

  const handleCopyCode = () => {
    playPop();
    const code = dualCodeLang === "python" ? livePythonCode : liveJsCode;
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  useEffect(() => {
    setRunState("ready");
    setLogText(msimboUi[language].ready);
    setBubble("");
    setBubbleVisible(false);
    setSpritePosition({ left: 20, top: 70 });
  }, [language, missionIndex]);

  const resetStage = () => {
    setBubble("");
    setBubbleVisible(false);
    setSpritePosition({ left: 20, top: 70 });
  };

  const handleLanguageChange = (nextLanguage: MsimboLanguage) => {
    if (englishOnly) return;
    setLanguage(nextLanguage);
  };

  const showHint = () => {
    playSnap();
    if (aiOff) {
      setLogText(ui.aiOff);
      setRunState("bad");
      return;
    }
    setLogText(`${language === "sw" ? "Kidokezo: " : "Hint: "}${copy.hint}`);
    setRunState("ready");
  };

  const speakStory = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(copy.story);
      utterance.lang = language === "sw" ? "sw-KE" : "en-US";
      utterance.rate = 0.9; // Friendly gentle pace for kids
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleShare = async () => {
    playPop();
    const workspace = workspaceRef.current;
    if (!workspace || !activeRoom) {
      setIsPasscodeModalOpen(true);
      return;
    }

    try {
      const xml = Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace));
      const projectId = `msimbo-${mission.id}`;

      // 1. Save project first
      await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeRoom.token}`,
        },
        body: JSON.stringify({
          project: {
            id: projectId,
            title: `Mission ${mission.id}: ${copy.title}`,
            workspaceXml: xml,
            revision: 0,
            updatedAt: new Date().toISOString(),
          },
        }),
      });

      // 2. Generate share token
      const shareRes = await fetch(`/api/projects/${projectId}/share`, {
        method: "POST",
        headers: { Authorization: `Bearer ${activeRoom.token}` },
      });

      const shareData = await shareRes.json();
      if (shareData.shareUrl) {
        const fullUrl = `${window.location.origin}${shareData.shareUrl}`;
        navigator.clipboard?.writeText(fullUrl);
        setShareSuccessUrl(fullUrl);
        setTimeout(() => setShareSuccessUrl(null), 5000);
      }
    } catch {
      setLogText("Could not create share link right now.");
    }
  };

  const runBlocks = () => {
    const workspace = workspaceRef.current;
    if (!workspace) return;

    resetStage();
    const executionLog: string[] = [];
    const usedIf = workspace.getAllBlocks(false).some((block) => block.type === "controls_if");

    // Co-Pilot state tracking
    let currentCoPilotItems = coPilotItems.map((i) => ({ ...i, collected: false }));
    setCoPilotItems(currentCoPilotItems);
    let currentPos = { left: 20, top: 70 };

    const say = (text: unknown) => {
      const message = String(text);
      executionLog.push(`SAY:${message}`);
      setBubble(message);
      setBubbleVisible(true);
    };

    const move = (direction: string, amount: unknown) => {
      const step = 28 * (Number(amount) || 1);
      executionLog.push(`MOVE:${direction}`);
      const nextLeft = Math.max(8, Math.min(250, currentPos.left + (direction === "right" ? step : direction === "left" ? -step : 0)));
      const nextTop = Math.max(8, Math.min(120, currentPos.top + (direction === "down" ? step : direction === "up" ? -step : 0)));
      currentPos = { left: nextLeft, top: nextTop };
      setSpritePosition(currentPos);

      if (isCoPilotActive) {
        // 1. Check obstacle collision
        const hitObstacle = currentCoPilotItems.some(
          (i) => i.type === "obstacle" && Math.abs(nextLeft - (20 + i.x * 40)) < 26 && Math.abs(nextTop - (20 + i.y * 30)) < 22
        );
        if (hitObstacle) {
          throw new Error("OBSTACLE_COLLISION");
        }

        // 2. Check star collection
        let starCollected = false;
        currentCoPilotItems = currentCoPilotItems.map((i) => {
          if (i.type === "star" && !i.collected && Math.abs(nextLeft - (20 + i.x * 40)) < 30 && Math.abs(nextTop - (20 + i.y * 30)) < 25) {
            starCollected = true;
            return { ...i, collected: true };
          }
          return i;
        });
        if (starCollected) {
          playNamedSound("star");
          setCoPilotItems([...currentCoPilotItems]);
        }
      }
    };
    const playSound = (name: unknown) => {
      executionLog.push(`SOUND:${String(name)}`);
      playNamedSound(String(name));
    };
    const playToneFn = (note: unknown) => {
      executionLog.push(`TONE:${String(note)}`);
      playTone(String(note));
    };

    try {
      const rawCode = javascriptGenerator.workspaceToCode(workspace);
      // Injected loop guard prevents browser hangs on infinite loops
      const guardedCode = injectLoopGuard(rawCode, 5000);
      new Function("say", "move", "playSound", "playTone", guardedCode)(say, move, playSound, playToneFn);

      if (isCoPilotActive) {
        const totalStars = currentCoPilotItems.filter((i) => i.type === "star");
        const allStarsCollected = totalStars.length === 0 || totalStars.every((i) => i.collected);
        const flag = currentCoPilotItems.find((i) => i.type === "flag");
        const reachedFlag = flag ? Math.abs(currentPos.left - (20 + flag.x * 40)) < 35 && Math.abs(currentPos.top - (20 + flag.y * 30)) < 30 : true;

        if (allStarsCollected && reachedFlag) {
          setRunState("ok");
          setLogText("🎉 Family Challenge Complete! All stars collected and reached the goal!");
          playVictory();
        } else if (!allStarsCollected) {
          setRunState("bad");
          setLogText(`Almost! Picked up ${currentCoPilotItems.filter((i) => i.type === "star" && i.collected).length} of ${totalStars.length} stars. Code more moves!`);
          playBoing();
        } else {
          setRunState("bad");
          setLogText("Great job collecting stars! Now navigate Nova all the way to the finish flag 🏁!");
          playBoing();
        }
      } else {
        const passed = checkMission(mission.check, executionLog, usedIf);
        setRunState(passed ? "ok" : "bad");
        setLogText(passed ? `${ui.ok}${copy.goal}` : ui.almost);
        if (passed) {
          playVictory();
          setCompletedMissions((current) => current.includes(mission.id) ? current : [...current, mission.id]);
        } else {
          playBoing();
        }
      }

      // Auto-save project if room is active
      if (activeRoom) {
        const xml = Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace));
        fetch(`/api/projects/msimbo-${mission.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeRoom.token}`,
          },
          body: JSON.stringify({
            project: {
              id: `msimbo-${mission.id}`,
              title: `Mission ${mission.id}: ${copy.title}`,
              workspaceXml: xml,
              revision: 0,
              updatedAt: new Date().toISOString(),
            },
          }),
        }).catch(() => {});
      }
    } catch (err: any) {
      playBoing();
      setRunState("bad");
      if (err?.message === "OBSTACLE_COLLISION") {
        setLogText("🚧 Ouch! Nova bumped into an obstacle! Adjust your steps to go around.");
      } else if (err?.message === "LOOP_TIMEOUT") {
        setLogText("Whoops! Nova got caught in an endless loop! Check your repeat blocks.");
      } else {
        setLogText(ui.broke);
      }
    }
  };

  return (
    <section className="msimbo-page">
      <header className="msimbo-header">
        <div className="msimbo-brand"><span>Msimbo</span> <b>Arusha</b></div>
        <div className="msimbo-controls">
          <Link to="/learn" className="msimbo-back"><ArrowLeft size={15} /> LittleMinds</Link>

          {/* Active Room Badge or Enter Room Button */}
          {activeRoom ? (
            <div className="flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-3 py-1 text-xs font-black text-forest">
              <span className="text-sm">🐯</span>
              <span className="truncate max-w-[120px]">{activeRoom.roomSlug}</span>
              <button
                type="button"
                onClick={handleShare}
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-butter/60 px-2 py-0.5 text-[11px] font-black text-forest hover:bg-butter"
                title="Share Read-Only Link"
              >
                <Share2 size={12} /> Share
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsPasscodeModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-cream px-3 py-1 text-xs font-black text-forest hover:bg-forest/5"
            >
              <KeyRound size={13} className="text-coral" /> Secret Room
            </button>
          )}

          <select value={language} disabled={englishOnly} onChange={(event) => handleLanguageChange(event.target.value as MsimboLanguage)} aria-label="Language">
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
          </select>
          <label className="msimbo-toggle"><input type="checkbox" checked={englishOnly} onChange={(event) => { setEnglishOnly(event.target.checked); if (event.target.checked) setLanguage("en"); }} /> {ui.englishOnly}</label>
          <label className="msimbo-toggle"><input type="checkbox" checked={aiOff} onChange={(event) => setAiOff(event.target.checked)} /> {ui.aiOffLabel}</label>
          <select value={missionIndex} onChange={(event) => setMissionIndex(Number(event.target.value))} aria-label="Choose mission">
            {msimboMissions.map((item, index) => <option key={item.id} value={index}>{item.id}. {item[language].title}</option>)}
          </select>
          <button type="button" className="msimbo-button ghost" onClick={showHint} disabled={aiOff}>{aiOff ? ui.aiOffLabel : ui.hint}</button>
          <button type="button" className="msimbo-button go" onClick={runBlocks}>{ui.run}</button>
        </div>
      </header>

      {/* Share Toast Banner */}
      {shareSuccessUrl && (
        <div className="bg-mint/40 border-b border-mint-dark/20 px-4 py-2 text-center text-xs font-black text-forest">
          ✨ Share link copied! Friends and family can play at: <span className="underline">{shareSuccessUrl}</span>
        </div>
      )}

      <div className="msimbo-mission-bar">
        <span className="msimbo-pill">{progressLabel}</span>
        <div>
          <p className="msimbo-kicker">Njia ya Msimbo · Arusha</p>
          <h1>{isCoPilotActive ? "Family Co-Pilot Challenge" : copy.title}</h1>
        </div>
        <span className="msimbo-pill">{isCoPilotActive ? "Collect Stars & Reach Goal" : copy.goal}</span>
        <button
          type="button"
          onClick={() => {
            playSnap();
            setIsCoPilotActive((c) => !c);
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black transition-all ${
            isCoPilotActive
              ? "bg-berry text-white shadow-sm ring-2 ring-white/40"
              : "border border-forest/15 bg-white text-forest hover:bg-forest/5"
          }`}
          title="Toggle Family Co-Pilot Architect Mode"
        >
          <HeartHandshake size={13} className={isCoPilotActive ? "text-butter" : "text-berry"} />
          <span>{isCoPilotActive ? "Co-Pilot: ON" : "Co-Pilot Mode"}</span>
        </button>
        <span className="msimbo-progress"><CheckCircle2 size={15} /> {completionLabel}</span>
      </div>

      <div className="msimbo-layout">
        <div ref={blocklyRef} className="msimbo-blockly" aria-label="Blockly coding workspace" />
        <aside className="msimbo-aside">
          {/* Co-Pilot Level Architect Tool Bench */}
          {isCoPilotActive && (
            <div className="mb-3 rounded-2xl bg-berry/15 border-2 border-berry/30 p-2.5 text-forest">
              <div className="flex items-center justify-between pb-2 border-b border-berry/20">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-berry">Level Architect</span>
                  <p className="text-[11px] font-bold text-forest/70">Parent places items · Kid writes code</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePresetMaze}
                    className="text-[10px] font-bold bg-white text-forest px-2 py-0.5 rounded shadow-sm hover:bg-forest/5"
                  >
                    🎲 Preset
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCoPilot}
                    className="text-[10px] font-bold bg-white text-coral px-2 py-0.5 rounded shadow-sm hover:bg-forest/5"
                  >
                    <Trash2 size={10} className="inline mr-0.5" /> Clear
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="inline-flex rounded-xl bg-white p-0.5 text-xs font-black shadow-sm">
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setCoPilotTool("star");
                    }}
                    className={`px-2 py-0.5 rounded-lg transition-colors ${
                      coPilotTool === "star" ? "bg-butter text-forest" : "text-forest/60 hover:text-forest"
                    }`}
                  >
                    ⭐ Star
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setCoPilotTool("obstacle");
                    }}
                    className={`px-2 py-0.5 rounded-lg transition-colors ${
                      coPilotTool === "obstacle" ? "bg-coral text-white" : "text-forest/60 hover:text-forest"
                    }`}
                  >
                    🚧 Hurdle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setCoPilotTool("flag");
                    }}
                    className={`px-2 py-0.5 rounded-lg transition-colors ${
                      coPilotTool === "flag" ? "bg-mint-dark text-white" : "text-forest/60 hover:text-forest"
                    }`}
                  >
                    🏁 Goal
                  </button>
                </div>
                <span className="text-[10px] font-bold text-berry">
                  {coPilotItems.filter((i) => i.type === "star" && !i.collected).length} ⭐ left
                </span>
              </div>
            </div>
          )}

          {/* Stage 2D / 3D / Dual-Code Mode Switcher */}
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-forest/50">Stage View</span>
            <div className="inline-flex rounded-xl bg-forest/8 p-0.5 text-xs font-black">
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  setStageMode("2d");
                }}
                className={`rounded-lg px-2 py-1 transition-colors ${
                  stageMode === "2d" ? "bg-white text-forest shadow-sm" : "text-forest/60 hover:text-forest"
                }`}
              >
                🖼️ 2D
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setStageMode("3d");
                }}
                className={`rounded-lg px-2 py-1 transition-colors ${
                  stageMode === "3d" ? "bg-white text-forest shadow-sm" : "text-forest/60 hover:text-forest"
                }`}
              >
                🧊 3D Voxel
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setStageMode("code");
                }}
                className={`rounded-lg px-2 py-1 transition-colors ${
                  stageMode === "code" ? "bg-white text-forest shadow-sm" : "text-forest/60 hover:text-forest"
                }`}
              >
                💻 Dual Code
              </button>
            </div>
          </div>

          {stageMode === "2d" ? (
            <div className="msimbo-stage relative" aria-label="Mission stage">
              <div className="msimbo-stage-sky" />

              {/* Co-Pilot Interactive Grid Overlay */}
              {isCoPilotActive && (
                <div className="absolute inset-0 z-10 grid grid-cols-6 grid-rows-4 p-2 gap-1 pointer-events-auto">
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const gx = idx % 6;
                    const gy = Math.floor(idx / 6);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleTileClick(gx, gy)}
                        className="rounded border border-dashed border-forest/15 hover:border-berry/40 hover:bg-berry/10 transition-colors"
                        title={`Click to place or remove ${coPilotTool} at (${gx},${gy})`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Render Co-Pilot Items on 2D Stage */}
              {isCoPilotActive &&
                coPilotItems.map((item) => (
                  <div
                    key={item.id}
                    style={{ left: 16 + item.x * 38, top: 16 + item.y * 28 }}
                    className={`absolute z-10 text-xl pointer-events-none transition-all duration-300 ${
                      item.collected ? "scale-0 opacity-0" : "scale-100 opacity-100 animate-bounce"
                    }`}
                  >
                    {item.type === "star" ? "⭐" : item.type === "obstacle" ? "🚧" : "🏁"}
                  </div>
                ))}

              <div className="msimbo-sprite" style={{ left: spritePosition.left, top: spritePosition.top }}>
                {mission.emoji}
              </div>
              {bubbleVisible && <div className="msimbo-bubble">{bubble}</div>}
            </div>
          ) : stageMode === "3d" ? (
            <VoxelWorld
              spritePosition={spritePosition}
              bubble={bubble}
              bubbleVisible={bubbleVisible}
              emoji={mission.emoji}
              coPilotItems={isCoPilotActive ? coPilotItems : undefined}
            />
          ) : (
            <div className="flex flex-col h-[200px] mb-3 rounded-2xl bg-[#081713] border-2 border-forest/40 p-3 text-cream font-mono text-xs overflow-hidden shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setDualCodeLang("python");
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase transition-colors ${
                      dualCodeLang === "python" ? "bg-mint text-forest" : "text-white/60 hover:text-white"
                    }`}
                  >
                    🐍 Python
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setDualCodeLang("javascript");
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase transition-colors ${
                      dualCodeLang === "javascript" ? "bg-butter text-forest" : "text-white/60 hover:text-white"
                    }`}
                  >
                    ⚡ JavaScript
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-white/70 hover:text-white bg-white/10 px-2 py-0.5 rounded transition-transform hover:-translate-y-0.5"
                >
                  {copiedCode ? <Check size={11} className="text-mint" /> : <Copy size={11} />}
                  {copiedCode ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="flex-1 overflow-auto p-2 text-[11px] leading-5 text-emerald-300 selection:bg-berry selection:text-white font-mono whitespace-pre-wrap">
                {dualCodeLang === "python" ? livePythonCode : liveJsCode}
              </pre>
              <div className="border-t border-white/10 pt-1.5 text-[10px] text-white/50 flex items-center justify-between">
                <span>{dualCodeLang === "python" ? "Indentation matters in Python" : "Functions & syntax update live"}</span>
                <span className="text-butter font-bold">✨ Live Synced</span>
              </div>
            </div>
          )}
          <div className="msimbo-story-card">
            <div className="msimbo-story-icon"><Bot size={17} /></div>
            <p className="flex-1">{copy.story}</p>
            <button
              type="button"
              onClick={speakStory}
              className="rounded-full bg-forest/5 p-1.5 text-forest/70 hover:bg-forest/10 hover:text-forest"
              title="Read story aloud"
              aria-label="Read story aloud"
            >
              <Volume2 size={16} />
            </button>
          </div>
          <div className={`msimbo-log ${runState}`} aria-live="polite">{logText}</div>
          <div className="msimbo-safety"><ShieldCheck size={16} /><span>Safe Zero-PII Room: All projects belong to your 3-icon passcode.</span></div>
          <div className="msimbo-help"><Lightbulb size={16} /><span>Build a little, run it, then change one thing and try again.</span></div>
        </aside>
      </div>

      {/* Passcode Modal for 3-Icon Passcode Room Access */}
      <PasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={(room) => {
          setActiveRoom(room);
          setLogText(`Welcome to your secret room! Saved as ${room.roomSlug}`);
        }}
      />
    </section>
  );
}
