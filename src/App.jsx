import { useEffect, useRef, useState } from "react";
import { useHandTracking } from "./hooks/useHandTracking.js";
import { useGameStore } from "./store/gameStore.js";
import { musicEngine } from "./audio/MusicEngine.js";
import GameCanvas from "./components/GameCanvas.jsx";
import Dashboard from "./components/Dashboard.jsx";
import StartScreen from "./components/StartScreen.jsx";
import GameOverScreen from "./components/GameOverScreen.jsx";

export default function App() {
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const setPhase = useGameStore((s) => s.setPhase);
  const setHandDetected = useGameStore((s) => s.setHandDetected);
  const musicEnabled = useGameStore((s) => s.musicEnabled);

  const [flash, setFlash] = useState(false);

  // Camera + model load as soon as the app mounts (not on "Begin") so the
  // start button is only enabled once tracking is actually ready.
  const { videoRef, isReady, handDetected, error, trailRef } = useHandTracking({
    enabled: true,
  });

  useEffect(() => {
    setHandDetected(handDetected);
  }, [handDetected, setHandDetected]);

  useEffect(() => {
    musicEngine.setMuted(!musicEnabled);
  }, [musicEnabled]);

  useEffect(() => {
    if (phase !== "playing") musicEngine.stop();
  }, [phase]);

  const handleStart = () => {
    // Web Audio requires a user gesture to start — this click qualifies.
    musicEngine.start();
    startGame();
  };
  const handleRestart = () => setPhase("idle");

  const handleBombHit = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 420);
  };

  return (
    <div className="relative flex h-full flex-col bg-ink">
      <div className="grain-overlay" />

      <header className="border-b border-ink-light/60">
        <Dashboard />
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
        <div className="torn-frame relative aspect-[4/3] w-full max-w-3xl overflow-hidden bg-ink-light shadow-2xl">
          <video ref={videoRef} className="hidden" playsInline muted />

          <GameCanvas
            videoRef={videoRef}
            trailRef={trailRef}
            active={phase === "playing"}
            onBombHit={handleBombHit}
          />

          {flash && (
            <div className="bomb-flash pointer-events-none absolute inset-0 z-10 bg-hanko" />
          )}

          {phase === "idle" && (
            <StartScreen onStart={handleStart} cameraError={error} cameraReady={isReady} />
          )}

          {phase === "gameover" && <GameOverScreen onRestart={handleRestart} />}
        </div>
      </main>

      <footer className="px-6 pb-4 text-center font-mono text-xs text-steel/70">
        Swipe your index finger across a fruit to slice it · avoid the bombs
      </footer>
    </div>
  );
}
