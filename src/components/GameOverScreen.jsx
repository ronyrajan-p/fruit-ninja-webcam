import { useGameStore } from "../store/gameStore.js";

export default function GameOverScreen({ onRestart }) {
  const score = useGameStore((s) => s.score);
  const highScore = useGameStore((s) => s.highScore);
  const maxCombo = useGameStore((s) => s.maxCombo);
  const isNewHighScore = Math.round(score) >= highScore && score > 0;

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-ink/85 text-center backdrop-blur-sm">
      <span className="font-brush text-5xl text-hanko">終</span>
      <h2 className="font-display text-3xl font-semibold text-paper">Game Over</h2>

      <div className="space-y-1">
        <p className="font-mono text-4xl font-bold text-gold">{Math.round(score)}</p>
        {isNewHighScore && (
          <p className="font-display text-sm font-semibold text-bamboo">New best score!</p>
        )}
        <p className="font-display text-sm text-steel">Best combo: {maxCombo}x</p>
      </div>

      <button
        onClick={onRestart}
        className="hanko-seal rounded-full bg-hanko px-8 py-3 font-display text-lg font-semibold text-paper transition hover:brightness-110"
      >
        Play Again
      </button>
    </div>
  );
}
