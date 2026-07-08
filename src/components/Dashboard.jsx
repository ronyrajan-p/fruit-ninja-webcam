import { useGameStore } from "../store/gameStore.js";

export default function Dashboard() {
  const score = useGameStore((s) => s.score);
  const lives = useGameStore((s) => s.lives);
  const combo = useGameStore((s) => s.combo);
  const handDetected = useGameStore((s) => s.handDetected);
  const fps = useGameStore((s) => s.fps);

  return (
    <div className="flex items-center justify-between px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="font-brush text-3xl text-paper sm:text-4xl">斬</span>
        <div>
          <p className="font-display text-sm uppercase tracking-[0.2em] text-steel">Score</p>
          <p className="font-mono text-2xl font-semibold text-gold sm:text-3xl">
            {Math.round(score).toString().padStart(4, "0")}
          </p>
        </div>
      </div>

      {combo > 1 && (
        <div
          key={combo}
          className="combo-pop hidden font-display text-lg font-semibold text-bamboo sm:block"
        >
          {combo}x combo
        </div>
      )}

      <div className="flex items-center gap-4">
        <div
          className="flex items-center gap-1.5 font-mono text-xs text-steel"
          title={handDetected ? "Hand tracked" : "No hand detected"}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              handDetected ? "bg-bamboo" : "bg-hanko"
            }`}
          />
          {handDetected ? "tracking" : "no hand"}
          <span className="hidden text-paper-dim sm:inline">· {fps} fps</span>
        </div>

        <div className="flex gap-1.5" aria-label={`${lives} lives remaining`}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              className={`hanko-seal grid h-6 w-6 place-items-center rounded-full font-brush text-xs ${
                i < lives ? "bg-hanko text-paper" : "bg-ink-light text-steel/40"
              }`}
            >
              生
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
