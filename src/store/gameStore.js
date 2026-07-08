import { create } from "zustand";

const STARTING_LIVES = 3;
const HIGH_SCORE_KEY = "fruit-ninja-webcam:high-score";

function readHighScore() {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeHighScore(value) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(value));
  } catch {
    /* localStorage unavailable — ignore */
  }
}

export const useGameStore = create((set, get) => ({
  // "idle" | "calibrating" | "playing" | "gameover"
  phase: "idle",
  score: 0,
  lives: STARTING_LIVES,
  combo: 0,
  maxCombo: 0,
  highScore: readHighScore(),
  handDetected: false,
  fps: 0,

  startGame: () =>
    set({
      phase: "playing",
      score: 0,
      lives: STARTING_LIVES,
      combo: 0,
      maxCombo: 0,
    }),

  setPhase: (phase) => set({ phase }),

  setHandDetected: (handDetected) => set({ handDetected }),

  setFps: (fps) => set({ fps }),

  registerSlice: (points) =>
    set((state) => {
      const combo = state.combo + 1;
      return {
        score: state.score + points * (1 + Math.floor(combo / 3) * 0.5),
        combo,
        maxCombo: Math.max(state.maxCombo, combo),
      };
    }),

  resetCombo: () => set({ combo: 0 }),

  loseLife: (amount = 1) =>
    set((state) => {
      const lives = Math.max(0, state.lives - amount);
      if (lives === 0) {
        const finalScore = Math.round(state.score);
        if (finalScore > state.highScore) writeHighScore(finalScore);
        return {
          lives,
          phase: "gameover",
          highScore: Math.max(finalScore, state.highScore),
        };
      }
      return { lives, combo: 0 };
    }),

  endGame: () =>
    set((state) => {
      const finalScore = Math.round(state.score);
      if (finalScore > state.highScore) writeHighScore(finalScore);
      return { phase: "gameover", highScore: Math.max(finalScore, state.highScore) };
    }),
}));
