# 🍉 Fruit Ninja — Webcam Hand-Tracking Edition

A browser-based reimagining of the classic **Fruit Ninja** game. Instead of swiping on a touchscreen, players slice fruit in mid-air using **real-time hand tracking through their webcam** — turning any laptop into a motion-controlled arcade dashboard.

---

## 📖 Overview

This project combines a classic arcade game loop with computer-vision-based gesture control:

- Fruits are launched onto the screen and must be sliced before they fall.
- The webcam feed is processed in real time to detect the player's hand and fingertip position.
- Fast hand movements across a fruit's hitbox register as a "slice," splitting the fruit and awarding points.
- Missing fruits (letting them fall) or slicing bombs costs lives.
- A dashboard UI displays score, combo streak, lives, and game state.

---

## ✨ Features

- 🎥 **Webcam-based hand tracking** — no mouse, keyboard, or touch input required to play
- 🔪 **Slice detection** — velocity-based gesture recognition to distinguish a slice from idle hand movement
- 🍎 **Physics-based fruit motion** — fruits launch, arc under gravity, and fall naturally
- 💣 **Bombs & hazards** — slicing a bomb ends the game or reduces lives
- 🔥 **Combo system** — slicing multiple fruits in one swipe multiplies score
- 📊 **Live dashboard** — real-time score, combo, lives, and session stats
- 🎮 **Difficulty scaling** — spawn rate and fruit speed increase over time
- 🎵 **Original in-browser music & SFX** — an 8-bit-style score and slice/bomb sound effects synthesized live via the Web Audio API (no external audio files, no licensing concerns); toggle on/off anytime
- ⬛ **Black background mode** — optionally hide the live camera feed and slice fruit against a plain black backdrop instead; hand tracking keeps working either way
- 🖥️ **Runs entirely in-browser** — no server-side processing required for gameplay

---

## 🛠️ Tech Stack

| Layer                  | Technology | Why |
|------------------------|------------|-----|
| Hand Tracking / CV     | [MediaPipe Tasks Vision — HandLandmarker](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) | GPU-accelerated (WebGL delegate), runs at 30+ FPS in-browser via WASM, low-latency 21-point landmark model purpose-built for real-time gesture tracking |
| Rendering / Game Loop  | HTML5 Canvas (2D context) | Lowest-overhead rendering path for 2D sprites; avoids WebGL/Three.js overhead unnecessary for this game's visual complexity |
| Frontend Framework     | React + Vite | Vite's native ESM dev server and esbuild-based bundling give near-instant HMR and minimal production bundle size |
| Physics                | Custom lightweight 2D kinematics (gravity, parabolic trajectory, AABB/circle collision) | A full physics engine adds unneeded weight; fruit motion only requires projectile math and simple collision checks |
| Styling / Dashboard UI | Tailwind CSS | Utility-first, purges unused CSS at build time, keeps shipped CSS minimal |
| State Management       | Zustand | Minimal-boilerplate, no-context-provider store with negligible re-render overhead — well suited to a 60fps game loop |
| Build/Bundler          | Vite (esbuild + Rollup) | Fast dev builds and optimized, tree-shaken production output |

This stack keeps the hand-tracking inference loop and game render loop both running efficiently within the same 60 FPS frame budget.

---

## 📂 Project Structure

```
fruit-ninja-webcam/
├── public/
│   └── assets/              # Fruit sprites, bomb sprites, sound effects
├── src/
│   ├── audio/
│   │   └── MusicEngine.js   # Web Audio synthesized score + slice/bomb SFX
│   ├── components/
│   │   ├── GameCanvas.jsx   # Main game rendering surface
│   │   ├── Dashboard.jsx    # Score, lives, combo UI
│   │   └── WebcamFeed.jsx   # Camera capture + overlay
│   ├── hooks/
│   │   └── useHandTracking.js   # Wraps hand-tracking model, exposes fingertip coords
│   ├── game/
│   │   ├── Fruit.js         # Fruit entity: spawn, motion, collision
│   │   ├── Bomb.js          # Bomb entity
│   │   ├── SliceDetector.js # Converts hand motion into slice events
│   │   ├── PhysicsEngine.js # Gravity, trajectories, collisions
│   │   └── GameLoop.js      # Core update/render loop
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- A device with a working webcam
- A modern browser with `getUserMedia` support (Chrome, Edge, Firefox)

### Installation

```bash
git clone https://github.com/<your-username>/fruit-ninja-webcam.git
cd fruit-ninja-webcam
npm install
```

### Running Locally

```bash
npm run dev
```

Open the app in your browser and grant camera permissions when prompted.

### Build for Production

```bash
npm run build
```

---

## 🎮 How to Play

1. Allow webcam access when prompted.
2. Position your hand in front of the camera — a tracking indicator will follow your fingertip.
3. Swipe your hand quickly across fruits as they launch onto the screen to slice them.
4. Avoid slicing bombs.
5. Chain multiple fruits in a single swipe for combo bonuses.
6. Survive as long as possible and beat your high score.

---

## 🧠 How Hand Tracking Works

1. The webcam feed is captured via `getUserMedia`.
2. Each frame is passed to a hand-landmark detection model (e.g., MediaPipe Hands).
3. The detected index-fingertip coordinate (landmark 8 in the HandLandmarker output) is mapped from video space to canvas/game space.
4. Frame-to-frame position deltas are used to compute velocity and direction.
5. If velocity exceeds a slice threshold and the path intersects a fruit's hitbox, a slice event fires.

---

## 🎵 Music & Sound

The background score and slice/bomb sound effects are **synthesized live in the browser** using the Web Audio API (`src/audio/MusicEngine.js`) — an original 8-bit-style loop and noise-based hit sounds, generated from oscillators rather than an audio file. This keeps the project fully self-contained with no external audio asset to license, host, or download.

If you'd rather use a specific licensed or downloaded track instead, drop the file into `public/audio/` and swap `musicEngine.start()` in `src/App.jsx` for an `<audio>` element or a `Howler.js`/native `AudioBufferSourceNode` playback call.

Both music and the black-background arena mode (below) can be toggled from the start screen or the in-game HUD icons, and the choice is remembered between sessions.

## 🗺️ Roadmap

- [ ] Core game loop with fruit spawning and physics
- [ ] Webcam integration and hand-landmark detection
- [ ] Slice gesture detection and calibration
- [ ] Scoring, combo, and lives system
- [ ] Dashboard UI (score/lives/combo/game-over screen)
- [ ] Difficulty scaling and level progression
- [ ] Sound effects and juice (particle effects, screen shake)
- [ ] Leaderboard / high-score persistence
- [ ] Mobile/tablet camera support

---

## 🤝 Contributing

Contributions are welcome! Please open an issue to discuss major changes before submitting a pull request.

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Push and open a PR

---

## 📄 License

This project is licensed under the MIT License — see the `LICENSE` file for details.

---

## 🙏 Acknowledgments

- Inspired by the original **Fruit Ninja** by Halfbrick Studios
- Hand-tracking made possible by open-source computer vision models (e.g., MediaPipe)
