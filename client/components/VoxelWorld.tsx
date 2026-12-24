import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import {
  Compass,
  Glasses,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunset,
} from "lucide-react";
import { playCoin, playPop, playSnap, playVictory } from "@/lib/soundFx";
import {
  AvatarMood,
  getAvatarMoodTransform,
  resolveAvatarMood,
} from "@/lib/avatarMoods";
import { VoxelConfetti } from "./VoxelConfetti";

export interface CoPilotItem {
  id: string;
  x: number; // 0..5
  y: number; // 0..3
  type: "star" | "obstacle" | "flag";
  collected?: boolean;
}

export interface PeerAvatar {
  id: string;
  name?: string;
  skin?: "tiger" | "bajaj" | "giraffe" | "elephant" | "rocket" | string;
  x?: number;
  y?: number;
  z?: number;
  position?: [number, number, number];
  chatBubble?: string;
}

export interface VoxelWorldProps {
  spritePosition: { left: number; top: number };
  bubble: string;
  bubbleVisible: boolean;
  emoji?: string;
  coPilotItems?: CoPilotItem[];
  characterSkin?: "tiger" | "bajaj" | "giraffe" | "elephant" | "rocket";
  peers?: PeerAvatar[];
  isVictory?: boolean;
  mood?: AvatarMood;
}

function VoxelStar({ position, collected }: { position: [number, number, number]; collected?: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 2.5;
      meshRef.current.position.y = position[1] + 0.35 + Math.sin(state.clock.getElapsedTime() * 3) * 0.08;
    }
  });
  if (collected) return null;
  return (
    <mesh ref={meshRef} position={[position[0], position[1] + 0.35, position[2]]} castShadow>
      <octahedronGeometry args={[0.26, 0]} />
      <meshStandardMaterial color="#FFD700" roughness={0.2} metalness={0.7} emissive="#FFA500" emissiveIntensity={0.4} />
    </mesh>
  );
}

function VoxelObstacle({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.55, 0.6, 0.55]} />
        <meshStandardMaterial color="#E86755" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.58, 0.18, 0.58]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
    </group>
  );
}

function VoxelFlag({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.0, 8]} />
        <meshStandardMaterial color="#2B3A4A" />
      </mesh>
      <mesh position={[0.2, 0.85, 0]} castShadow>
        <boxGeometry args={[0.36, 0.22, 0.04]} />
        <meshStandardMaterial color="#2ECC71" emissive="#27AE60" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Voxel Character representing Nova / Kid Avatar or Plaza Peer
 */
