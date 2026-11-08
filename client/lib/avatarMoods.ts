/**
 * LittleMinds - 3D Living Avatar Moods & Voxel FX Engine
 *
 * Provides:
 * 1. Safari color palette tokens (mint, butter, coral, berry, lilac)
 * 2. Avatar moods: "idle", "running", "thinking", "celebrating"
 * 3. Procedural animation transforms (breathing scale pulse, running wiggle, thinking tilt, celebration spin/jump)
 * 4. Physics-based particle simulation math for 3D tumbling voxel confetti
 */

export type AvatarMood = "idle" | "running" | "thinking" | "celebrating";

export const AVATAR_MOODS: readonly AvatarMood[] = [
  "idle",
  "running",
  "thinking",
  "celebrating",
] as const;

/**
 * Signature LittleMinds Safari Color Palette
 */
export const SAFARI_PALETTE = {
  mint: "#B9E8CD",
  butter: "#FFD66B",
  coral: "#EF705E",
  berry: "#B751A9",
  lilac: "#E9C5F3",
} as const;

export type SafariColorName = keyof typeof SAFARI_PALETTE;

export const SAFARI_COLORS: readonly string[] = [
  SAFARI_PALETTE.mint,
  SAFARI_PALETTE.butter,
  SAFARI_PALETTE.coral,
  SAFARI_PALETTE.berry,
  SAFARI_PALETTE.lilac,
] as const;

/**
 * 3D Transform offsets applied to living avatar mesh/group
 */
export interface AvatarMoodTransform {
  /** [x, y, z] positional offsets */
  position: [number, number, number];
  /** [rx, ry, rz] rotation angles in radians */
  rotation: [number, number, number];
  /** [sx, sy, sz] scale multipliers (1.0 = baseline) */
  scale: [number, number, number];
}

/**
 * Calculates animation transform offsets for a given avatar mood and elapsed time.
 *
 * - "idle": Scale pulse for gentle idle breathing + subtle vertical breath float
 * - "running": Dynamic rotational wiggle + energetic stride hopping
 * - "thinking": Gentle quizzical tilt + contemplative slow bob
 * - "celebrating": Continuous 360-degree spin + joyful high jumps + victory squash & stretch
 */
export function getAvatarMoodTransform(
  mood: AvatarMood,
  time: number
): AvatarMoodTransform {
  switch (mood) {
    case "idle": {
      // Scale pulse for idle breathing: expands and contracts smoothly
      const breathe = Math.sin(time * 2.5);
      const breathScaleY = 1.0 + breathe * 0.05;
      const breathScaleXZ = 1.0 + breathe * 0.03;
      const breathHover = Math.sin(time * 2.5) * 0.025;
      const idleSway = Math.sin(time * 1.2) * 0.02;

      return {
        position: [0, Math.max(0, breathHover), 0],
        rotation: [0, idleSway, 0],
        scale: [breathScaleXZ, breathScaleY, breathScaleXZ],
      };
    }

    case "running": {
      // Rotational wiggle for running: side-to-side torso tilt and forward lean
      const stride = time * 12;
      const wiggleZ = Math.sin(stride) * 0.12; // tilt roll
      const wiggleY = Math.sin(stride * 0.8) * 0.14; // yaw sway
      const leanX = 0.08 + Math.sin(stride * 2) * 0.03; // forward jog lean
      const hopY = Math.abs(Math.sin(stride)) * 0.18; // rhythmic footstep bounce
      const strideSquash = 1.0 - Math.sin(stride) * 0.06;

      return {
        position: [0, hopY, 0],
        rotation: [leanX, wiggleY, wiggleZ],
        scale: [1.02, strideSquash, 1.02],
      };
    }

    case "thinking": {
      // Gentle tilt for thinking: head/body tilted quizzically to the side
      const ponder = Math.sin(time * 1.8);
      const tiltZ = -0.16 + ponder * 0.04; // characteristic curious tilt
      const tiltY = 0.14 + Math.sin(time * 1.2) * 0.03;
      const tiltX = 0.06;
      const ponderHover = Math.sin(time * 1.5) * 0.03;

      return {
        position: [0, ponderHover, 0],
        rotation: [tiltX, tiltY, tiltZ],
        scale: [0.98, 1.02, 0.98],
      };
    }

    case "celebrating": {
      // Spin / jump for celebrating: high euphoric hops + full 360-degree spins
      const spinSpeed = 6.0; // radians per second
      const spinY = time * spinSpeed;
      const jumpProgress = Math.abs(Math.sin(time * 5.0));
      const jumpY = jumpProgress * 0.55; // high celebratory jump
      const victoryBounce = Math.sin(time * 10.0);
      const victoryScaleY = 1.0 + Math.cos(time * 10.0) * 0.16;
      const victoryScaleXZ = 1.0 + victoryBounce * 0.12;
      const victoryWobble = Math.sin(time * 8.0) * 0.08;

      return {
        position: [0, jumpY, 0],
        rotation: [victoryWobble, spinY, -victoryWobble],
        scale: [victoryScaleXZ, victoryScaleY, victoryScaleXZ],
      };
    }
  }
}

/**
 * Context input to resolve the active mood of an avatar
 */
export interface MoodContext {
  isVictory?: boolean;
  isMoving?: boolean;
  hasSpeechBubble?: boolean;
  isRestTime?: boolean;
}

/**
 * Resolves avatar mood based on world events with proper priority
 */
export function resolveAvatarMood(ctx: MoodContext): AvatarMood {
  if (ctx.isVictory) return "celebrating";
  if (ctx.isMoving) return "running";
  if (ctx.hasSpeechBubble) return "thinking";
  return "idle";
}

