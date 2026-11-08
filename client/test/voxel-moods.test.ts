import { describe, expect, it } from "vitest";
import {
  AVATAR_MOODS,
  AvatarMood,
  getAvatarMoodTransform,
  resolveAvatarMood,
  SAFARI_PALETTE,
  SAFARI_COLORS,
  createVoxelParticle,
  createVoxelConfettiBurst,
  updateParticlePhysics,
  VoxelParticle,
} from "../lib/avatarMoods";

describe("Living Avatar Moods & 3D Voxel FX Engine", () => {
  /* ========================================================================
     1. Mood States & Resolution Logic
     ======================================================================== */
  describe("Avatar Mood States & Priority Resolution", () => {
    it("defines the four core avatar moods", () => {
      expect(AVATAR_MOODS).toEqual(["idle", "running", "thinking", "celebrating"]);
      expect(AVATAR_MOODS).toHaveLength(4);
    });

    it("resolves default state to idle when no action is occurring", () => {
      const mood = resolveAvatarMood({});
      expect(mood).toBe("idle");
    });

    it("resolves to running when avatar is in motion", () => {
      const mood = resolveAvatarMood({ isMoving: true });
      expect(mood).toBe("running");
    });

    it("resolves to thinking when dialogue or speech bubble is active", () => {
      const mood = resolveAvatarMood({ hasSpeechBubble: true });
      expect(mood).toBe("thinking");
    });

    it("resolves to celebrating on victory", () => {
      const mood = resolveAvatarMood({ isVictory: true });
      expect(mood).toBe("celebrating");
    });

    it("prioritizes celebrating over movement and thinking", () => {
      const mood = resolveAvatarMood({
        isVictory: true,
        isMoving: true,
        hasSpeechBubble: true,
      });
      expect(mood).toBe("celebrating");
    });

    it("prioritizes movement over thinking while running", () => {
      const mood = resolveAvatarMood({
        isMoving: true,
        hasSpeechBubble: true,
      });
      expect(mood).toBe("running");
    });
  });

  /* ========================================================================
     2. Procedural Animation Mood Transforms
     ======================================================================== */
  describe("Avatar Mood Animation Transforms", () => {
    describe("Idle Mood (Breathing scale pulse & subtle float)", () => {
      it("pulses scale rhythmically for breathing simulation", () => {
        const t0 = 0;
        const tPeak = Math.PI / 5; // sin(t*2.5) ~ 1.0
        const transform0 = getAvatarMoodTransform("idle", t0);
        const transformPeak = getAvatarMoodTransform("idle", tPeak);

        // At t0 (sin=0), scale is 1.0
        expect(transform0.scale[1]).toBeCloseTo(1.0, 2);
        // At peak (sin=1), scale expands
        expect(transformPeak.scale[1]).toBeGreaterThan(1.03);
        expect(transformPeak.scale[0]).toBeGreaterThan(1.01);
      });

      it("keeps rotation calm and centered", () => {
        const transform = getAvatarMoodTransform("idle", 1.5);
        expect(Math.abs(transform.rotation[0])).toBe(0);
        expect(Math.abs(transform.rotation[2])).toBe(0);
        expect(Math.abs(transform.rotation[1])).toBeLessThanOrEqual(0.05); // slight sway only
      });
    });

    describe("Running Mood (Rotational wiggle & stride hopping)", () => {
      it("wiggles body rotationally during locomotion", () => {
        const t1 = 0.1;
        const t2 = 0.35;
        const transform1 = getAvatarMoodTransform("running", t1);
        const transform2 = getAvatarMoodTransform("running", t2);

        // Wiggle roll (Z) and yaw (Y) alternate direction during footstep cycle
        expect(transform1.rotation[2]).not.toBe(0);
        expect(transform2.rotation[2]).not.toBe(0);
        // Has forward lean for running momentum
        expect(transform1.rotation[0]).toBeGreaterThan(0.04);
      });

      it("hops vertically with rhythmic stride bounces", () => {
        const transform = getAvatarMoodTransform("running", 0.15);
        expect(transform.position[1]).toBeGreaterThanOrEqual(0);
        expect(transform.position[1]).toBeLessThanOrEqual(0.2);
      });

      it("applies dynamic stride squash and stretch", () => {
        const transform = getAvatarMoodTransform("running", 0.15);
        expect(transform.scale[1]).not.toBe(1.0);
      });
    });

    describe("Thinking Mood (Curious tilt & contemplative bob)", () => {
      it("tilts head and body to the side quizzically", () => {
        const transform = getAvatarMoodTransform("thinking", 1.0);
        // Tilt Z is negative (head cocked sideways)
        expect(transform.rotation[2]).toBeLessThan(-0.1);
        // Tilt Y is inquisitive angle
        expect(transform.rotation[1]).toBeGreaterThan(0.1);
      });

      it("gently hovers in contemplation", () => {
        const transform = getAvatarMoodTransform("thinking", 0.8);
        expect(Math.abs(transform.position[1])).toBeLessThan(0.05);
      });
    });

    describe("Celebrating Mood (Continuous 360-degree spin & victory jump)", () => {
      it("spins continuously around Y-axis as time advances", () => {
        const t1 = 1.0;
        const t2 = 2.0;
        const transform1 = getAvatarMoodTransform("celebrating", t1);
        const transform2 = getAvatarMoodTransform("celebrating", t2);

        // Spin speed is 6.0 rad/s
        expect(transform1.rotation[1]).toBeCloseTo(6.0, 1);
        expect(transform2.rotation[1]).toBeCloseTo(12.0, 1);
        expect(transform2.rotation[1]).toBeGreaterThan(transform1.rotation[1]);
      });

      it("jumps substantially higher than idle and running moods", () => {
        // Find jump apex around t = Math.PI / 10
        const tApex = Math.PI / 10;
        const transformVictory = getAvatarMoodTransform("celebrating", tApex);
        const transformIdle = getAvatarMoodTransform("idle", tApex);
        const transformRun = getAvatarMoodTransform("running", tApex);

        expect(transformVictory.position[1]).toBeGreaterThan(0.45);
        expect(transformVictory.position[1]).toBeGreaterThan(transformIdle.position[1]);
        expect(transformVictory.position[1]).toBeGreaterThan(transformRun.position[1]);
      });

      it("features energetic celebratory squash-and-stretch", () => {
        const transform = getAvatarMoodTransform("celebrating", 0.5);
        expect(transform.scale[0]).not.toBe(1.0);
        expect(transform.scale[1]).not.toBe(1.0);
      });
    });
  });

  /* ========================================================================
     3. Safari Color Palette Tokens
     ======================================================================== */
  describe("LittleMinds Safari Color Palette", () => {
    it("contains all five signature safari tokens", () => {
      expect(SAFARI_PALETTE).toHaveProperty("mint");
      expect(SAFARI_PALETTE).toHaveProperty("butter");
      expect(SAFARI_PALETTE).toHaveProperty("coral");
      expect(SAFARI_PALETTE).toHaveProperty("berry");
      expect(SAFARI_PALETTE).toHaveProperty("lilac");
    });

    it("matches exact design system hex specifications", () => {
      expect(SAFARI_PALETTE.mint).toBe("#B9E8CD");
      expect(SAFARI_PALETTE.butter).toBe("#FFD66B");
      expect(SAFARI_PALETTE.coral).toBe("#EF705E");
      expect(SAFARI_PALETTE.berry).toBe("#B751A9");
      expect(SAFARI_PALETTE.lilac).toBe("#E9C5F3");
    });

    it("SAFARI_COLORS contains all five colors as an array", () => {
      expect(SAFARI_COLORS).toHaveLength(5);
      expect(SAFARI_COLORS).toContain("#B9E8CD");
      expect(SAFARI_COLORS).toContain("#FFD66B");
      expect(SAFARI_COLORS).toContain("#EF705E");
      expect(SAFARI_COLORS).toContain("#B751A9");
      expect(SAFARI_COLORS).toContain("#E9C5F3");
    });
  });

  /* ========================================================================
     4. Voxel Confetti Cannon Particle Physics & Velocity Math
     ======================================================================== */
  describe("3D Voxel Particle Physics & Velocity Math", () => {
    const createTestParticle = (overrides?: Partial<VoxelParticle>): VoxelParticle => ({
      id: 1,
      position: [0, 2.0, 0],
      velocity: [3.0, 5.0, 2.0],
      rotation: [0, 0, 0],
      rotationalVelocity: [2.0, 3.0, 1.5],
      color: SAFARI_PALETTE.mint,
      size: 0.12,
      life: 3.0,
      maxLife: 3.0,
      ...overrides,
    });

    it("applies gravitational acceleration downwards on Y velocity", () => {
      const p = createTestParticle({ velocity: [0, 5.0, 0] });
      const delta = 0.05;
      const updated = updateParticlePhysics(p, delta, { gravity: 10.0, velocityDecay: 1.0 });

      // In 0.05s with gravity 10 and no decay: vy_new = 5.0 - 10.0 * 0.05 = 4.5
      expect(updated.velocity[1]).toBeCloseTo(4.5, 3);
      expect(updated.velocity[1]).toBeLessThan(p.velocity[1]);
    });

    it("decays horizontal velocity through air drag over successive steps", () => {
      let p = createTestParticle({ velocity: [4.0, 0, 0] });
      const initialSpeedX = p.velocity[0];

      // Simulate 5 consecutive 16ms frames
      for (let i = 0; i < 5; i++) {
        p = updateParticlePhysics(p, 0.016, { gravity: 0, velocityDecay: 0.9 });
      }

      expect(p.velocity[0]).toBeLessThan(initialSpeedX);
      expect(p.velocity[0]).toBeGreaterThan(0); // Smooth decay, not abrupt stop
    });

    it("integrates velocity into position coordinates correctly", () => {
      const p = createTestParticle({
        position: [1.0, 2.0, 3.0],
        velocity: [2.0, 0, -1.0],
      });
      const delta = 0.1;
      const updated = updateParticlePhysics(p, delta, { gravity: 0, velocityDecay: 1.0 });

      // px = 1.0 + 2.0 * 0.1 = 1.2
      // pz = 3.0 + (-1.0) * 0.1 = 2.9
      expect(updated.position[0]).toBeCloseTo(1.2, 4);
      expect(updated.position[2]).toBeCloseTo(2.9, 4);
    });

    it("accumulates tumbling rotation based on rotational velocity", () => {
      const p = createTestParticle({
        rotation: [0, 0, 0],
        rotationalVelocity: [Math.PI, 2 * Math.PI, 0.5],
      });
      const delta = 0.25;
      const updated = updateParticlePhysics(p, delta);

      // rx = 0 + PI * 0.25 = 0.785
      expect(updated.rotation[0]).toBeCloseTo(Math.PI * 0.25, 3);
      expect(updated.rotation[1]).toBeCloseTo(2 * Math.PI * 0.25, 3);
      expect(updated.rotation[2]).toBeCloseTo(0.5 * 0.25, 3);
    });

    it("handles ground floor collision and bounces with damping", () => {
      const p = createTestParticle({
        position: [0, 0.06, 0],
        velocity: [0, -4.0, 0], // falling fast toward floor
      });
      const delta = 0.05;
      const updated = updateParticlePhysics(p, delta, {
        gravity: 9.8,
        floorY: 0.05,
        bounceDamping: 0.4,
      });

      // Position clamped at or above floor
      expect(updated.position[1]).toBeGreaterThanOrEqual(0.05);
      // Upward bounce velocity reversed with damping: > 0
      expect(updated.velocity[1]).toBeGreaterThan(0);
      expect(updated.velocity[1]).toBeLessThan(4.0); // energy dissipated
    });

    it("decrements particle lifetime and prevents negative life", () => {
      const p = createTestParticle({ life: 0.1 });
      const delta = 0.04;
      const step1 = updateParticlePhysics(p, delta);
      expect(step1.life).toBeCloseTo(0.06, 4);

      const step2 = updateParticlePhysics(step1, 0.1);
      expect(step2.life).toBe(0);
    });
  });

  /* ========================================================================
     5. Voxel Confetti Cannon Burst Generator
     ======================================================================== */
  describe("Voxel Confetti Cannon Burst Generation", () => {
    it("generates the specified particle count in a burst", () => {
      const burst = createVoxelConfettiBurst(50, [0, 1.2, 0]);
      expect(burst).toHaveLength(50);
    });

    it("positions particles tightly around the blast origin", () => {
      const origin: [number, number, number] = [2.5, 1.5, -1.0];
      const burst = createVoxelConfettiBurst(25, origin);

      burst.forEach((p) => {
        expect(p.position[0]).toBeCloseTo(origin[0], 0);
        expect(p.position[1]).toBeCloseTo(origin[1], 0);
        expect(p.position[2]).toBeCloseTo(origin[2], 0);
      });
    });

    it("imparts upward explosive velocity on all burst particles", () => {
      const burst = createVoxelConfettiBurst(30, [0, 1.0, 0]);

      burst.forEach((p) => {
        // vy must be upwards
        expect(p.velocity[1]).toBeGreaterThan(3.0);
      });
    });

    it("assigns colors strictly from the Safari palette", () => {
      const burst = createVoxelConfettiBurst(40);
      const allowedColors = new Set(SAFARI_COLORS);

      burst.forEach((p) => {
        expect(allowedColors.has(p.color as any)).toBe(true);
      });
    });

    it("sets non-zero tumbling rotational velocities for 3D spin effect", () => {
      const p = createVoxelParticle(0, [0, 0, 0]);
      const hasRotationalSpin =
        Math.abs(p.rotationalVelocity[0]) > 0 ||
        Math.abs(p.rotationalVelocity[1]) > 0 ||
        Math.abs(p.rotationalVelocity[2]) > 0;
      expect(hasRotationalSpin).toBe(true);
    });
  });
});