function VoxelCharacter({
  position,
  bubble,
  bubbleVisible,
  emoji,
  characterSkin,
  isRestTime,
  isPeer,
  nameTag,
  mood,
  isVictory,
}: {
  position: [number, number, number];
  bubble?: string;
  bubbleVisible?: boolean;
  emoji?: string;
  characterSkin?: "tiger" | "bajaj" | "giraffe" | "elephant" | "rocket" | string;
  isRestTime?: boolean;
  isPeer?: boolean;
  nameTag?: string;
  mood?: AvatarMood;
  isVictory?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(new THREE.Vector3(...position));

  // Determine skin colors safely
  const validSkins: Array<"tiger" | "bajaj" | "giraffe" | "elephant" | "rocket"> = [
    "tiger",
    "bajaj",
    "giraffe",
    "elephant",
    "rocket",
  ];
  const rawSkin =
    characterSkin ||
    (emoji === "🚌"
      ? "bajaj"
      : emoji === "🦒"
      ? "giraffe"
      : emoji === "🐘"
      ? "elephant"
      : emoji === "🚀"
      ? "rocket"
      : "tiger");

  const skin = validSkins.includes(rawSkin as any)
    ? (rawSkin as "tiger" | "bajaj" | "giraffe" | "elephant" | "rocket")
    : "tiger";

  const colors = {
    tiger: { body: "#E87A38", head: "#F28E2B", accent: "#FFF1D0", ears: "#C45C26" },
    bajaj: { body: "#F1C40F", head: "#F39C12", accent: "#2C3E50", ears: "#E67E22" },
    giraffe: { body: "#F5B041", head: "#F39C12", accent: "#FDEBD0", ears: "#B9770E" },
    elephant: { body: "#7F8C8D", head: "#95A5A6", accent: "#BDC3C7", ears: "#566573" },
    rocket: { body: "#E86755", head: "#ECF0F1", accent: "#2E806B", ears: "#A83818" },
  }[skin];

  // Update target position when prop changes
  targetPos.current.set(position[0], position[1], position[2]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Check distance to target to determine if avatar is actively moving
    const dx = targetPos.current.x - groupRef.current.position.x;
    const dz = targetPos.current.z - groupRef.current.position.z;
    const isMoving = dx * dx + dz * dz > 0.005;

    // Resolve living avatar mood
    const activeMood: AvatarMood =
      mood ||
      resolveAvatarMood({
        isVictory,
        isMoving,
        hasSpeechBubble: Boolean(bubbleVisible && bubble),
        isRestTime,
      });

    // Compute animated mood transforms (breathing scale pulse, run wiggle, think tilt, spin/jump)
    const animTime = isRestTime ? t * 0.6 : t;
    const transform = getAvatarMoodTransform(activeMood, animTime);

    // Smooth interpolation towards target position (lerp)
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetPos.current.x,
      0.15
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetPos.current.z,
      0.15
    );
    groupRef.current.position.y = (targetPos.current.y || 0) + transform.position[1];

    // Rotational transform (running wiggle, thinking tilt, celebratory spin)
    groupRef.current.rotation.x = transform.rotation[0];
    groupRef.current.rotation.y = transform.rotation[1];
    groupRef.current.rotation.z = transform.rotation[2];

    // Scale pulse (breathing expand/contract, celebratory squash and stretch)
    groupRef.current.scale.set(
      transform.scale[0],
      transform.scale[1],
      transform.scale[2]
    );
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Voxel Body */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.7, 0.6, 0.6]} />
        <meshStandardMaterial color={colors.body} roughness={0.4} />
      </mesh>

      {/* Voxel Head */}
      <mesh position={[0, 0.95, 0.1]} castShadow>
        <boxGeometry args={[0.65, 0.55, 0.55]} />
        <meshStandardMaterial color={colors.head} roughness={0.4} />
      </mesh>

      {/* Voxel Snout / Nose */}
      <mesh position={[0, 0.85, 0.4]}>
        <boxGeometry args={[0.3, 0.22, 0.2]} />
        <meshStandardMaterial color={colors.accent} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.92, 0.5]}>
        <boxGeometry args={[0.1, 0.08, 0.05]} />
        <meshStandardMaterial color="#222222" />
      </mesh>

      {/* Voxel Eyes */}
      <mesh position={[-0.18, 1.05, 0.38]}>
        <boxGeometry args={[0.09, 0.09, 0.05]} />
        <meshStandardMaterial color="#19352D" />
      </mesh>
      <mesh position={[0.18, 1.05, 0.38]}>
        <boxGeometry args={[0.09, 0.09, 0.05]} />
        <meshStandardMaterial color="#19352D" />
      </mesh>

      {/* Voxel Ears / Fins / Details */}
      <mesh position={[-0.24, 1.3, 0.05]}>
        <boxGeometry args={[0.18, 0.22, 0.12]} />
        <meshStandardMaterial color={colors.ears} />
      </mesh>
      <mesh position={[0.24, 1.3, 0.05]}>
        <boxGeometry args={[0.18, 0.22, 0.12]} />
        <meshStandardMaterial color={colors.ears} />
      </mesh>

      {/* Paws */}
      <mesh position={[-0.25, 0.1, 0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color={colors.accent} />
      </mesh>
      <mesh position={[0.25, 0.1, 0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color={colors.accent} />
      </mesh>
      <mesh position={[-0.25, 0.1, -0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color={colors.accent} />
      </mesh>
      <mesh position={[0.25, 0.1, -0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color={colors.accent} />
      </mesh>

      {/* Tail */}
      <mesh position={[0, 0.6, -0.38]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.14, 0.14, 0.35]} />
        <meshStandardMaterial color={colors.ears} />
      </mesh>

      {/* Floating 3D Speech Bubble and Name Tag */}
      {(bubbleVisible && bubble) || isRestTime || (isPeer && nameTag) ? (
        <Html position={[0, 1.7, 0]} center distanceFactor={8}>
          <div className="pointer-events-none select-none flex flex-col items-center">
            {isPeer && nameTag && (
              <span className="rounded-full bg-forest/85 px-2 py-0.5 text-[9px] font-bold text-cream mb-0.5 shadow-sm whitespace-nowrap">
                {nameTag}
              </span>
            )}
            {((bubbleVisible && bubble) || isRestTime) && (
              <div className="rounded-2xl border-2 border-forest bg-white px-3.5 py-1.5 text-xs font-black text-forest shadow-lg whitespace-nowrap animate-bounce">
                <span className="mr-1">{isRestTime ? "🌙" : emoji || "💬"}</span>{" "}
                {isRestTime ? "Great coding! Time to rest your eyes 🌟" : bubble}
              </div>
            )}
          </div>
        </Html>
      ) : null}
    </group>
  );
}

/**
 * Render a multiplayer peer avatar in the 3D voxel plaza
 */
function VoxelPeerAvatar({ peer }: { peer: PeerAvatar }) {
  const px = peer.position ? peer.position[0] : (peer.x ?? 0);
  const py = peer.position ? peer.position[1] : (peer.y ?? 0);
  const pz = peer.position ? peer.position[2] : (peer.z ?? 0);
  const skin = peer.skin as "tiger" | "bajaj" | "giraffe" | "elephant" | "rocket" | undefined;
  const hasChat = Boolean(peer.chatBubble && peer.chatBubble.trim().length > 0);

  return (
    <VoxelCharacter
      key={peer.id}
      position={[px, py, pz]}
      bubble={peer.chatBubble || ""}
      bubbleVisible={hasChat}
      emoji="💬"
      characterSkin={skin}
      isPeer={true}
      nameTag={peer.name}
    />
  );
}

/**
 * Decorative Voxel Sunflower / Tree
 */
function VoxelPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Stem */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.12, 0.8, 0.12]} />
        <meshStandardMaterial color="#3A7D44" />
      </mesh>
      {/* Leaves */}
      <mesh position={[0.15, 0.35, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.25, 0.08, 0.15]} />
        <meshStandardMaterial color="#4C9A57" />
      </mesh>
      <mesh position={[-0.15, 0.25, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.25, 0.08, 0.15]} />
        <meshStandardMaterial color="#4C9A57" />
      </mesh>
      {/* Sunflower Blossom / Head */}
      <mesh position={[0, 0.85, 0.05]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.15]} />
        <meshStandardMaterial color="#F7C844" /> {/* Butter Gold */}
      </mesh>
      {/* Center Seed */}
      <mesh position={[0, 0.85, 0.14]}>
        <boxGeometry args={[0.25, 0.25, 0.05]} />
        <meshStandardMaterial color="#5C3D24" />
      </mesh>
    </group>
  );
}

