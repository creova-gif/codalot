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
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Volume2,
  Zap,
  Gamepad2,
  Flame,
  Heart,
  QrCode,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Timer,
  Compass,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { GamepadEvent, CheerStamp, PeerPlayer } from "@shared/api";
import { msimboMissions, msimboUi, type MsimboCheck, type MsimboLanguage } from "@/lib/msimboMissions";
import { injectLoopGuard } from "@/lib/loopGuard";
import {
  ActiveRoomState,
  getActiveRoom,
  logoutRoom,
  reportRoomProgress,
  subscribeRoom,
} from "@/lib/roomSession";
import { createPlazaClient, PlazaClient } from "@/lib/plazaClient";
import { getClassInfo, getClassRoster } from "@/lib/classSession";
import { PasscodeModal } from "@/components/PasscodeModal";
import { VoxelWorld } from "@/components/VoxelWorld";
import { ArScannerModal } from "@/components/ArScannerModal";
import { StoryQuestModal } from "@/components/StoryQuestModal";
import { STORY_QUESTS } from "@/lib/storyQuestEngine";
import {
  playVictory,
  playBoing,
  playPop,
  playSnap,
  playNamedSound,
  playTone,
  playCampfireCrackle,
} from "@/lib/soundFx";
import { registerSoundBlocks, MUSIC_TOOLBOX_CATEGORY } from "@/lib/soundBlocks";
import { playChiptuneNote, playChiptuneDrum, type NoteName, type DrumType } from "@/lib/soundStudio";
import "./Msimbo.css";

type RunState = "ready" | "ok" | "bad";

type SpritePosition = {
  left: number;
  top: number;
};

