import { useEffect, useRef } from "react";
import { GameLoop } from "../game/GameLoop.js";
import { useGameStore } from "../store/gameStore.js";

export default function GameCanvas({ videoRef, trailRef, active, onBombHit }) {
  const canvasRef = useRef(null);
  const loopRef = useRef(null);

  // Resize the canvas backing store to match its displayed size, accounting
  // for device pixel ratio so slices stay pixel-accurate on retina displays.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return undefined;

    const loop = new GameLoop({ canvas, store: useGameStore, trailRef, videoRef });
    loop.onBombHit = onBombHit;
    loopRef.current = loop;
    loop.start();

    return () => {
      loop.stop();
      loopRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full cursor-none"
      aria-label="Game arena: webcam feed with fruit to slice"
    />
  );
}
