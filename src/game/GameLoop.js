import { spawnFruit, spawnBomb, updateEntity, drawFruit, drawBomb, sliceFruit } from "./Fruit.js";
import { getSliceSegment, segmentIntersectsCircle } from "./SliceDetector.js";
import { musicEngine } from "../audio/MusicEngine.js";

const BASE_SPAWN_INTERVAL_MS = 950;
const MIN_SPAWN_INTERVAL_MS = 420;
const BOMB_CHANCE_BASE = 0.08;
const BOMB_CHANCE_MAX = 0.22;
const DIFFICULTY_RAMP_MS = 45000; // time to reach max difficulty

export class GameLoop {
  constructor({ canvas, store, trailRef, videoRef }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.store = store;
    this.trailRef = trailRef;
    this.videoRef = videoRef;

    this.entities = [];
    this.particles = [];
    this.lastFrameTime = performance.now();
    this.spawnTimer = 0;
    this.elapsed = 0;
    this.running = false;
    this.frameCount = 0;
    this.fpsTimer = 0;

    this.onBombHit = null; // callback for screen-flash effects

    this.loop = this.loop.bind(this);
  }

  start() {
    this.entities = [];
    this.particles = [];
    this.elapsed = 0;
    this.spawnTimer = 0;
    this.running = true;
    this.lastFrameTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
  }

  getDifficulty() {
    const t = Math.min(1, this.elapsed / DIFFICULTY_RAMP_MS);
    return {
      speedMul: 1 + t * 0.7,
      spawnInterval: BASE_SPAWN_INTERVAL_MS - t * (BASE_SPAWN_INTERVAL_MS - MIN_SPAWN_INTERVAL_MS),
      bombChance: BOMB_CHANCE_BASE + t * (BOMB_CHANCE_MAX - BOMB_CHANCE_BASE),
    };
  }

  spawnWave(difficulty) {
    const width = this.canvas.width / window.devicePixelRatio;
    const height = this.canvas.height / window.devicePixelRatio;
    const isBomb = Math.random() < difficulty.bombChance;
    this.entities.push(
      isBomb ? spawnBomb(width, height, difficulty) : spawnFruit(width, height, difficulty)
    );

    // Occasionally throw a small multi-fruit burst for variety.
    if (!isBomb && Math.random() < 0.25) {
      this.entities.push(spawnFruit(width, height, difficulty));
    }
  }

  spawnJuice(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 160;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.5 + Math.random() * 0.3,
        age: 0,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  // The hand-tracking hook stores fingertip positions normalized to [0,1]
  // so it stays independent of canvas size. Convert to pixel space here,
  // fresh each frame, rather than mutating the hook's own buffer.
  getPixelTrail() {
    const width = this.canvas.width / window.devicePixelRatio;
    const height = this.canvas.height / window.devicePixelRatio;
    return this.trailRef.current.map((p) => ({
      x: p.x * width,
      y: p.y * height,
      t: p.t,
    }));
  }

  handleSlice(pixelTrail) {
    const segment = getSliceSegment(pixelTrail);
    if (!segment) return;

    let hitAny = false;

    for (const entity of this.entities) {
      if (entity.sliced) continue;
      const hit = segmentIntersectsCircle(segment, entity.x, entity.y, entity.radius);
      if (!hit) continue;

      hitAny = true;

      if (entity.isBomb) {
        entity.sliced = true;
        entity.missed = true; // remove without scoring
        this.store.getState().loseLife(3);
        musicEngine.playBomb();
        this.onBombHit?.();
      } else {
        sliceFruit(entity, segment.dirX, segment.dirY);
        this.spawnJuice(entity.x, entity.y, entity.type.flesh);
        this.store.getState().registerSlice(entity.type.points);
        musicEngine.playSlice();
      }
    }

    if (!hitAny) return;
  }

  update(dt) {
    const difficulty = this.getDifficulty();
    this.elapsed += dt * 1000;
    this.spawnTimer += dt * 1000;

    if (this.spawnTimer >= difficulty.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnWave(difficulty);
    }

    const height = this.canvas.height / window.devicePixelRatio;

    for (const entity of this.entities) {
      updateEntity(entity, dt);
    }

    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 400 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);

    const pixelTrail = this.getPixelTrail();
    this.currentPixelTrail = pixelTrail;
    this.handleSlice(pixelTrail);

    // Remove entities that have fallen off-screen; unsliced fruit costs a life.
    const survivors = [];
    for (const entity of this.entities) {
      const offscreen = entity.y - entity.radius > height + 60;
      const sliceOffscreen =
        entity.sliced &&
        entity.halves &&
        entity.halves.every((h) => h.y - entity.radius > height + 80);

      if (entity.isBomb && entity.missed) continue; // bombs vanish immediately on hit

      if (offscreen && !entity.sliced) {
        if (!entity.isBomb) {
          this.store.getState().loseLife(1);
        }
        continue;
      }
      if (entity.sliced && (sliceOffscreen || offscreen)) continue;

      survivors.push(entity);
    }
    this.entities = survivors;
  }

  draw() {
    const ctx = this.ctx;
    const dpr = window.devicePixelRatio || 1;
    const width = this.canvas.width / dpr;
    const height = this.canvas.height / dpr;

    ctx.clearRect(0, 0, width, height);

    const blackBackground = this.store.getState().blackBackground;
    const video = this.videoRef?.current;

    if (!blackBackground && video && video.readyState >= 2) {
      ctx.save();
      // Mirror horizontally so the feed reads naturally, matching fingertip mirroring.
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, width, height);
      ctx.restore();
      ctx.fillStyle = "rgba(20,17,15,0.28)";
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = blackBackground ? "#000000" : "#1D1915";
      ctx.fillRect(0, 0, width, height);
    }

    for (const entity of this.entities) {
      if (entity.isBomb) drawBomb(ctx, entity);
      else drawFruit(ctx, entity);
    }

    for (const p of this.particles) {
      const alpha = 1 - p.age / p.life;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    this.drawSliceTrail(ctx);
    this.drawFingertipReticle(ctx);
  }

  drawFingertipReticle(ctx) {
    const trail = this.currentPixelTrail || [];
    if (!trail.length) return;
    const tip = trail[trail.length - 1];
    if (performance.now() - tip.t > 200) return;

    ctx.save();
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(212,163,67,0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#EDE6D6";
    ctx.fill();
    ctx.restore();
  }

  drawSliceTrail(ctx) {
    const trail = this.currentPixelTrail || [];
    if (trail.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const now = performance.now();

    for (let i = 1; i < trail.length; i++) {
      const prev = trail[i - 1];
      const curr = trail[i];
      const age = (now - curr.t) / 250;
      const alpha = Math.max(0, 1 - age);
      if (alpha <= 0) continue;

      const gradient = ctx.createLinearGradient(prev.x, prev.y, curr.x, curr.y);
      gradient.addColorStop(0, `rgba(212,163,67,${alpha * 0.2})`);
      gradient.addColorStop(1, `rgba(237,230,214,${alpha})`);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 3 + alpha * 5;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  loop(now) {
    if (!this.running) return;

    const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;

    this.frameCount++;
    this.fpsTimer += dt * 1000;
    if (this.fpsTimer >= 500) {
      this.store.getState().setFps(Math.round(this.frameCount / (this.fpsTimer / 1000)));
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    this.update(dt);
    this.draw();

    requestAnimationFrame(this.loop);
  }
}
