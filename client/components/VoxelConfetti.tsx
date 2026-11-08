import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createVoxelConfettiBurst,
  updateParticlePhysics,
  VoxelParticle,
  SAFARI_COLORS,
} from "@/lib/avatarMoods";

export interface VoxelConfettiProps {
  /**
   * Whether the confetti cannon is currently firing / active.
   * When flipped to true, a fresh celebratory burst of voxel cubes is launched.
   */
  active?: boolean;
  /**
   * Total number of tumbling voxel cubes to launch in the burst.
   * Default: 70 cubes
   */
  count?: number;
  /**
   * 3D origin coordinates [x, y, z] from which the voxel burst erupts.
   * Default: [0, 1.2, 0]
   */
  origin?: [number, number, number];
  /**
   * Downward gravitational acceleration (m/s^2). Default: 9.8
   */
  gravity?: number;
  /**
   * Air velocity decay rate per step (0 < decay <= 1). Default: 0.94
   */
  velocityDecay?: number;
  /**
   * Floor y-coordinate for floor collision & bouncing. Default: 0.05
   */
  floorY?: number;
  /**
   * Optional custom palette for the confetti cubes. Defaults to LittleMinds Safari Palette.
   */
  palette?: readonly string[];
  /**
   * Optional callback when all particles in the current burst have finished tumbling.
   */
  onComplete?: () => void;
}

/**
 * 3D Voxel Confetti Cannon
 *
 * A physics-driven Three.js / R3F particle burst of tumbling voxel cubes
 * rendered with high performance instanced geometry in the LittleMinds Safari palette
 * (mint, butter, coral, berry, lilac).
 */
export function VoxelConfetti({
  active = false,
  count = 70,
  origin = [0, 1.2, 0],
  gravity = 9.8,
  velocityDecay = 0.94,
  floorY = 0.05,
  palette = SAFARI_COLORS,
  onComplete,
}: VoxelConfettiProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  // Persistent reference to particle state across frames
  const particlesRef = useRef<VoxelParticle[]>([]);
  const hasTriggeredRef = useRef<boolean>(false);
  const prevActiveRef = useRef<boolean>(false);

  // Helper to spawn a new burst
  const spawnBurst = () => {
    const burst = createVoxelConfettiBurst(count, origin, palette);
    particlesRef.current = burst;
    hasTriggeredRef.current = true;

    if (meshRef.current) {
      // Set instance colors from the safari palette
      for (let i = 0; i < burst.length; i++) {
        tempColor.set(burst[i].color);
        meshRef.current.setColorAt(i, tempColor);
      }
      if (meshRef.current.instanceColor) {
        meshRef.current.instanceColor.needsUpdate = true;
      }
    }
  };

  // Trigger burst when active prop transitions to true
  useEffect(() => {
    if (active && (!prevActiveRef.current || !hasTriggeredRef.current)) {
      spawnBurst();
    } else if (!active) {
      // Reset trigger so next time active becomes true, it fires again
      hasTriggeredRef.current = false;
      // Hide all instances when inactive
      if (meshRef.current) {
        dummy.position.set(0, -999, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        for (let i = 0; i < count; i++) {
          meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
      }
      particlesRef.current = [];
    }
    prevActiveRef.current = active;
  }, [active, count, origin[0], origin[1], origin[2]]);

  // Physics simulation loop using R3F useFrame
  useFrame((_, delta) => {
    if (!meshRef.current || particlesRef.current.length === 0) return;

    // Guard against large delta spikes on background tab switch
    const dt = Math.min(delta, 0.05);
    const particles = particlesRef.current;
    let allDead = true;

    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];
      if (p.life > 0) {
        allDead = false;
        // Step particle physics: gravity, velocity decay, tumbling, bouncing
        p = updateParticlePhysics(p, dt, {
          gravity,
          velocityDecay,
          floorY,
        });
        particles[i] = p;

        // Smooth cubic shrink when nearing end-of-life
        const lifeFraction = p.life / p.maxLife;
        const scaleProgress = lifeFraction < 0.25 ? lifeFraction / 0.25 : 1.0;
        const scale = p.size * Math.max(0, scaleProgress);

        dummy.position.set(p.position[0], p.position[1], p.position[2]);
        dummy.rotation.set(p.rotation[0], p.rotation[1], p.rotation[2]);
        dummy.scale.set(scale, scale, scale);
      } else {
        // Discard dead particle under floor
        dummy.position.set(0, -999, 0);
        dummy.scale.set(0, 0, 0);
      }

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;

    if (allDead && particles.length > 0) {
      particlesRef.current = [];
      onComplete?.();
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        roughness={0.25}
        metalness={0.15}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

export default VoxelConfetti;