type TerminalEvent = {
  time: string;
  type: "ast" | "move" | "say" | "sound" | "status" | "error";
  text: string;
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

export default function Msimbo() {
  const blocklyRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const [language, setLanguage] = useState<MsimboLanguage>(() =>
    typeof localStorage !== "undefined" && localStorage.getItem("codalot-lang") === "sw" ? "sw" : "en"
  );
  const [englishOnly, setEnglishOnly] = useState(false);
  const [aiOff, setAiOff] = useState(false);
  const [missionIndex, setMissionIndex] = useState(0);
  const [runState, setRunState] = useState<RunState>("ready");
  const [logText, setLogText] = useState<string>(msimboUi.en.ready);
  const [bubble, setBubble] = useState("");
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [spritePosition, setSpritePosition] = useState<SpritePosition>({ left: 20, top: 70 });
  const [completedMissions, setCompletedMissions] = useState<number[]>([]);
  const [guideOpen, setGuideOpen] = useState(true);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [journeyOpen, setJourneyOpen] = useState(false);

  // Room Session State
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(getActiveRoom());
  const [plazaPeers, setPlazaPeers] = useState<PeerPlayer[]>([]);
  const plazaClientRef = useRef<PlazaClient | null>(null);
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [shareSuccessUrl, setShareSuccessUrl] = useState<string | null>(null);
  const [stageMode, setStageMode] = useState<"2d" | "3d">("3d");

  // Evil Martians Developer Workbench State
  const [turboSpeed, setTurboSpeed] = useState<1 | 2 | 4>(1);
  const [isArcadeMaximized, setIsArcadeMaximized] = useState(false);
  const [activeDevTab, setActiveDevTab] = useState<"code" | "terminal" | "story">("code");
  const [terminalLogs, setTerminalLogs] = useState<TerminalEvent[]>([
    { time: "00:00:00", type: "status", text: "🚀 Msimbo Studio ready. Snap blocks and hit [Space]!" },
  ]);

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

  // Campfire Screen-Time Wind-Down Mode State
  const [isCampfireActive, setIsCampfireActive] = useState(false);
  const campfireStopFnRef = useRef<(() => void) | null>(null);

  // 2-Player Phone Gamepad Remote State
  const [isGamepadModalOpen, setIsGamepadModalOpen] = useState(false);
  const [lastGamepadPollTime, setLastGamepadPollTime] = useState<number>(Date.now());
  const [isGamepadConnected, setIsGamepadConnected] = useState(false);
  const [copiedGamepadUrl, setCopiedGamepadUrl] = useState(false);

  // Parent Cheer Stamp Incoming Notification State
  const [activeCheer, setActiveCheer] = useState<CheerStamp | null>(null);
  const lastCheerIdRef = useRef<string | null>(null);

  // Interactive Arcade Game State
  const [arcadeScore, setArcadeScore] = useState<number>(0);
  const [arcadeHearts, setArcadeHearts] = useState<number>(3);
  const [arcadeTimer, setArcadeTimer] = useState<number>(0);
  const [arcadeGameStatus, setArcadeGameStatus] = useState<"playing" | "won" | "gameover">("playing");
  const [characterSkin, setCharacterSkin] = useState<"tiger" | "bajaj" | "giraffe" | "elephant" | "rocket">("tiger");

  // 10x Cathedral: Tangible AR Code Scanner & Story Quests
  const [isArScannerOpen, setIsArScannerOpen] = useState(false);
  const [isStoryQuestOpen, setIsStoryQuestOpen] = useState(false);

  const handleImportArBlocks = (xml: string) => {
    try {
      const dom = Blockly.utils.xml.textToDom(xml);
      workspaceRef.current?.clear();
      Blockly.Xml.domToWorkspace(dom, workspaceRef.current!);
      setLogText("✨ AR Code Cards successfully scanned and loaded into workspace!");
      playVictory();
    } catch {
      setLogText("⚠️ Could not load AR card blocks.");
    }
  };

  const totalStarsCount = useMemo(() => coPilotItems.filter((i) => i.type === "star").length, [coPilotItems]);
  const collectedStarsCount = useMemo(() => coPilotItems.filter((i) => i.type === "star" && i.collected).length, [coPilotItems]);

  // Speedrun Arcade Stopwatch Effect
  useEffect(() => {
    let interval: any = null;
    if (isArcadeMaximized && arcadeGameStatus === "playing") {
      interval = setInterval(() => {
        setArcadeTimer((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isArcadeMaximized, arcadeGameStatus]);

  // Direct Arcade Movement and Collision Physics
  const handleArcadeMove = (direction: "up" | "down" | "left" | "right") => {
    if (arcadeGameStatus !== "playing") return;

    const step = 28;
    const currentPos = spritePosition;
    const nextLeft = Math.max(8, Math.min(250, currentPos.left + (direction === "right" ? step : direction === "left" ? -step : 0)));
    const nextTop = Math.max(8, Math.min(120, currentPos.top + (direction === "down" ? step : direction === "up" ? -step : 0)));

    // 1. Check obstacle collision
    const hitObstacle = coPilotItems.some(
      (i) => i.type === "obstacle" && Math.abs(nextLeft - (20 + i.x * 40)) < 26 && Math.abs(nextTop - (20 + i.y * 30)) < 22
    );

    if (hitObstacle) {
      playBoing();
      setBubble("Ouch! 🚧 -1 ❤️");
      setBubbleVisible(true);
      setTimeout(() => setBubbleVisible(false), 1400);

      setArcadeHearts((prev) => {
        const nextH = prev - 1;
        if (nextH <= 0) {
          setArcadeGameStatus("gameover");
          setLogText("💥 Nova lost all hearts! Press Retry to restart this level.");
        }
        return Math.max(0, nextH);
      });
      return;
    }

    // Move sprite
    playSnap();
    setSpritePosition({ left: nextLeft, top: nextTop });

    // 2. Check star collection
    let starCollected = false;
    const updatedItems = coPilotItems.map((i) => {
      if (i.type === "star" && !i.collected && Math.abs(nextLeft - (20 + i.x * 40)) < 30 && Math.abs(nextTop - (20 + i.y * 30)) < 25) {
        starCollected = true;
        return { ...i, collected: true };
      }
      return i;
    });

    if (starCollected) {
      playNamedSound("star");
      setCoPilotItems(updatedItems);
      setArcadeScore((s) => s + 100);
      setBubble("⭐ +100 pts!");
      setBubbleVisible(true);
      setTimeout(() => setBubbleVisible(false), 1200);
    }

    // 3. Check finish flag goal
    const flag = updatedItems.find((i) => i.type === "flag");
    const reachedFlag = flag ? Math.abs(nextLeft - (20 + flag.x * 40)) < 35 && Math.abs(nextTop - (20 + flag.y * 30)) < 30 : false;
    const allStarsDone = updatedItems.filter((i) => i.type === "star").every((i) => i.collected);

    if (reachedFlag) {
      if (allStarsDone) {
        playVictory();
        setArcadeScore((s) => s + 500);
        setArcadeGameStatus("won");
        setCompletedMissions((curr) => curr.includes(mission.id) ? curr : [...curr, mission.id]);
        reportRoomProgress({ completedMission: `msimbo-${mission.id}`, starsDelta: 5 });
        setBubble("🎉 VICTORY! 🏆");
        setBubbleVisible(true);
      } else {
        playBoing();
        setBubble("Collect all stars first! ⭐");
        setBubbleVisible(true);
        setTimeout(() => setBubbleVisible(false), 2000);
      }
    }
  };

  const resetArcadeLevel = (mIndex = missionIndex) => {
    playSnap();
    setSpritePosition({ left: 20, top: 70 });
    setBubble("");
    setBubbleVisible(false);
    setArcadeHearts(3);
    setArcadeTimer(0);
    setArcadeGameStatus("playing");

    const mId = msimboMissions[mIndex]?.id || 1;
    const xOffset = mId % 3;
    const yOffset = mId % 2;
    setCoPilotItems([
      { id: `star-1-${mId}`, x: 1 + xOffset, y: 1, type: "star" },
      { id: `obs-1-${mId}`, x: 2 + xOffset, y: 1 + yOffset, type: "obstacle" },
      { id: `star-2-${mId}`, x: 3 + xOffset, y: 2, type: "star" },
      { id: `flag-${mId}`, x: 5, y: 2, type: "flag" },
    ]);
  };

  const handleNextMission = () => {
    playVictory();
    const nextIdx = (missionIndex + 1) % msimboMissions.length;
    setMissionIndex(nextIdx);
    resetArcadeLevel(nextIdx);
  };

  const handlePrevMission = () => {
    playSnap();
    const prevIdx = (missionIndex - 1 + msimboMissions.length) % msimboMissions.length;
    setMissionIndex(prevIdx);
    resetArcadeLevel(prevIdx);
  };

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

  // Class plaza: join the shared class world + honor teacher AI-hints setting
  const [classAnnounce, setClassAnnounce] = useState<{ text: string; at: string } | null>(null);
  const [announceDismissedAt, setAnnounceDismissedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRoom?.classCode) return;
    const client = createPlazaClient({
      roomSlug: `class-${activeRoom.classCode}`,
      playerId: activeRoom.roomSlug,
      playerName: activeRoom.roomSlug,
      playerSkin: activeRoom.avatar,
    });
    plazaClientRef.current = client;
    const unsubPeers = client.onPeersChange(setPlazaPeers);
    client.connect();
    client.join({ skin: activeRoom.avatar }).catch(() => {});
    getClassInfo(activeRoom.classCode)
      .then((info) => { if (!info.aiHints) setAiOff(true); })
      .catch(() => {});
    return () => {
      unsubPeers();
      client.leave().catch(() => {});
      client.disconnect();
      plazaClientRef.current = null;
      setPlazaPeers([]);
    };
  }, [activeRoom?.classCode, activeRoom?.roomSlug, activeRoom?.avatar]);

  // Teacher announcement — polled with the class roster (60s cadence)
  useEffect(() => {
    if (!activeRoom?.classCode) {
      setClassAnnounce(null);
      return;
    }
    let cancelled = false;
    const load = () => {
      getClassRoster(activeRoom.classCode!, activeRoom.token)
        .then((data) => { if (!cancelled) setClassAnnounce(data.announce ?? null); })
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 60000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [activeRoom?.classCode, activeRoom?.token]);

  // Hydrate completed missions from the persisted room session
  useEffect(() => {
    if (!activeRoom?.completedMissions?.length) return;
    const done = activeRoom.completedMissions
      .filter((m) => m.startsWith("msimbo-"))
      .map((m) => Number(m.slice(7)))
      .filter((n) => !Number.isNaN(n));
    if (done.length) {
      setCompletedMissions((curr) => Array.from(new Set([...curr, ...done])));
    }
  }, [activeRoom?.completedMissions]);

  // Broadcast sprite position to classmates (grid units)
  useEffect(() => {
    const client = plazaClientRef.current;
    if (!client || client.getStatus() !== "connected") return;
    client.step(Math.round(spritePosition.left / 40), 0, Math.round(spritePosition.top / 40)).catch(() => {});
  }, [spritePosition]);

  // Room slug identifier
  const currentRoomSlug = activeRoom?.roomSlug || "guest-studio";

  // Toggle Campfire Screen-Time Wind-Down
  const toggleCampfire = () => {
    if (isCampfireActive) {
      if (campfireStopFnRef.current) {
        campfireStopFnRef.current();
        campfireStopFnRef.current = null;
      }
      setIsCampfireActive(false);
      playSnap();
    } else {
      setIsCampfireActive(true);
      playPop();
      campfireStopFnRef.current = playCampfireCrackle();
      setTerminalLogs((prev) => [
        ...prev.slice(-35),
        {
          time: new Date().toLocaleTimeString("en-US", { hour12: false }),
          type: "status",
          text: "🏕️ Campfire Wind-Down mode engaged: Soothing audio crackle active.",
        },
      ]);
    }
  };

  useEffect(() => {
    return () => {
      if (campfireStopFnRef.current) {
        campfireStopFnRef.current();
      }
    };
  }, []);

  // Gamepad Event Poller Effect
  useEffect(() => {
    let isCancelled = false;

    const pollGamepad = async () => {
      try {
        const res = await fetch(`/api/gamepad/${currentRoomSlug}/events?after=${lastGamepadPollTime}`);
        if (!res.ok) return;
        const data = await res.json();
        if (isCancelled) return;

        if (data.events && data.events.length > 0) {
          setIsGamepadConnected(true);
          const nowStr = new Date().toLocaleTimeString("en-US", { hour12: false });
          let maxTime = lastGamepadPollTime;

          for (const ev of data.events as GamepadEvent[]) {
            if (ev.timestamp > maxTime) maxTime = ev.timestamp;

            if (ev.action === "up" || ev.action === "down" || ev.action === "left" || ev.action === "right") {
              const dir = ev.action;
              handleArcadeMove(dir);
              setTerminalLogs((logs) => [
                ...logs.slice(-35),
                { time: nowStr, type: "move", text: `🎮 [Gamepad Remote] Steered ${dir.toUpperCase()}` },
              ]);
            } else if (ev.action === "jump") {
              playBoing();
              setBubble("Jump! 🚀");
              setBubbleVisible(true);
              setTimeout(() => setBubbleVisible(false), 1500);
              setTerminalLogs((logs) => [
                ...logs.slice(-35),
                { time: nowStr, type: "sound", text: `🎮 [Gamepad Remote] JUMP button pressed!` },
              ]);
            } else if (ev.action === "cheer") {
              playVictory();
              setBubble("Yay! 🎉");
              setBubbleVisible(true);
              setTimeout(() => setBubbleVisible(false), 2000);
              setTerminalLogs((logs) => [
                ...logs.slice(-35),
                { time: nowStr, type: "status", text: `🎮 [Gamepad Remote] Family Cheer triggered! ✨` },
              ]);
            } else if (ev.action === "turbo") {
              playPop();
              setTurboSpeed((curr) => (curr === 1 ? 2 : curr === 2 ? 4 : 1));
              setTerminalLogs((logs) => [
                ...logs.slice(-35),
                { time: nowStr, type: "ast", text: `🎮 [Gamepad Remote] Toggled Turbo Speed.` },
              ]);
            }
          }
          setLastGamepadPollTime(maxTime);
        }
      } catch {
        // Safe polling fallback
      }
    };

    const interval = setInterval(pollGamepad, 450);
    return () => {
      isCancelled = true;
      clearInterval(interval);
    };
  }, [currentRoomSlug, lastGamepadPollTime]);

  // Parent Cheer Stamp Poller Effect
  useEffect(() => {
    let isCancelled = false;

    const pollCheer = async () => {
      try {
        const res = await fetch(`/api/room/${currentRoomSlug}/cheer`);
        if (!res.ok) return;
        const data = await res.json();
        if (isCancelled) return;

        if (data.cheer && data.cheer.id !== lastCheerIdRef.current) {
          lastCheerIdRef.current = data.cheer.id;
          setActiveCheer(data.cheer);
          playVictory();
          setTerminalLogs((logs) => [
            ...logs.slice(-35),
            {
              time: new Date().toLocaleTimeString("en-US", { hour12: false }),
              type: "status",
              text: `💌 Parent Cheer Received from ${data.cheer.senderName || "Family"}: "${data.cheer.message}"`,
            },
          ]);
          // Dismiss after 7 seconds
          setTimeout(() => {
            setActiveCheer((curr) => (curr?.id === data.cheer.id ? null : curr));
          }, 7000);
        }
      } catch {
        // Safe polling fallback
      }
    };

    const interval = setInterval(pollCheer, 2500);
    return () => {
      isCancelled = true;
      clearInterval(interval);
    };
  }, [currentRoomSlug]);

  useEffect(() => {
    registerBlocks();
    if (!blocklyRef.current) return;

    const toolbox = Blockly.utils.xml.textToDom(`
      <xml>
        <category name="Start" colour="#E86755"><block type="ms_when_run"></block></category>
        <category name="Say" colour="#E3A72F"><block type="ms_say"><value name="TEXT"><shadow type="text"><field name="TEXT">Habari Arusha!</field></shadow></value></block></category>
        <category name="Move" colour="#2E806B"><block type="ms_move"><field name="DIR">right</field><value name="N"><shadow type="math_number"><field name="NUM">1</field></shadow></value></block></category>
        <category name="Loops" colour="#173E35"><block type="controls_repeat_ext"><value name="TIMES"><shadow type="math_number"><field name="NUM">3</field></shadow></value></block></category>
        <category name="Sound" colour="#E86755"><block type="ms_play_sound"></block><block type="ms_play_tone"></block></category>
        <category name="Logic" colour="#0C241E"><block type="controls_if"></block><block type="logic_boolean"></block></category>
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
    setCheckedSteps([]);
    setGuideOpen(true);
  }, [language, missionIndex]);

  const resetStage = () => {
    setBubble("");
    setBubbleVisible(false);
    setSpritePosition({ left: 20, top: 70 });
  };

  const handleLanguageChange = (nextLanguage: MsimboLanguage) => {
    if (englishOnly) return;
    setLanguage(nextLanguage);
    try {
      localStorage.setItem("codalot-lang", nextLanguage);
    } catch {
      /* private mode — session-only */
    }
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
      utterance.rate = 0.9;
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
    const nowTime = () => new Date().toLocaleTimeString("en-US", { hour12: false });
    const newLogs: TerminalEvent[] = [
      {
        time: nowTime(),
        type: "ast",
        text: `[AST Compiler] Parsing ${workspace.getAllBlocks(false).length} Blockly blocks (${turboSpeed}x Turbo Speed)...`,
      },
    ];

    const usedIf = workspace.getAllBlocks(false).some((block) => block.type === "controls_if");

    let currentCoPilotItems = coPilotItems.map((i) => ({ ...i, collected: false }));
    setCoPilotItems(currentCoPilotItems);
    let currentPos = { left: 20, top: 70 };

    const say = (text: unknown) => {
      const message = String(text);
      executionLog.push(`SAY:${message}`);
      newLogs.push({ time: nowTime(), type: "say", text: `[SAY] "${message}"` });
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
      newLogs.push({
        time: nowTime(),
        type: "move",
        text: `[MOVE] ${direction} by ${step}px -> (X: ${Math.round(nextLeft / 28)}, Y: ${Math.round(nextTop / 28)})`,
      });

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
          newLogs.push({ time: nowTime(), type: "sound", text: `[STAR] Collected ⭐ at grid!` });
        }
      }
    };

    const playSound = (name: unknown) => {
      executionLog.push(`SOUND:${String(name)}`);
      newLogs.push({ time: nowTime(), type: "sound", text: `[AUDIO] Play sound FX "${String(name)}"` });
      playNamedSound(String(name));
    };

    const playToneFn = (note: unknown) => {
      executionLog.push(`TONE:${String(note)}`);
      newLogs.push({ time: nowTime(), type: "sound", text: `[SYNTH] Audio tone note ${String(note)}` });
      playTone(String(note));
    };

    try {
      const rawCode = javascriptGenerator.workspaceToCode(workspace);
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
          newLogs.push({ time: nowTime(), type: "status", text: "🏆 Victory! All stars & finish reached." });
          playVictory();
          reportRoomProgress({
            completedMission: `family-${mission.id}`,
            starsDelta: currentCoPilotItems.filter((i) => i.type === "star" && i.collected).length,
          });
        } else if (!allStarsCollected) {
          setRunState("bad");
          setLogText(`Almost! Picked up ${currentCoPilotItems.filter((i) => i.type === "star" && i.collected).length} of ${totalStars.length} stars. Code more moves!`);
          newLogs.push({ time: nowTime(), type: "error", text: "⚠️ Mission incomplete: Stars still remaining." });
          playBoing();
        } else {
          setRunState("bad");
          setLogText("Great job collecting stars! Now navigate Nova all the way to the finish flag 🏁!");
          newLogs.push({ time: nowTime(), type: "error", text: "⚠️ Mission incomplete: Goal flag not reached." });
          playBoing();
        }
      } else {
        const passed = checkMission(mission.check, executionLog, usedIf);
        setRunState(passed ? "ok" : "bad");
        setLogText(passed ? `${ui.ok}${copy.goal}` : ui.almost);
        if (passed) {
          newLogs.push({ time: nowTime(), type: "status", text: "✓ Mission passed specifications successfully!" });
          playVictory();
          setCompletedMissions((current) => current.includes(mission.id) ? current : [...current, mission.id]);
          reportRoomProgress({ completedMission: `msimbo-${mission.id}`, starsDelta: 5 });
        } else {
          newLogs.push({ time: nowTime(), type: "error", text: "⚠️ Almost! Some mission conditions were not met." });
          playBoing();
        }
      }

      setTerminalLogs((prev) => [...prev.slice(-35), ...newLogs]);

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
        newLogs.push({ time: nowTime(), type: "error", text: "🚨 COLLISION! Obstacle encountered at grid." });
      } else if (err?.message === "LOOP_TIMEOUT") {
        setLogText("Whoops! Nova got caught in an endless loop! Check your repeat blocks.");
        newLogs.push({ time: nowTime(), type: "error", text: "⏱️ LOOP_TIMEOUT: Guard halted infinite loop safely." });
      } else {
        setLogText(ui.broke);
        newLogs.push({ time: nowTime(), type: "error", text: "❌ Runtime exception in user program." });
      }
      setTerminalLogs((prev) => [...prev.slice(-35), ...newLogs]);
    }
  };

  // Evil Martians Keyboard-First Power Shortcuts & Arcade Steer Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) return;

      if (isArcadeMaximized) {
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          e.preventDefault();
          handleArcadeMove("up");
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          e.preventDefault();
          handleArcadeMove("down");
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          handleArcadeMove("left");
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          handleArcadeMove("right");
        } else if (e.code === "Space") {
          e.preventDefault();
          playBoing();
          setBubble("Jump! 🦘");
          setBubbleVisible(true);
          setTimeout(() => setBubbleVisible(false), 1200);
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          resetArcadeLevel();
        } else if (e.key === "n" || e.key === "N") {
          e.preventDefault();
          handleNextMission();
        } else if (e.key === "p" || e.key === "P") {
          e.preventDefault();
          handlePrevMission();
        } else if (e.key === "Escape") {
          e.preventDefault();
          setIsArcadeMaximized(false);
        }
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        runBlocks();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        playSnap();
        resetStage();
        setLogText("Stage reset to start position [X: 0, Y: 0].");
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        playPop();
        setTurboSpeed((curr) => (curr === 1 ? 2 : curr === 2 ? 4 : 1));
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        playSnap();
        setIsCoPilotActive((c) => !c);
      } else if (e.key === "3") {
        e.preventDefault();
        playPop();
        setStageMode((m) => (m === "3d" ? "2d" : "3d"));
      } else if (e.key === "Escape" && isArcadeMaximized) {
        e.preventDefault();
        setIsArcadeMaximized(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCoPilotActive, turboSpeed, coPilotItems, missionIndex, language, isArcadeMaximized, arcadeGameStatus, spritePosition]);

  return (
    <section className="msimbo-page">
      {/* Top Header */}
      <header className="msimbo-header">
        <div className="msimbo-brand">
          <Sparkles className="size-5 text-mint animate-pulse" />
          <span>Msimbo</span>
          <b>Studio</b>
        </div>

        <div className="msimbo-controls">
          <Link to="/learn" className="msimbo-back" title="Back to Maker Missions">
            <ArrowLeft size={15} /> Missions
          </Link>

          {/* Active Room Badge or Enter Room Button */}
          {activeRoom ? (
            <div className="flex items-center gap-2 rounded-full border border-forest/15 bg-white/10 px-3 py-1 text-xs font-black text-cream">
              <span className="text-sm">🐯</span>
              <span className="truncate max-w-[120px] font-mono text-[11px] text-mint">{activeRoom.roomSlug}</span>
              <button
                type="button"
                onClick={handleShare}
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-butter px-2 py-0.5 text-[10px] font-black text-forest hover:bg-butter/90 shadow-sm"
                title="Share Read-Only Link"
              >
                <Share2 size={11} /> Share
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsPasscodeModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-black text-cream hover:bg-white/20"
            >
              <KeyRound size={13} className="text-coral" /> Secret Room
            </button>
          )}

          <select
            value={language}
            disabled={englishOnly}
            onChange={(event) => handleLanguageChange(event.target.value as MsimboLanguage)}
            aria-label="Language"
          >
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
          </select>

          <label className="msimbo-toggle">
            <input
              type="checkbox"
              checked={englishOnly}
              onChange={(event) => {
                setEnglishOnly(event.target.checked);
                if (event.target.checked) setLanguage("en");
              }}
            />
            {ui.englishOnly}
          </label>

          <label className="msimbo-toggle">
            <input type="checkbox" checked={aiOff} onChange={(event) => setAiOff(event.target.checked)} />
            {ui.aiOffLabel}
          </label>

          <select
            value={missionIndex}
            onChange={(event) => setMissionIndex(Number(event.target.value))}
            aria-label="Choose mission"
          >
            {msimboMissions.map((item, index) => (
              <option key={item.id} value={index}>
                {item.id}. {item[language].title}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="msimbo-button ghost"
            onClick={() => { playPop(); setJourneyOpen(true); }}
            title={ui.journeyTitle}
          >
            <Compass size={13} />
            <span>{ui.map}</span>
          </button>

          <button
            type="button"
            className="msimbo-button ghost"
            onClick={showHint}
            disabled={aiOff}
          >
            {aiOff ? ui.aiOffLabel : ui.hint}
          </button>

          {/* Quick Primary Run Button in Header */}
          <button
            type="button"
            className="msimbo-button go font-black"
            onClick={runBlocks}
            title="Run Code (Spacebar)"
          >
            <Play size={13} className="fill-current" />
            <span>{ui.run}</span>
            <span className="kbd-badge">Space</span>
          </button>
        </div>
      </header>

      {/* Teacher Announcement Banner */}
      {classAnnounce && classAnnounce.at !== announceDismissedAt && (
        <div
          className="flex items-center justify-between gap-3 border-b border-forest/15 bg-butter px-4 py-2 animate-in fade-in"
          role="status"
          data-testid="class-announce-banner"
        >
          <span className="mx-auto text-xs font-black text-forest">📣 {classAnnounce.text}</span>
          <button
            type="button"
            onClick={() => setAnnounceDismissedAt(classAnnounce.at)}
            className="shrink-0 rounded-full bg-forest/10 px-3 py-0.5 text-[10px] font-black text-forest hover:bg-forest/20"
            data-testid="class-announce-dismiss"
          >
            OK
          </button>
        </div>
      )}

      {/* Share Toast Banner */}
      {shareSuccessUrl && (
        <div className="bg-mint text-forest border-b border-mint-dark/20 px-4 py-2 text-center text-xs font-black animate-in fade-in">
          ✨ Share link copied! Friends and family can play at: <span className="underline">{shareSuccessUrl}</span>
        </div>
      )}

      {/* Real-Time Parent Encouragement Cheer Stamp Toast */}
      {activeCheer && (
        <div className="bg-gradient-to-r from-butter via-coral to-butter text-forest border-b-2 border-forest/20 px-4 py-2.5 shadow-lg animate-in slide-in-from-top duration-300 flex items-center justify-between">
          <div className="flex items-center gap-3 mx-auto">
            <span className="text-2xl animate-bounce">{activeCheer.emoji}</span>
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-wider bg-forest text-butter px-2 py-0.5 rounded-full mr-2">
                Parent Cheer from {activeCheer.senderName || "Family"}
              </span>
              <span className="font-black text-sm text-forest drop-shadow-sm">
                "{activeCheer.message}"
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveCheer(null)}
            className="text-forest/70 hover:text-forest p-1 rounded-full hover:bg-black/10 transition-colors"
            title="Dismiss cheer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Mission Status Bar */}
      <div className="msimbo-mission-bar">
        <span className="msimbo-pill font-mono">{progressLabel}</span>
        <div>
          <p className="msimbo-kicker">Njia ya Msimbo · Arusha</p>
          <h1>{isCoPilotActive ? "Family Co-Pilot Challenge" : copy.title}</h1>
        </div>
        <span className="msimbo-pill">{isCoPilotActive ? "Collect Stars & Reach Goal" : copy.goal}</span>

        {/* Story Quest Comic Cutscene Trigger */}
        <button
          type="button"
          onClick={() => {
            playPop();
            setIsStoryQuestOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border border-white/20 bg-white/10 text-butter hover:bg-white/20 transition-all shadow-sm"
          title="Open Bilingual Storybook Cutscene"
        >
          <Sparkles size={13} className="text-butter" />
          <span>Story Quest 📖</span>
        </button>

        {/* Tangible AR Code Scanner Trigger */}
        <button
          type="button"
          onClick={() => {
            playPop();
            setIsArScannerOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border border-white/20 bg-white/10 text-mint hover:bg-white/20 transition-all shadow-sm"
          title="Scan Physical Tangible Code Cards"
        >
          <QrCode size={13} className="text-mint" />
          <span>AR Cards 📸</span>
        </button>

        {/* Co-Pilot Toggle Button */}
        <button
          type="button"
          onClick={() => {
            playSnap();
            setIsCoPilotActive((c) => !c);
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black transition-all ${
            isCoPilotActive
              ? "bg-berry text-white shadow-sm ring-2 ring-white/40"
              : "border border-white/20 bg-white/10 text-cream hover:bg-white/20"
          }`}
          title="Toggle Family Co-Pilot Architect Mode (Key: C)"
        >
          <HeartHandshake size={13} className={isCoPilotActive ? "text-butter" : "text-berry"} />
          <span>{isCoPilotActive ? "Co-Pilot: ON" : "Co-Pilot Mode"}</span>
          <span className="kbd-badge">C</span>
        </button>

        <span className="msimbo-progress">
          <CheckCircle2 size={15} /> {completionLabel}
        </span>
      </div>

      {/* Master Developer Workbench (Evil Martians Layout) */}
      <div className="msimbo-layout">
        {/* Left Pane: Blockly Visual Logic Workspace */}
        <div ref={blocklyRef} className="msimbo-blockly" aria-label="Blockly coding workspace">
          {copy.steps && (
            <div className={`msimbo-guide ${guideOpen ? "" : "collapsed"}`}>
              {guideOpen ? (
                <>
                  <div className="msimbo-guide-head">
                    <span className="msimbo-guide-emoji">{mission.emoji}</span>
                    <p>{ui.guideTitle}</p>
                    <button
                      type="button"
                      className="msimbo-guide-close"
                      onClick={() => { playPop(); setGuideOpen(false); }}
                      aria-label="Close guide"
                    >
                      <X size={13} />
                    </button>
                  </div>
                  <ol className="msimbo-guide-steps">
                    {copy.steps.map((step, i) => (
                      <li key={i}>
                        <button
                          type="button"
                          className={`msimbo-guide-check ${checkedSteps.includes(i) ? "done" : ""}`}
                          onClick={() => {
                            playSnap();
                            setCheckedSteps((curr) => curr.includes(i) ? curr.filter((s) => s !== i) : [...curr, i]);
                          }}
                          aria-label={`Step ${i + 1}`}
                        >
                          {checkedSteps.includes(i) ? <Check size={12} /> : i + 1}
                        </button>
                        <span className={checkedSteps.includes(i) ? "done" : ""}>{step}</span>
                      </li>
                    ))}
                  </ol>
                  {checkedSteps.length === copy.steps.length && (
                    <p className="msimbo-guide-done"><CheckCircle2 size={13} /> {ui.guideDone}</p>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  className="msimbo-guide-reopen"
                  onClick={() => { playPop(); setGuideOpen(true); }}
                  aria-label="Open step guide"
                >
                  {mission.emoji} {checkedSteps.length}/{copy.steps.length}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Pane: Developer Execution & Runtime Deck */}
        <aside className="msimbo-aside">
          {/* Level Architect Co-Pilot Toolbench (when enabled) */}
          {isCoPilotActive && (
            <div className="rounded-2xl bg-berry/20 border-2 border-berry/40 p-3 text-cream">
              <div className="flex items-center justify-between pb-2 border-b border-berry/30">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-butter">Level Architect</span>
                  <p className="text-[11px] font-bold text-cream/70">Parent places puzzle items · Kid writes logic</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePresetMaze}
                    className="text-[10px] font-bold bg-white/20 text-cream px-2 py-0.5 rounded shadow-sm hover:bg-white/30"
                  >
                    🎲 Preset
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCoPilot}
                    className="text-[10px] font-bold bg-coral/80 text-white px-2 py-0.5 rounded shadow-sm hover:bg-coral"
                  >
                    <Trash2 size={10} className="inline mr-0.5" /> Clear
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <div className="inline-flex rounded-xl bg-black/40 p-0.5 text-xs font-black">
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setCoPilotTool("star");
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      coPilotTool === "star" ? "bg-butter text-forest" : "text-white/60 hover:text-white"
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
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      coPilotTool === "obstacle" ? "bg-coral text-white" : "text-white/60 hover:text-white"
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
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      coPilotTool === "flag" ? "bg-mint text-forest" : "text-white/60 hover:text-white"
                    }`}
                  >
                    🏁 Goal
                  </button>
                </div>
                <span className="text-xs font-bold text-butter">
                  {coPilotItems.filter((i) => i.type === "star" && !i.collected).length} ⭐ left
                </span>
              </div>
            </div>
          )}

          {/* Interactive Stage HUD (Heads-Up Display) */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-mint/80">Stage Viewport</span>
              <span className="font-mono text-[10px] text-cream/50">
                X: {Math.round(spritePosition.left / 28)} | Y: {Math.round(spritePosition.top / 28)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Gamepad Pairing Modal Button */}
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setIsGamepadModalOpen(true);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-black transition-colors ${
                  isGamepadConnected
                    ? "bg-butter text-forest shadow-sm ring-1 ring-mint"
                    : "bg-white/10 text-cream/90 hover:bg-white/20"
                }`}
                title="Connect Phone Gamepad Remote"
              >
                <Gamepad2 size={12} className={isGamepadConnected ? "animate-pulse" : ""} />
                <span>Phone Pad</span>
                {isGamepadConnected && <span className="size-1.5 rounded-full bg-forest animate-ping" />}
              </button>

              {/* Campfire Screen-Time Wind-Down Button */}
              <button
                type="button"
                onClick={toggleCampfire}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-black transition-colors ${
                  isCampfireActive
                    ? "bg-butter text-forest shadow-sm ring-1 ring-butter animate-pulse"
                    : "bg-white/10 text-cream/90 hover:bg-white/20"
                }`}
                title="Campfire Screen-Time Wind-Down (Crackle audio & twilight)"
              >
                <Flame size={12} className={isCampfireActive ? "text-forest" : "text-butter"} />
                <span>Campfire</span>
              </button>

              <div className="inline-flex rounded-xl bg-black/40 p-0.5 text-xs font-black border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    playSnap();
                    setStageMode("2d");
                  }}
                  className={`rounded-lg px-2 py-0.5 text-[11px] transition-colors ${
                    stageMode === "2d" ? "bg-mint text-forest font-black" : "text-white/60 hover:text-white"
                  }`}
                  title="2D Retro Canvas"
                >
                  🖼️ 2D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setStageMode("3d");
                  }}
                  className={`rounded-lg px-2 py-0.5 text-[11px] transition-colors ${
                    stageMode === "3d" ? "bg-mint text-forest font-black" : "text-white/60 hover:text-white"
                  }`}
                  title="3D Voxel World (Key: 3)"
                >
                  🧊 3D Voxel <span className="kbd-badge text-[9px] ml-1">3</span>
                </button>
              </div>

              {/* Arcade Fullscreen Mode Button */}
              <button
                type="button"
                onClick={() => {
                  playVictory();
                  setIsArcadeMaximized(true);
                }}
                className="grid size-7 place-items-center rounded-lg bg-white/10 text-cream/80 hover:bg-white/20 hover:text-white transition-colors"
                title="Open Arcade Fullscreen Presentation Mode"
              >
                <Maximize2 size={13} />
              </button>
            </div>
          </div>

          {/* Runtime Stage (2D Retro Canvas or 3D Voxel Sandbox) */}
          {stageMode === "2d" ? (
            <div className="msimbo-stage relative" aria-label="Mission stage">
              <div className="msimbo-stage-sky" />

              {/* Campfire Screen-Time Wind-Down Diorama Overlay */}
              {isCampfireActive && (
                <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-black/85 via-forest-deep/70 to-forest/60 flex flex-col justify-between p-3 backdrop-blur-[1px] animate-in fade-in duration-500">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="flex items-center gap-1.5 rounded-full bg-butter/20 px-2.5 py-0.5 text-butter border border-butter/30">
                      <Flame size={12} className="text-butter animate-pulse" /> Campfire Wind-Down
                    </span>
                    <span className="text-[10px] font-bold text-butter/80">✨ Twinkling Night Skies</span>
                  </div>
                  <div className="text-center my-auto">
                    <div className="text-3xl animate-bounce">🏕️ 🔥 🌌</div>
                    <p className="mt-1 text-xs font-black text-butter drop-shadow">
                      Screen-Time Wind-Down Active
                    </p>
                    <p className="text-[10px] font-semibold text-butter/70 max-w-xs mx-auto">
                      Gentle crackle sound · Good night, Nova!
                    </p>
                  </div>
                  <div className="flex justify-center text-[9px] font-mono text-butter/60">
                    Rest Cycle · Web Audio
                  </div>
                </div>
              )}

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
                        className="rounded border border-dashed border-white/20 hover:border-butter/60 hover:bg-butter/10 transition-colors"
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
          ) : (
            <div className="relative h-[200px] overflow-hidden rounded-2xl border-2 border-white/15 bg-black/50 shadow-inner">
              <VoxelWorld
                spritePosition={spritePosition}
                bubble={bubble}
                bubbleVisible={bubbleVisible}
                emoji={mission.emoji}
                coPilotItems={isCoPilotActive ? coPilotItems : undefined}
                peers={plazaPeers}
              />

              {/* Campfire Screen-Time Wind-Down Diorama Overlay */}
              {isCampfireActive && (
                <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-black/85 via-forest-deep/70 to-forest/60 flex flex-col justify-between p-3 backdrop-blur-[1px] animate-in fade-in duration-500">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="flex items-center gap-1.5 rounded-full bg-butter/20 px-2.5 py-0.5 text-butter border border-butter/30">
                      <Flame size={12} className="text-butter animate-pulse" /> Campfire Wind-Down
                    </span>
                    <span className="text-[10px] font-bold text-butter/80">✨ Twinkling Night Skies</span>
                  </div>
                  <div className="text-center my-auto">
                    <div className="text-3xl animate-bounce">🏕️ 🔥 🌌</div>
                    <p className="mt-1 text-xs font-black text-butter drop-shadow">
                      Screen-Time Wind-Down Active
                    </p>
                    <p className="text-[10px] font-semibold text-butter/70 max-w-xs mx-auto">
                      Gentle crackle sound · Good night, Nova!
                    </p>
                  </div>
                  <div className="flex justify-center text-[9px] font-mono text-butter/60">
                    Rest Cycle · Web Audio
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Dev Console Tabs (Evil Martians Multi-Context) */}
          <div className="rounded-2xl bg-[#07130f] border-2 border-white/10 overflow-hidden shadow-lg flex flex-col h-[220px]">
            {/* Tab Navigation */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0a1b16] px-3 py-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playSnap();
                    setActiveDevTab("code");
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                    activeDevTab === "code" ? "bg-mint text-forest" : "text-white/60 hover:text-white"
                  }`}
                >
                  <Code2 size={12} /> Dual-Code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSnap();
                    setActiveDevTab("terminal");
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                    activeDevTab === "terminal" ? "bg-mint text-forest" : "text-white/60 hover:text-white"
                  }`}
                >
                  <Terminal size={12} /> Terminal Log
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSnap();
                    setActiveDevTab("story");
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                    activeDevTab === "story" ? "bg-mint text-forest" : "text-white/60 hover:text-white"
                  }`}
                >
                  <Bot size={12} /> Mission Lore
                </button>
              </div>

              {activeDevTab === "code" && (
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-lg bg-black/40 p-0.5">
                    <button
                      type="button"
                      onClick={() => setDualCodeLang("python")}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        dualCodeLang === "python" ? "bg-butter text-forest font-black" : "text-white/60 hover:text-white"
                      }`}
                    >
                      Python
                    </button>
                    <button
                      type="button"
                      onClick={() => setDualCodeLang("javascript")}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        dualCodeLang === "javascript" ? "bg-butter text-forest font-black" : "text-white/60 hover:text-white"
                      }`}
                    >
                      JS
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-white/70 hover:text-white bg-white/10 px-2 py-0.5 rounded"
                  >
                    {copiedCode ? <Check size={11} className="text-mint" /> : <Copy size={11} />}
                    {copiedCode ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>

            {/* Tab 1: Live Dual-Code Inspector */}
            {activeDevTab === "code" && (
              <div className="flex-1 flex flex-col p-2.5 font-mono text-[11px] overflow-hidden">
                <pre className="flex-1 overflow-auto text-mint selection:bg-berry selection:text-white leading-5">
                  {dualCodeLang === "python" ? livePythonCode : liveJsCode}
                </pre>
                <div className="border-t border-white/10 pt-1.5 text-[10px] text-white/50 flex items-center justify-between">
                  <span>{dualCodeLang === "python" ? "Clean Python indentation synced live" : "Standard JavaScript ES6 output"}</span>
                  <span className="text-butter font-bold">✨ Real-Time AST</span>
                </div>
              </div>
            )}

            {/* Tab 2: Hacker Terminal Logs */}
            {activeDevTab === "terminal" && (
              <div className="flex-1 p-2.5 font-mono text-[11px] overflow-y-auto space-y-1">
                {terminalLogs.map((log, i) => (
                  <div key={i} className="flex items-start gap-2 text-[10px] leading-4">
                    <span className="text-white/40">{log.time}</span>
                    <span
                      className={`font-black ${
                        log.type === "ast"
                          ? "text-butter"
                          : log.type === "move"
                          ? "text-mint"
                          : log.type === "sound"
                          ? "text-lilac"
                          : log.type === "say"
                          ? "text-mint"
                          : log.type === "error"
                          ? "text-coral"
                          : "text-mint"
                      }`}
                    >
                      {log.text}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 3: Mission Lore & Speech */}
            {activeDevTab === "story" && (
              <div className="flex-1 p-3 overflow-y-auto flex flex-col justify-between">
                <p className="text-sm leading-6 text-cream/90">{copy.story}</p>
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="text-[10px] text-white/50">Narrated in {language === "sw" ? "Swahili" : "English"}</span>
                  <button
                    type="button"
                    onClick={speakStory}
                    className="inline-flex items-center gap-1.5 rounded-full bg-mint/20 px-3 py-1 text-xs font-bold text-mint hover:bg-mint/30"
                  >
                    <Volume2 size={13} /> Read Aloud
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Power User Dev Action Dock (Immediate Context) */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={runBlocks}
              className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-butter font-black text-forest shadow-[0_4px_0_#A87B1B] transition-all hover:bg-butter/90 hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
              title="Run Code (Spacebar)"
            >
              <Play size={15} className="fill-current" />
              <span>RUN PROGRAM</span>
              <span className="kbd-badge">Space</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSnap();
                resetStage();
                setLogText("Stage reset to start [X: 0, Y: 0].");
              }}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 text-xs font-black text-cream hover:bg-white/20 transition-all hover:-translate-y-0.5"
              title="Reset Position (Key: R)"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
              <span className="kbd-badge">R</span>
            </button>
          </div>

          {/* Speed & Auxiliary Controls */}
          <div className="flex items-center justify-between px-1 text-xs font-bold text-white/60">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-white/40">Turbo Speed:</span>
              <div className="inline-flex rounded-lg bg-black/40 p-0.5 border border-white/10">
                {[1, 2, 4].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => {
                      playPop();
                      setTurboSpeed(spd as 1 | 2 | 4);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      turboSpeed === spd ? "bg-butter text-forest" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
              <span className="kbd-badge">T</span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px]">
              <span
                className={`inline-block size-2 rounded-full ${
                  runState === "ok" ? "bg-mint" : runState === "bad" ? "bg-coral" : "bg-butter"
                }`}
              />
              <span className="capitalize">{runState === "ok" ? "Verified" : runState === "bad" ? "Collision" : "Ready"}</span>
            </div>
          </div>

          {/* Status Diagnostic Message */}
          <div className={`msimbo-log ${runState}`} aria-live="polite">
            {logText}
          </div>

          {/* Footer Safety Notice */}
          <div className="msimbo-safety">
            <ShieldCheck size={16} />
            <span>Zero-PII COPPA Sandbox: All creations belong solely to your 3-icon passcode.</span>
          </div>
        </aside>
      </div>

      {/* Fullscreen Arcade Mode Station (Interactive Game Station) */}
      {isArcadeMaximized && (
        <div className="arcade-modal-overlay animate-in fade-in duration-200 flex flex-col justify-between">
          {/* Top Arcade Station Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            {/* Level Selector */}
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-mint text-forest font-black text-lg">
                🕹️
              </span>
              <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={handlePrevMission}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
                  title="Previous Mission (Key: P)"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="px-2 text-center">
                  <span className="block text-[10px] font-black uppercase text-butter tracking-wider">
                    Mission {mission.id} of {msimboMissions.length}
                  </span>
                  <span className="text-xs font-black text-cream truncate max-w-[140px] block">
                    {copy.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleNextMission}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
                  title="Next Mission (Key: N)"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Live Telemetry: Hearts, Stars, Score, Timer */}
            <div className="flex items-center gap-2.5">
              {/* Hearts */}
              <div className="flex items-center gap-1 rounded-xl bg-black/40 px-3 py-1.5 border border-white/10" title="Player Health">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} className={`text-sm ${i < arcadeHearts ? "text-coral animate-pulse" : "opacity-30"}`}>
                    ❤️
                  </span>
                ))}
              </div>

              {/* Stars */}
              <div className="flex items-center gap-1.5 rounded-xl bg-black/40 px-3 py-1.5 border border-white/10 text-xs font-black text-butter">
                <span>⭐</span>
                <span>{collectedStarsCount} / {Math.max(1, totalStarsCount)}</span>
              </div>

              {/* Score */}
              <div className="flex items-center gap-1.5 rounded-xl bg-black/40 px-3 py-1.5 border border-white/10 text-xs font-black text-mint">
                <Trophy size={13} className="text-butter" />
                <span>{arcadeScore} pts</span>
              </div>

              {/* Speedrun Timer */}
              <div className="flex items-center gap-1.5 rounded-xl bg-black/40 px-3 py-1.5 border border-white/10 text-xs font-mono font-black text-mint">
                <Timer size={13} />
                <span>
                  {Math.floor(arcadeTimer / 60)}:{(arcadeTimer % 60).toString().padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Character Skins & Controls */}
            <div className="flex items-center gap-2">
              {/* Skin Picker */}
              <div className="inline-flex rounded-xl bg-black/40 p-0.5 border border-white/10">
                {(
                  [
                    { id: "tiger", emoji: "🐯", title: "Nova Tiger" },
                    { id: "bajaj", emoji: "🚌", title: "Arusha Bajaj" },
                    { id: "giraffe", emoji: "🦒", title: "Twiga Giraffe" },
                    { id: "elephant", emoji: "🐘", title: "Tembo Elephant" },
                    { id: "rocket", emoji: "🚀", title: "Astro Rocket" },
                  ] as const
                ).map((skin) => (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() => {
                      playPop();
                      setCharacterSkin(skin.id);
                    }}
                    className={`rounded-lg px-2 py-0.5 text-xs transition-transform ${
                      characterSkin === skin.id ? "bg-butter text-forest scale-110 shadow-sm" : "opacity-60 hover:opacity-100"
                    }`}
                    title={skin.title}
                  >
                    {skin.emoji}
                  </button>
                ))}
              </div>

              {/* 2D / 3D Switch */}
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  setStageMode((m) => (m === "3d" ? "2d" : "3d"));
                }}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-cream text-xs font-black transition-colors"
              >
                {stageMode === "3d" ? "🧊 3D" : "🖼️ 2D"}
              </button>

              {/* Reset Button */}
              <button
                type="button"
                onClick={() => resetArcadeLevel()}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-cream"
                title="Restart Level (Key: R)"
              >
                <RotateCcw size={14} />
              </button>

              {/* Exit Button */}
              <button
                type="button"
                onClick={() => setIsArcadeMaximized(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-cream hover:bg-white/20"
                title="Exit Arcade (Key: Esc)"
              >
                <Minimize2 size={13} /> Exit <span className="kbd-badge text-[9px]">Esc</span>
              </button>
            </div>
          </div>

          {/* Center Screen Viewport with Overlays */}
          <div className="flex-1 my-3 overflow-hidden rounded-3xl border-4 border-forest bg-black/60 relative">
            {stageMode === "3d" ? (
              <VoxelWorld
                spritePosition={spritePosition}
                bubble={bubble}
                bubbleVisible={bubbleVisible}
                emoji={mission.emoji}
                coPilotItems={isCoPilotActive ? coPilotItems : undefined}
                characterSkin={characterSkin}
                peers={plazaPeers}
              />
            ) : (
              <div className="w-full h-full relative bg-gradient-to-b from-[#16362e] to-[#0d221c] p-6">
                {/* Render Grid Items in 2D */}
                {coPilotItems.map((item) => (
                  <div
                    key={item.id}
                    style={{ left: 32 + item.x * 76, top: 32 + item.y * 56 }}
                    className={`absolute z-10 text-3xl pointer-events-none transition-all duration-300 ${
                      item.collected ? "scale-0 opacity-0" : "scale-100 opacity-100 animate-bounce"
                    }`}
                  >
                    {item.type === "star" ? "⭐" : item.type === "obstacle" ? "🚧" : "🏁"}
                  </div>
                ))}
                <div className="msimbo-sprite text-5xl" style={{ left: spritePosition.left * 2, top: spritePosition.top * 2 }}>
                  {characterSkin === "bajaj"
                    ? "🚌"
                    : characterSkin === "giraffe"
                    ? "🦒"
                    : characterSkin === "elephant"
                    ? "🐘"
                    : characterSkin === "rocket"
                    ? "🚀"
                    : mission.emoji}
                </div>
                {bubbleVisible && <div className="msimbo-bubble text-base">{bubble}</div>}
              </div>
            )}

            {/* Victory Win Modal Overlay */}
            {arcadeGameStatus === "won" && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-200">
                <div className="w-full max-w-sm rounded-[32px] border-4 border-butter bg-forest p-6 text-center text-cream shadow-2xl">
                  <span className="text-5xl animate-bounce inline-block mb-2">🏆</span>
                  <div className="inline-block rounded-full bg-butter px-3 py-1 text-xs font-black uppercase text-forest tracking-wider mb-2">
                    Mission Accomplished!
                  </div>
                  <h3 className="text-2xl font-black text-cream">Level Complete!</h3>
                  <p className="mt-1 text-xs font-bold text-mint">
                    Hongera sana! Fantastic computational problem solving!
                  </p>

                  <div className="my-4 grid grid-cols-3 gap-2 rounded-2xl bg-black/30 p-3 border border-white/10 text-xs">
                    <div>
                      <span className="text-[10px] text-cream/60 block">Stars</span>
                      <span className="text-base font-black text-butter">⭐ {collectedStarsCount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-cream/60 block">Score</span>
                      <span className="text-base font-black text-mint">+{arcadeScore}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-cream/60 block">Time</span>
                      <span className="text-base font-black text-mint">
                        {Math.floor(arcadeTimer / 60)}:{(arcadeTimer % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleNextMission}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-butter font-black text-forest shadow-[0_3px_0_#A87B1B] hover:bg-butter/90 active:translate-y-0.5 transition-all text-xs"
                    >
                      <span>Next Mission</span>
                      <ChevronRight size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => resetArcadeLevel()}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-white/10 text-xs font-bold text-cream hover:bg-white/20 transition-colors"
                    >
                      <RotateCcw size={12} /> Play Level Again
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Game Over Out of Hearts Overlay */}
            {arcadeGameStatus === "gameover" && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-200">
                <div className="w-full max-w-sm rounded-[32px] border-4 border-coral bg-[#1f0d0c] p-6 text-center text-cream shadow-2xl">
                  <span className="text-5xl animate-bounce inline-block mb-2">💥</span>
                  <div className="inline-block rounded-full bg-coral px-3 py-1 text-xs font-black uppercase text-white tracking-wider mb-2">
                    Obstacle Collision!
                  </div>
                  <h3 className="text-2xl font-black text-cream">Out of Hearts</h3>
                  <p className="mt-1 text-xs font-bold text-coral-light/80">
                    Nova bumped into hurdles! Review your path to avoid obstacles.
                  </p>

                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => resetArcadeLevel()}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-coral font-black text-white shadow-[0_3px_0_#A03B2C] hover:bg-coral-dark active:translate-y-0.5 transition-all text-xs"
                    >
                      <RotateCcw size={14} /> Retry Mission
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsArcadeMaximized(false)}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-white/10 text-xs font-bold text-cream hover:bg-white/20 transition-colors"
                    >
                      Exit to Code Editor
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Arcade Touch Controller & Action Deck */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            {/* Touch Virtual D-Pad (for iPad & Mobile Gamers) */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-black uppercase text-white/40 mr-1.5">Direct Drive:</span>
              <button
                type="button"
                onClick={() => handleArcadeMove("left")}
                className="grid size-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20 text-cream active:scale-95 transition-all"
                title="Steer Left (Key: A or Left Arrow)"
              >
                ◀
              </button>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleArcadeMove("up")}
                  className="grid size-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20 text-cream active:scale-95 transition-all"
                  title="Steer Up (Key: W or Up Arrow)"
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => handleArcadeMove("down")}
                  className="grid size-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20 text-cream active:scale-95 transition-all"
                  title="Steer Down (Key: S or Down Arrow)"
                >
                  ▼
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleArcadeMove("right")}
                className="grid size-9 place-items-center rounded-xl bg-white/10 hover:bg-white/20 text-cream active:scale-95 transition-all"
                title="Steer Right (Key: D or Right Arrow)"
              >
                ▶
              </button>
            </div>

            {/* Middle Co-Op Telemetry & Hints */}
            <div className="flex items-center gap-2 text-xs font-bold text-white/60">
              <span className="hidden sm:inline">⌨️ Steer with Arrow Keys or W-A-S-D · Space to Jump</span>
              {isGamepadConnected ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/20 px-3 py-1 text-[11px] font-black text-mint border border-mint/30">
                  <Gamepad2 size={13} className="animate-pulse" /> Phone Gamepad Connected!
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsGamepadModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black text-mint hover:bg-white/20 transition-colors"
                >
                  <Gamepad2 size={13} /> Pair Phone Controller
                </button>
              )}
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playBoing();
                  setBubble("Jump! 🦘");
                  setBubbleVisible(true);
                  setTimeout(() => setBubbleVisible(false), 1200);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-coral px-4 text-xs font-black text-white hover:bg-coral/90 active:scale-95 transition-all shadow-sm"
              >
                🦘 JUMP
              </button>
              <button
                type="button"
                onClick={runBlocks}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-butter px-5 text-xs font-black text-forest hover:bg-butter/90 active:scale-95 transition-all shadow-sm"
              >
                <Play size={13} className="fill-current" /> RUN CODE <span className="kbd-badge text-[9px]">Space</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2-Player Family Phone Gamepad Pairing Modal */}
      {isGamepadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-[28px] border-4 border-mint/40 bg-[#0d221c] p-6 text-cream shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-butter text-forest font-black">
                  🎮
                </span>
                <div>
                  <h3 className="text-base font-black text-cream">Family Phone Controller</h3>
                  <p className="text-[11px] font-bold text-mint">Two-Player Co-Op & Parental Remote</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsGamepadModalOpen(false)}
                className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 text-center">
                <p className="text-xs font-bold text-cream/70 mb-2">
                  Open this link on any smartphone or tablet browser:
                </p>
                <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl">
                  <input
                    type="text"
                    readOnly
                    value={`${typeof window !== "undefined" ? window.location.origin : ""}/gamepad/${currentRoomSlug}`}
                    className="flex-1 bg-transparent text-xs font-mono text-mint select-all outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      navigator.clipboard?.writeText(
                        `${window.location.origin}/gamepad/${currentRoomSlug}`
                      );
                      setCopiedGamepadUrl(true);
                      setTimeout(() => setCopiedGamepadUrl(false), 2500);
                    }}
                    className="inline-flex items-center gap-1 bg-butter text-forest font-black px-3 py-1.5 rounded-lg text-xs hover:bg-butter/90 transition-colors"
                  >
                    {copiedGamepadUrl ? <Check size={12} /> : <Copy size={12} />}
                    {copiedGamepadUrl ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-butter font-black">🕹️ Virtual D-Pad</p>
                  <p className="text-[10px] text-cream/60 mt-1">Steer Nova up, down, left, right in real time.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-coral font-black">🎉 Cheer & Turbo</p>
                  <p className="text-[10px] text-cream/60 mt-1">Cheer on your kid's code or speed up runs!</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                <span className="flex items-center gap-1.5 text-cream/70">
                  <span className={`size-2.5 rounded-full ${isGamepadConnected ? "bg-mint animate-ping" : "bg-white/30"}`} />
                  {isGamepadConnected ? "Phone Gamepad Connected!" : "Waiting for phone connection..."}
                </span>
                <Link
                  to={`/gamepad/${currentRoomSlug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-mint font-black hover:underline"
                >
                  Test Here <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Passcode Modal for 3-Icon Passcode Room Access */}
      <PasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={(room) => {
          setActiveRoom(room);
          setLogText(`Welcome to your secret room! Saved as ${room.roomSlug}`);
        }}
      />

      {/* Tangible AR Code Scanner Modal */}
      <ArScannerModal
        isOpen={isArScannerOpen}
        onClose={() => setIsArScannerOpen(false)}
        onImportBlocks={handleImportArBlocks}
      />

      {/* Storybook Quest Comic Cutscene Modal */}
      <StoryQuestModal
        isOpen={isStoryQuestOpen}
        quest={STORY_QUESTS[mission.id] || STORY_QUESTS[1]}
        language={language}
        onClose={() => setIsStoryQuestOpen(false)}
        onStartMission={() => {
          setIsStoryQuestOpen(false);
          runBlocks();
        }}
      />

      {/* Journey Map — the whole Arusha trail */}
      {journeyOpen && (
        <div className="msimbo-journey" role="dialog" aria-label={ui.journeyTitle}>
          <div className="msimbo-journey-card">
            <div className="msimbo-journey-head">
              <div>
                <p className="msimbo-journey-kicker">{ui.journeySub}</p>
                <h2 className="msimbo-journey-title">{ui.journeyTitle} · {completionLabel}</h2>
              </div>
              <button
                type="button"
                className="msimbo-guide-close"
                onClick={() => { playPop(); setJourneyOpen(false); }}
                aria-label="Close map"
              >
                <X size={14} />
              </button>
            </div>
            <div className="msimbo-journey-trail">
              {msimboMissions.map((m, i) => {
                const done = completedMissions.includes(m.id);
                const current = i === missionIndex;
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`msimbo-journey-stop ${done ? "done" : ""} ${current ? "current" : ""}`}
                    onClick={() => {
                      playSnap();
                      setMissionIndex(i);
                      setJourneyOpen(false);
                    }}
                  >
                    <span className="msimbo-journey-emoji">{done ? "⭐" : m.emoji}</span>
                    <span className="msimbo-journey-num">{m.id}</span>
                    <span className="msimbo-journey-name">{m[language].title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