/**
 * Voxel Grid Ground Plane (Checkerboard grass blocks)
 */
function VoxelGrid() {
  const size = 9;
  const half = Math.floor(size / 2);
  const tiles: React.ReactNode[] = [];

  for (let x = -half; x <= half; x++) {
    for (let z = -half; z <= half; z++) {
      const isEven = (x + z) % 2 === 0;
      const color = isEven ? "#63A355" : "#559447"; // Lush grass shades
      tiles.push(
        <mesh
          key={`${x}:${z}`}
          position={[x * 0.9, -0.15, z * 0.9]}
          receiveShadow
        >
          <boxGeometry args={[0.88, 0.3, 0.88]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      );
    }
  }

  return <group>{tiles}</group>;
}

/**
 * Gyroscope "Magic Window" Camera Controller
 */
function GyroCameraController({
  enabled,
  orientationRef,
}: {
  enabled: boolean;
  orientationRef: React.MutableRefObject<{ beta: number; gamma: number }>;
}) {
  const { camera } = useThree();

  useFrame(() => {
    if (!enabled) return;
    // Beta = pitch (-180..180), Gamma = roll (-90..90)
    const targetX = 3.5 + (orientationRef.current.gamma / 45) * 2;
    const targetY = 4.5 + ((orientationRef.current.beta - 45) / 45) * 2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, Math.max(1.8, targetY), 0.08);
    camera.lookAt(0, 0.6, 0);
  });

  return null;
}

