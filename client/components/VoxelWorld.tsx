import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";

interface VoxelWorldProps {
  spritePosition: { left: number; top: number };
  bubble: string;
  bubbleVisible: boolean;
  emoji?: string;
}

/**
 * Procedural Voxel Character representing Nova / Kid Avatar
 */
function VoxelCharacter({
  position,
  bubble,
  bubbleVisible,
  emoji,
}: {
  position: [number, number, number];
  bubble: string;
  bubbleVisible: boolean;
  emoji?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(new THREE.Vector3(...position));

  // Update target position when prop changes
  targetPos.current.set(position[0], position[1], position[2]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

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

    // Cute idle breathing / hopping bounce
    const bounce = Math.abs(Math.sin(t * 4)) * 0.15;
    groupRef.current.position.y = bounce;

    // Slight gentle tilt when hopping
    groupRef.current.rotation.y = Math.sin(t * 2) * 0.1;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Voxel Body */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.7, 0.6, 0.6]} />
        <meshStandardMaterial color="#E87A38" roughness={0.4} /> {/* Orange / Tiger */}
      </mesh>

      {/* Voxel Head */}
      <mesh position={[0, 0.95, 0.1]} castShadow>
        <boxGeometry args={[0.65, 0.55, 0.55]} />
        <meshStandardMaterial color="#F28E2B" roughness={0.4} />
      </mesh>

      {/* Voxel Snout / Nose */}
      <mesh position={[0, 0.85, 0.4]}>
        <boxGeometry args={[0.3, 0.22, 0.2]} />
        <meshStandardMaterial color="#FFF1D0" roughness={0.3} />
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

      {/* Voxel Ears */}
      <mesh position={[-0.24, 1.3, 0.05]}>
        <boxGeometry args={[0.18, 0.22, 0.12]} />
        <meshStandardMaterial color="#C45C26" />
      </mesh>
      <mesh position={[0.24, 1.3, 0.05]}>
        <boxGeometry args={[0.18, 0.22, 0.12]} />
        <meshStandardMaterial color="#C45C26" />
      </mesh>

      {/* Paws */}
      <mesh position={[-0.25, 0.1, 0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color="#FFF1D0" />
      </mesh>
      <mesh position={[0.25, 0.1, 0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color="#FFF1D0" />
      </mesh>
      <mesh position={[-0.25, 0.1, -0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color="#FFF1D0" />
      </mesh>
      <mesh position={[0.25, 0.1, -0.2]}>
        <boxGeometry args={[0.2, 0.2, 0.25]} />
        <meshStandardMaterial color="#FFF1D0" />
      </mesh>

      {/* Tail */}
      <mesh position={[0, 0.6, -0.38]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.14, 0.14, 0.35]} />
        <meshStandardMaterial color="#C45C26" />
      </mesh>

      {/* Floating 3D Speech Bubble */}
      {bubbleVisible && bubble && (
        <Html position={[0, 1.7, 0]} center distanceFactor={8}>
          <div className="pointer-events-none select-none rounded-2xl border-2 border-forest bg-white px-3.5 py-1.5 text-xs font-black text-forest shadow-lg whitespace-nowrap animate-bounce">
            <span className="mr-1">{emoji || "💬"}</span> {bubble}
          </div>
        </Html>
      )}
    </group>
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

export function VoxelWorld({
  spritePosition,
  bubble,
  bubbleVisible,
  emoji,
}: VoxelWorldProps) {
  // Map 2D pixel coordinates (left: 8..250, top: 8..120) to 3D world coords
  // Center is roughly left: 120, top: 70
  const x3d = ((spritePosition.left - 120) / 32);
  const z3d = ((spritePosition.top - 70) / 32);

  return (
    <div className="relative size-full min-h-[220px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#A4D7F4] via-[#D3EDFD] to-[#E9F6FE]">
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [3.5, 4.5, 5], fov: 42 }}
        className="size-full"
      >
        <ambientLight intensity={0.85} />
        <directionalLight
          position={[6, 9, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.4} color="#FFF1D0" />

        {/* Checkerboard Voxel Ground */}
        <VoxelGrid />

        {/* Decorative Plants */}
        <VoxelPlant position={[-2.7, 0, -2.7]} />
        <VoxelPlant position={[2.7, 0, -2.5]} />
        <VoxelPlant position={[-2.5, 0, 2.2]} />
        <VoxelPlant position={[2.5, 0, 2.4]} />

        {/* Animated Voxel Character */}
        <VoxelCharacter
          position={[x3d, 0, z3d]}
          bubble={bubble}
          bubbleVisible={bubbleVisible}
          emoji={emoji}
        />

        {/* Orbit Camera Controls */}
        <OrbitControls
          makeDefault
          enablePan={false}
          maxPolarAngle={Math.PI / 2.15}
          minDistance={3.5}
          maxDistance={9}
        />
      </Canvas>

      {/* Orbit Tip Pill */}
      <div className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-forest/40 px-2.5 py-0.5 text-[10px] font-black text-white backdrop-blur-sm">
        Drag to rotate 3D view · Scroll to zoom
      </div>
    </div>
  );
}