/* ==========================================================================
   Particle Physics & Velocity Math for 3D Tumbling Voxel Confetti Cannon
   ========================================================================== */

export interface VoxelParticle {
  id: number;
  position: [number, number, number];
  velocity: [number, number, number];
  rotation: [number, number, number];
  rotationalVelocity: [number, number, number];
  color: string;
  size: number;
  life: number;     // Remaining life in seconds
  maxLife: number;  // Initial duration in seconds
}

export interface PhysicsParams {
  gravity?: number;        // Default 9.8 m/s^2 downwards
  velocityDecay?: number;  // Air friction / velocity damping per step (0 < decay <= 1)
  bounceDamping?: number;  // Energy conserved on floor bounce (0 <= damp <= 1)
  floorY?: number;         // Floor plane y-coordinate
}

/**
 * Updates a single voxel particle using Newtonian physics:
 * - Gravity acceleration on Y
 * - Velocity decay (air drag) across all axes
 * - Numerical integration for position and tumbling rotation
 * - Ground floor collision with restitution damping
 * - Lifetime decay
 */
export function updateParticlePhysics(
  particle: VoxelParticle,
  delta: number,
  params: PhysicsParams = {}
): VoxelParticle {
  const gravity = params.gravity ?? 9.8;
  const decay = params.velocityDecay ?? 0.94;
  const bounceDamping = params.bounceDamping ?? 0.35;
  const floorY = params.floorY ?? 0.05;

  // Frame-rate independent decay multiplier
  const decayFactor = Math.pow(decay, delta * 60);

  // Apply air drag and gravity
  let vx = particle.velocity[0] * decayFactor;
  let vy = (particle.velocity[1] - gravity * delta) * decayFactor;
  let vz = particle.velocity[2] * decayFactor;

  // Position integration
  let px = particle.position[0] + vx * delta;
  let py = particle.position[1] + vy * delta;
  let pz = particle.position[2] + vz * delta;

  // Floor collision & bounce
  if (py < floorY) {
    py = floorY;
    if (vy < 0) {
      vy = -vy * bounceDamping;
      // Additional ground friction on bounce
      vx *= 0.8;
      vz *= 0.8;
    }
  }

  // Tumbling rotation integration
  const rx = particle.rotation[0] + particle.rotationalVelocity[0] * delta;
  const ry = particle.rotation[1] + particle.rotationalVelocity[1] * delta;
  const rz = particle.rotation[2] + particle.rotationalVelocity[2] * delta;

  // Lifetime decay
  const life = Math.max(0, particle.life - delta);

  return {
    ...particle,
    position: [px, py, pz],
    velocity: [vx, vy, vz],
    rotation: [rx, ry, rz],
    life,
  };
}

/**
 * Creates a single randomized voxel confetti particle for a celebratory burst
 */
export function createVoxelParticle(
  id: number,
  origin: [number, number, number] = [0, 1.2, 0],
  palette: readonly string[] = SAFARI_COLORS,
  options?: {
    speedMin?: number;
    speedMax?: number;
    upwardSpeedMin?: number;
    upwardSpeedMax?: number;
    sizeMin?: number;
    sizeMax?: number;
    lifetimeMin?: number;
    lifetimeMax?: number;
  }
): VoxelParticle {
  const speedMin = options?.speedMin ?? 1.8;
  const speedMax = options?.speedMax ?? 4.2;
  const upwardMin = options?.upwardSpeedMin ?? 3.5;
  const upwardMax = options?.upwardSpeedMax ?? 6.5;
  const sizeMin = options?.sizeMin ?? 0.08;
  const sizeMax = options?.sizeMax ?? 0.16;
  const lifeMin = options?.lifetimeMin ?? 2.5;
  const lifeMax = options?.lifetimeMax ?? 4.0;

  // Radial dispersion angle
  const angle = Math.random() * Math.PI * 2;
  const radialSpeed = speedMin + Math.random() * (speedMax - speedMin);
  const vx = Math.cos(angle) * radialSpeed;
  const vz = Math.sin(angle) * radialSpeed;
  const vy = upwardMin + Math.random() * (upwardMax - upwardMin);

  // Tumbling rotational velocities (radians/sec)
  const rotSpeed = 8.0;
  const rvx = (Math.random() - 0.5) * rotSpeed;
  const rvy = (Math.random() - 0.5) * rotSpeed;
  const rvz = (Math.random() - 0.5) * rotSpeed;

  const color = palette[Math.floor(Math.random() * palette.length)];
  const size = sizeMin + Math.random() * (sizeMax - sizeMin);
  const life = lifeMin + Math.random() * (lifeMax - lifeMin);

  return {
    id,
    position: [
      origin[0] + (Math.random() - 0.5) * 0.2,
      origin[1] + (Math.random() - 0.5) * 0.2,
      origin[2] + (Math.random() - 0.5) * 0.2,
    ],
    velocity: [vx, vy, vz],
    rotation: [
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
    ],
    rotationalVelocity: [rvx, rvy, rvz],
    color,
    size,
    life,
    maxLife: life,
  };
}

/**
 * Creates a collection of voxel particles configured as a celebratory confetti cannon burst
 */
export function createVoxelConfettiBurst(
  count: number = 60,
  origin: [number, number, number] = [0, 1.2, 0],
  palette: readonly string[] = SAFARI_COLORS
): VoxelParticle[] {
  const particles: VoxelParticle[] = [];
  for (let i = 0; i < count; i++) {
    particles.push(createVoxelParticle(i, origin, palette));
  }
  return particles;
}
