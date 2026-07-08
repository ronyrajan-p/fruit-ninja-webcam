import { useGameStore } from "../store/gameStore.js";

export default function StartScreen({ onStart, cameraError, cameraReady }) {
  const highScore = useGameStore((s) => s.highScore);
  const musicEnabled = useGameStore((s) => s.musicEnabled);
  const blackBackground = useGameStore((s) => s.blackBackground);
  const toggleMusic = useGameStore((s) => s.toggleMusic);
  const toggleBlackBackground = useGameStore((s) => s.toggleBlackBackground);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-ink/80 text-center backdrop-blur-sm">
      <h1 className="font-brush text-6xl text-paper sm:text-7xl">斬撃</h1>
      <div>
        <h2 className="font-display text-2xl font-semibold text-paper sm:text-3xl">
          Fruit Ninja — Webcam Edition
        </h2>
        <p className="mt-2 max-w-sm font-display text-sm text-steel">
          Slice fruit with your bare hand. Your webcam tracks your index finger —
          swipe fast across the fruit to cut it. Avoid the bombs.
        </p>
      </div>

      {highScore > 0 && (
        <p className="font-mono text-sm text-gold">Best score: {Math.round(highScore)}</p>
      )}

      <div className="flex gap-3 font-display text-sm text-paper">
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-steel/30 px-4 py-2 transition hover:border-gold">
          <input
            type="checkbox"
            checked={musicEnabled}
            onChange={toggleMusic}
            className="accent-hanko"
          />
          Music
        </label>
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-steel/30 px-4 py-2 transition hover:border-gold">
          <input
            type="checkbox"
            checked={blackBackground}
            onChange={toggleBlackBackground}
            className="accent-hanko"
          />
          Black background
        </label>
      </div>

      {cameraError ? (
        <div className="max-w-sm rounded-lg border border-hanko/50 bg-hanko/10 px-4 py-3 font-display text-sm text-paper">
          {cameraError}
        </div>
      ) : (
        <button
          onClick={onStart}
          disabled={!cameraReady}
          className="hanko-seal rounded-full bg-hanko px-8 py-3 font-display text-lg font-semibold text-paper transition disabled:cursor-wait disabled:opacity-60"
        >
          {cameraReady ? "Begin" : "Warming up camera…"}
        </button>
      )}

      <p className="max-w-xs font-mono text-xs text-steel">
        Requires camera access. Play somewhere well-lit with your hand clearly in frame.
      </p>
    </div>
  );
}
