import { useGameStore } from "../store/gameStore.js";

export default function Dashboard() {
  const score = useGameStore((s) => s.score);
  const lives = useGameStore((s) => s.lives);
  const combo = useGameStore((s) => s.combo);
  const handDetected = useGameStore((s) => s.handDetected);
  const fps = useGameStore((s) => s.fps);
  const musicEnabled = useGameStore((s) => s.musicEnabled);
  const blackBackground = useGameStore((s) => s.blackBackground);
  const toggleMusic = useGameStore((s) => s.toggleMusic);
  const toggleBlackBackground = useGameStore((s) => s.toggleBlackBackground);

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
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleBlackBackground}
            title={blackBackground ? "Show camera feed" : "Hide camera feed (black background)"}
            aria-pressed={blackBackground}
            className="grid h-8 w-8 place-items-center rounded-full border border-steel/30 text-paper transition hover:border-gold hover:text-gold"
          >
            {blackBackground ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor" opacity="0.15" />
                <rect x="3" y="5" width="18" height="14" rx="2" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                <path d="m16 10 5-3v10l-5-3" />
              </svg>
            )}
          </button>

          <button
            onClick={toggleMusic}
            title={musicEnabled ? "Mute music" : "Unmute music"}
            aria-pressed={!musicEnabled}
            className="grid h-8 w-8 place-items-center rounded-full border border-steel/30 text-paper transition hover:border-gold hover:text-gold"
          >
            {musicEnabled ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" />
                <path d="M16 8a5 5 0 0 1 0 8" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" />
                <path d="m16 9 5 6" />
                <path d="m21 9-5 6" />
              </svg>
            )}
          </button>
        </div>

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