export function VoxelWorld({
  spritePosition,
  bubble,
  bubbleVisible,
  emoji,
  coPilotItems,
  characterSkin,
  peers,
  isVictory,
  mood,
}: VoxelWorldProps) {
  // Map 2D pixel coordinates (left: 8..250, top: 8..120) to 3D world coords
  const x3d = (spritePosition.left - 120) / 32;
  const z3d = (spritePosition.top - 70) / 32;

  // Spatial Modes State
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [stereoMode, setStereoMode] = useState(false);
  const [lightingMode, setLightingMode] = useState<"day" | "sunset">("day");
  const [vrTimerSeconds, setVrTimerSeconds] = useState(0);
  const [isRestNoticeVisible, setIsRestNoticeVisible] = useState(false);
  const [webXrAvailable, setWebXrAvailable] = useState(false);
  const [manualCelebration, setManualCelebration] = useState(false);

  // Victory celebration state (detected from victory prop, celebration bubbles, or manual HUD toggle)
  const isVictoryFromBubble = Boolean(
    bubble && (bubble.includes("VICTORY") || bubble.includes("🎉") || bubble.includes("🏆"))
  );
  const isVictoryActive = Boolean(isVictory || isVictoryFromBubble || manualCelebration);

  const orientationRef = useRef<{ beta: number; gamma: number }>({ beta: 45, gamma: 0 });
  const orbitRef = useRef<any>(null);

  // Check WebXR Device API availability
  useEffect(() => {
    if (typeof navigator !== "undefined" && "xr" in navigator && (navigator as any).xr) {
      (navigator as any).xr
        .isSessionSupported("immersive-vr")
        .then((supported: boolean) => setWebXrAvailable(supported))
        .catch(() => setWebXrAvailable(false));
    }
  }, []);

  // VR Session Timer (15-minute eye comfort guidance)
  useEffect(() => {
    const timer = setInterval(() => {
      setVrTimerSeconds((s) => {
        const next = s + 1;
        // At 15 minutes (900 seconds), trigger gentle eye rest notification and golden sunset mode
        if (next === 900) {
          playCoin();
          setLightingMode("sunset");
          setIsRestNoticeVisible(true);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Handle Gyro Toggle with Permission Request
  const handleToggleGyro = async () => {
    playPop();
    if (!gyroEnabled) {
      if (
        typeof DeviceOrientationEvent !== "undefined" &&
        typeof (DeviceOrientationEvent as any).requestPermission === "function"
      ) {
        try {
          const res = await (DeviceOrientationEvent as any).requestPermission();
          if (res !== "granted") return;
        } catch {
          // fallback
        }
      }

      const onDeviceMove = (e: DeviceOrientationEvent) => {
        if (e.beta !== null && e.gamma !== null) {
          orientationRef.current = { beta: e.beta, gamma: e.gamma };
        }
      };

      window.addEventListener("deviceorientation", onDeviceMove);
      setGyroEnabled(true);
    } else {
      setGyroEnabled(false);
    }
  };

  const handleToggleStereo = () => {
    playPop();
    setStereoMode((cur) => !cur);
  };

  const handleResetCamera = () => {
    playSnap();
    if (orbitRef.current) {
      orbitRef.current.reset();
    }
    setGyroEnabled(false);
  };

  const toggleLighting = () => {
    playSnap();
    setLightingMode((cur) => (cur === "day" ? "sunset" : "day"));
  };

  const isSunset = lightingMode === "sunset";
  const timerMinutes = Math.floor(vrTimerSeconds / 60);

  return (
    <div className="relative size-full min-h-[220px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#CFE9DB] via-[#E6F8F0] to-[#FFFDF7] transition-colors duration-1000">
      {/* Top Floating Spatial HUD Bar */}
      <div className="absolute top-2 left-2 right-2 z-10 flex flex-wrap items-center justify-between gap-1.5 pointer-events-auto">
        <div className="flex items-center gap-1 bg-forest/80 backdrop-blur-md p-1 rounded-xl text-white text-[11px] font-black shadow-md">
          <button
            type="button"
            onClick={handleToggleGyro}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg transition-colors ${
              gyroEnabled ? "bg-mint text-forest" : "text-white/80 hover:text-white"
            }`}
            title="Tilt tablet or phone to look around"
          >
            <Compass size={12} className={gyroEnabled ? "animate-spin" : ""} />
            <span>{gyroEnabled ? "Magic Window ON" : "Gyro"}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleStereo}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg transition-colors ${
              stereoMode ? "bg-coral text-white" : "text-white/80 hover:text-white"
            }`}
            title="Stereo 3D for Cardboard Viewers & VR Headsets"
          >
            <Glasses size={12} />
            <span>{stereoMode ? "3D Stereo ON" : "Cardboard VR"}</span>
          </button>

          <button
            type="button"
            onClick={toggleLighting}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            title="Toggle Day / Sunset Lighting"
          >
            {isSunset ? <Sunset size={13} className="text-butter" /> : <Sun size={13} />}
          </button>

          <button
            type="button"
            onClick={handleResetCamera}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            title="Reset Camera View"
          >
            <RotateCcw size={12} />
          </button>

          <button
            type="button"
            onClick={() => setManualCelebration((cur) => !cur)}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg transition-colors ${
              isVictoryActive ? "bg-butter text-forest shadow-sm" : "text-white/80 hover:text-white"
            }`}
            title="Trigger 3D Voxel Confetti Cannon"
          >
            <Sparkles size={12} className={isVictoryActive ? "animate-spin text-coral" : ""} />
            <span>{isVictoryActive ? "Celebration! 🎉" : "Confetti"}</span>
          </button>
        </div>

        {/* 15-Minute Safety Bell Badge */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black backdrop-blur-md shadow-md ${
            timerMinutes >= 15
              ? "bg-coral text-white animate-pulse"
              : "bg-forest/75 text-cream/80"
          }`}
          title="Kid eye-comfort recommendation: 15 min rest timer"
        >
          <Sparkles size={11} className="text-butter" />
          <span>Session: {timerMinutes}m / 15m</span>
        </div>
      </div>

      {/* Rest Notice Banner */}
      {isRestNoticeVisible && (
        <div className="absolute top-12 left-3 right-3 z-20 flex items-center justify-between rounded-xl bg-berry text-white px-3 py-1.5 text-xs font-black shadow-lg">
          <div className="flex items-center gap-2">
            <ShieldAlert size={15} className="text-butter" />
            <span>15-Minute Comfort Break: Rest your eyes or draw ideas on paper!</span>
          </div>
          <button
            type="button"
            onClick={() => setIsRestNoticeVisible(false)}
            className="rounded-lg bg-white/20 px-2 py-0.5 text-[10px] hover:bg-white/30"
          >
            Got it
          </button>
        </div>
      )}

      {/* 3D Canvas / Stereo Split View */}
      <div className={`size-full ${stereoMode ? "grid grid-cols-2 gap-1 bg-black p-0.5" : ""}`}>
        {/* Primary View */}
        <div className="relative size-full min-h-[200px]">
          <Canvas
            shadows
            camera={{ position: [3.5, 4.5, 5], fov: stereoMode ? 52 : 42 }}
            className="size-full"
          >
            <ambientLight intensity={isSunset ? 0.45 : 0.85} color={isSunset ? "#FFD2A0" : "#FFFFFF"} />
            <directionalLight
              position={[6, 9, 5]}
              intensity={isSunset ? 0.9 : 1.2}
              color={isSunset ? "#FFA350" : "#FFFFFF"}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight
              position={[-4, 3, -3]}
              intensity={isSunset ? 0.6 : 0.4}
              color={isSunset ? "#FF8060" : "#FFF1D0"}
            />

            {/* Checkerboard Voxel Ground */}
            <VoxelGrid />

            {/* Decorative Plants */}
            <VoxelPlant position={[-2.7, 0, -2.7]} />
            <VoxelPlant position={[2.7, 0, -2.5]} />
            <VoxelPlant position={[-2.5, 0, 2.2]} />
            <VoxelPlant position={[2.5, 0, 2.4]} />

            {/* Animated Living Voxel Character with Dynamic Moods */}
            <VoxelCharacter
              position={[x3d, 0, z3d]}
              bubble={bubble}
              bubbleVisible={bubbleVisible}
              emoji={emoji}
              characterSkin={characterSkin}
              isRestTime={timerMinutes >= 15}
              isVictory={isVictoryActive}
              mood={mood}
            />

            {/* 3D Voxel Confetti Cannon Burst on Mission Victory */}
            <VoxelConfetti
              active={isVictoryActive}
              origin={[x3d, 1.2, z3d]}
              count={70}
            />

            {/* Multiplayer Co-Op Plaza Peer Avatars */}
            {peers?.map((peer) => (
              <VoxelPeerAvatar key={peer.id} peer={peer} />
            ))}

            {/* Co-Pilot Interactive Level Architect Items */}
            {coPilotItems?.map((item) => {
              const ix = ((20 + item.x * 40) - 120) / 32;
              const iz = ((20 + item.y * 30) - 70) / 32;
              if (item.type === "star") {
                return <VoxelStar key={item.id} position={[ix, 0, iz]} collected={item.collected} />;
              }
              if (item.type === "obstacle") {
                return <VoxelObstacle key={item.id} position={[ix, 0, iz]} />;
              }
              if (item.type === "flag") {
                return <VoxelFlag key={item.id} position={[ix, 0, iz]} />;
              }
              return null;
            })}

            {/* Gyro Camera Controller */}
            <GyroCameraController enabled={gyroEnabled} orientationRef={orientationRef} />

            {/* Orbit Camera Controls (disabled when Gyro active) */}
            {!gyroEnabled && (
              <OrbitControls
                ref={orbitRef}
                makeDefault
                enablePan={false}
                maxPolarAngle={Math.PI / 2.15}
                minDistance={3.2}
                maxDistance={9.5}
              />
            )}
          </Canvas>
        </div>

        {/* Second Eye View for Stereo Cardboard VR Mode */}
        {stereoMode && (
          <div className="relative size-full min-h-[200px] border-l border-white/20">
            <Canvas
              shadows
              camera={{ position: [3.7, 4.5, 5], fov: 52 }}
              className="size-full"
            >
              <ambientLight intensity={isSunset ? 0.45 : 0.85} color={isSunset ? "#FFD2A0" : "#FFFFFF"} />
              <directionalLight
                position={[6, 9, 5]}
                intensity={isSunset ? 0.9 : 1.2}
                color={isSunset ? "#FFA350" : "#FFFFFF"}
                castShadow
              />
              <VoxelGrid />
              <VoxelPlant position={[-2.7, 0, -2.7]} />
              <VoxelPlant position={[2.7, 0, -2.5]} />
              <VoxelPlant position={[-2.5, 0, 2.2]} />
              <VoxelPlant position={[2.5, 0, 2.4]} />
              <VoxelCharacter
                position={[x3d, 0, z3d]}
                bubble={bubble}
                bubbleVisible={bubbleVisible}
                emoji={emoji}
                characterSkin={characterSkin}
                isRestTime={timerMinutes >= 15}
                isVictory={isVictoryActive}
                mood={mood}
              />
              <VoxelConfetti
                active={isVictoryActive}
                origin={[x3d, 1.2, z3d]}
                count={50}
              />
              {/* Multiplayer Co-Op Plaza Peer Avatars (Stereo View) */}
              {peers?.map((peer) => (
                <VoxelPeerAvatar key={peer.id} peer={peer} />
              ))}
              {coPilotItems?.map((item) => {
                const ix = ((20 + item.x * 40) - 120) / 32;
                const iz = ((20 + item.y * 30) - 70) / 32;
                if (item.type === "star") {
                  return <VoxelStar key={item.id} position={[ix, 0, iz]} collected={item.collected} />;
                }
                if (item.type === "obstacle") {
                  return <VoxelObstacle key={item.id} position={[ix, 0, iz]} />;
                }
                if (item.type === "flag") {
                  return <VoxelFlag key={item.id} position={[ix, 0, iz]} />;
                }
                return null;
              })}
              <GyroCameraController enabled={gyroEnabled} orientationRef={orientationRef} />
            </Canvas>
          </div>
        )}
      </div>

      {/* Orbit Tip Pill */}
      <div className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-forest/50 px-2.5 py-0.5 text-[10px] font-black text-white backdrop-blur-sm">
        {stereoMode
          ? "🕶️ Cardboard Stereo VR Active · Insert into viewer"
          : gyroEnabled
          ? "📱 Tilt device to look around with Magic Window"
          : "Drag to rotate 3D view · Scroll to zoom"}
      </div>
    </div>
  );
}
