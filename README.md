> **Creova studio venture** — a venture-studio project by [Creova](https://github.com/creova-gif), not an open-source product launch.

<p align="center">
  <img src=".github/assets/banner.svg" alt="Codalot — Creative coding & spatial learning studio for kids ages 5–19" width="100%"/>
</p>

# 🌟 Codalot: Creative Coding & Spatial Learning Studio for Kids

[![License: MIT](https://img.shields.io/badge/License-MIT-FFD66B.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-FFD66B.svg)](CONTRIBUTING.md)
[![SDG 4](https://img.shields.io/badge/SDG-4%20Quality%20Education-0C241E.svg)](https://sdgs.un.org/goals/goal4)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://reactjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-black.svg)](https://threejs.org/)
[![Blockly](https://img.shields.io/badge/Google-Blockly-orange.svg)](https://developers.google.com/blockly)
[![COPPA](https://img.shields.io/badge/Privacy-Zero--PII%20COPPA-emerald.svg)](#-zero-pii--coppa-compliance)
[![Tests](https://img.shields.io/badge/Tests-24%2F24%20Passing-brightgreen.svg)](#-testing--quality-gates)

**Codalot** transforms computer science education for kids (ages 5–12) from abstract electronic homework drills into an **authentic, living creative studio**. Every block of code immediately brings characters to life, generates living 3D voxel worlds, composes songs with Web Audio synthesis, and invites parents into active, joyful co-play.

---

## 🚀 Key Innovations & Platform Features

### 1. 🔑 Zero-PII 3-Icon Passcode Authentication
- **No emails, passwords, names, or tracking**: Children log into their persistent studio rooms using a memorable sequence of **3 kid-friendly icons** (e.g. 🚀 `Rocket` + 🐯 `Tiger` + 🍕 `Pizza`).
- Curated palette of 60 icons yields over **216,000 unique room combinations** ($60^3$).
- Indexed securely via salted SHA-256 hashes with built-in IP rate limiting to prevent brute-forcing.

### 2. 💻 Dual-Code Live Engine (Blockly $\longleftrightarrow$ Python / JavaScript)
- **Live Code Sync**: As kids drag and snap visual logic blocks in the **Msimbo Arusha** studio, clean, production-ready **Python** or **JavaScript** streams in real time.
- Proves to children that visual blocks represent real-world programming languages used by engineers at NASA, Google, and indie game studios.
- Includes syntax explanation, line numbering, and one-click code copy.

### 3. 🧊 3D Voxel World & Spatial WebXR
- **Three.js & React Three Fiber Engine**:
  - Interactive 3D voxel terrain with procedural grass checkerboard, animated character physics, and 3D HTML speech bubbles.
- **📱 Device Gyroscope "Magic Window"**:
  - Tilting a phone or tablet uses device orientation sensors to look around the 3D voxel world as if looking through a physical window.
- **🕶️ Cardboard Stereo VR Mode**:
  - Native stereoscopic split-screen mode allows any child to experience 3D virtual reality using low-cost Google Cardboard viewers or mobile VR headsets.
- **🛡️ 15-Minute Optical Comfort Timer**:
  - Gentle session timer that automatically transitions to cozy sunset lighting and prompts children to rest their eyes or sketch on real paper.

### 4. 👨‍👩‍👧 Parent & Kid Co-Pilot Mode ("Level Architect & Lead Coder")
- **Active Family Co-Creation**: Flips the passive screen-time dynamic into collaborative play:
  - **Grown-up = Level Architect**: Places stars ⭐, hurdles 🚧, and finish flags 🏁 on the interactive grid.
  - **Kid = Software Engineer**: Writes the Blockly/Python code to navigate Nova through the custom family puzzle.
- Real-time collision detection: collecting stars rings with Web Audio chimes, while obstacles nudge kids to debug their step calculations.

### 5. 🥞 Family Code Talk Mealtime Sparks
- **Connecting Digital Concepts to Daily Life**:
  - The **Grown-up Corner** (`/parents`) features daily conversation cards with non-technical, real-world parallels:
    - **🥞 Dinner Talk**: *"If you had to write a repeat loop for making pancakes or brushing teeth, which steps repeat?"* (Loops & Efficiency).
    - **🌙 Bedtime Clue**: *"When Nova didn't move the way you expected, how did you find the clue to fix it?"* (Debugging & Resilience).
    - **🚦 Car Ride Wonder**: *"If traffic lights were made of code, what 'if/else' rule would decide when cars can cross?"* (Conditionals & Logic).

### 6. 📜 Printable Milestone Certificates & Read-Only Sharing
- Generates high-resolution printable achievement certificates with `@media print` styling.
- Features dynamic vector **QR codes** linking to public, read-only tokenized project viewers (`/share/:token`).

### 7. 🛡️ Loop Execution Guard & Web Audio Synthesis
- **Instrumented Loop Guard**: Injected into JavaScript execution before runtime; throws a safe `LOOP_TIMEOUT` after 5,000 iterations to protect the browser tab from freezing on infinite loops.
- **Pure Web Audio API Synthesizer**: Generates pops, snaps, victory fanfares, and 8-bit musical tones (C4 to C5) with zero external MP3/WAV assets.

---

## 🏗️ Architecture & Component Boundaries

```
┌────────────────────────────────────────────────────────────────────────┐
│                          CODALOT FRONTEND                          │
│                                                                        │
│  ┌────────────────────┐   ┌────────────────────┐   ┌────────────────┐  │
│  │    Auth Modal      │   │   Audio / Synth    │   │  Parent Gate   │  │
│  │ (3-Icon Passcode)  │   │(Pure Web Audio FX) │   │ (Arithmetic Q) │  │
│  └─────────┬──────────┘   └─────────┬──────────┘   └───────┬────────┘  │
│            │                        │                      │           │
│  ┌─────────▼────────────────────────▼──────────────────────▼────────┐  │
│  │                       Msimbo Coding Studio                       │  │
│  │  • 2D Canvas Runner         • 3D Voxel World (Three.js / R3F)    │  │
│  │  • Dual-Code Live Engine    • Co-Pilot Level Architect Mode      │  │
│  │  • Blockly Toolbench        • Instrumented Loop Guard (>5k ops)  │  │
│  └──────────────────────────────────┬───────────────────────────────┘  │
└─────────────────────────────────────┼──────────────────────────────────┘
                                      │ REST API (Bearer Room Token)
                                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        EXPRESS APPLICATION BACKEND                     │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ POST /api/room/auth        ── 3-icon passcode verification & auth│  │
│  │ GET  /api/projects/:id     ── Fetch project workspace XML/JSON   │  │
│  │ PUT  /api/projects/:id     ── Save with optimistic revision check│  │
│  │ POST /api/projects/:id/share ── Scoped read-only share token     │  │
│  │ GET  /api/share/:token     ── Public tokenized project payload   │  │
│  │ GET  /api/parent/feed      ── Aggregated milestones & talk sparks│  │
│  └──────────────────────────────────┬───────────────────────────────┘  │
│                                     │                                  │
│  ┌──────────────────────────────────▼───────────────────────────────┐  │
│  │           Zero-PII Storage Adapter (Hashed Token Index)          │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🔒 Zero-PII & COPPA Compliance

| Security Dimension | Implementation Detail |
|---|---|
| **Child Identity** | Completely anonymous. Identified only by the hash of 3 icons: `SHA256(icon1 + ":" + icon2 + ":" + icon3 + ":" + salt)`. |
| **Entropy** | $60^3 = 216,000$ combinations + IP rate limiting (5 attempts/min) to prevent brute-force attacks. |
| **Parent Verification** | Guarded by randomized adult arithmetic challenges (e.g. $14 \times 3 =$ ?). Eliminates the need to collect adult passwords or credit cards. |
| **Content Safety** | Automated kid-safe profanity filter masks inappropriate words and prevents child PII (phone/email) from entering code blocks. |
| **Asset Security** | Zero third-party audio or video trackers. 100% of sound FX are synthesized locally in the browser via Web Audio API. |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, React Router 6 (SPA), TypeScript Strict, TailwindCSS 3, Lucide React
- **3D & Spatial Computing**: Three.js, `@react-three/fiber`, `@react-three/drei`, WebXR Device API
- **Visual Programming**: Google Blockly with custom bilingual Kiswahili/English blocks and Python/JS code generators
- **Backend**: Express 5, Node.js, pluggable file/memory storage adapter
- **Audio**: Web Audio API (real-time oscillator and gain synthesis)
- **Testing**: Vitest & Bun Test (24/24 unit test coverage)
- **Tooling**: Vite 8, Bun, ESLint, TypeScript

---

## 🚦 Getting Started

### Prerequisites
- Node.js 20+ or [Bun](https://bun.sh/) 1.1+
- `pnpm` or `bun`

### Installation
```bash
git clone https://github.com/creova-gif/codalot.git
cd codalot
bun install # or pnpm install
```

### Development Server
```bash
bun run dev # or pnpm dev
```
Open [http://localhost:8080](http://localhost:8080) to explore the studio.

### Production Build
```bash
bun run build # or pnpm build
```
Compiles both the client SPA (`dist/spa`) and SSR server bundle (`dist/server`).

### Test Suite Execution
```bash
bun test server/test/ shared/test/ client/test/ # or pnpm test
```

### TypeScript Validation
```bash
./node_modules/.bin/tsc --noEmit # or pnpm typecheck
```

---

## 🧪 Testing & Quality Gates

The platform maintains 100% passing automated test coverage across all critical layers:

```
✓ client/test/sound-fx.test.ts          (Web Audio oscillator safe execution)
✓ client/test/loop-guard.test.ts        (5,000 ops loop runaway protection)
✓ client/test/dual-code.test.ts         (Blockly to Python & JavaScript live conversion)
✓ client/test/copilot-mode.test.ts      (Obstacle collision & star collection logic)
✓ server/test/room-auth.test.ts         (3-icon passcode creation, login, rate limits)
✓ server/test/project-persistence.test.ts (Optimistic revision locking & sharing)
✓ server/test/parent-feed.test.ts       (Parent milestone feed & mealtime talk sparks)
✓ shared/test/profanity-filter.test.ts  (PII masking & profanity sanitization)

24 passed · 0 failed · 85 expect assertions
```

---

## 📄 License & Community

Codalot is open source under the [MIT License](LICENSE) — free forever.  
See [CONTRIBUTING.md](CONTRIBUTING.md) for how to help, [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community rules, and [GOVERNANCE.md](GOVERNANCE.md) for how decisions get made.

Created with care for curious young minds. Imagine it. Make it. Solve it. Share it.  
© 2026 Codalot / CREOVA Solutions.
