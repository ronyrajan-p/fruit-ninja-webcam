// Procedurally-drawn fruit types. Kept vector-based (no image assets) so the
// game has zero sprite loading time and a tiny bundle footprint.
export const FRUIT_TYPES = [
  { name: "watermelon", radius: 42, skin: "#3F7D3A", flesh: "#E75B5B", points: 10 },
  { name: "orange", radius: 32, skin: "#E08A2C", flesh: "#F2A93C", points: 10 },
  { name: "apple", radius: 30, skin: "#C1432D", flesh: "#F3E7C9", points: 10 },
  { name: "kiwi", radius: 26, skin: "#8FA646", flesh: "#BFE05A", points: 15 },
  { name: "pineapple", radius: 36, skin: "#D4A343", flesh: "#F1D27A", points: 20 },
];

let idCounter = 0;

export function spawnFruit(width, height, difficulty) {
  const type = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
  const x = width * (0.15 + Math.random() * 0.7);
  const vx = (Math.random() - 0.5) * 160 * difficulty.speedMul;
  // Launch upward hard enough to arc back down within the play area.
  const vy = -(height * 0.9 + Math.random() * height * 0.35) * difficulty.speedMul;

  return {
    id: ++idCounter,
    isBomb: false,
    type,
    x,
    y: height + type.radius,
    vx,
    vy,
    radius: type.radius,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 4,
    sliced: false,
    sliceAngle: 0,
    halves: null, // populated on slice: [{x,y,vx,vy}, {x,y,vx,vy}]
    missed: false,
  };
}

export function spawnBomb(width, height, difficulty) {
  const x = width * (0.15 + Math.random() * 0.7);
  const vx = (Math.random() - 0.5) * 140 * difficulty.speedMul;
  const vy = -(height * 0.85 + Math.random() * height * 0.3) * difficulty.speedMul;

  return {
    id: ++idCounter,
    isBomb: true,
    x,
    y: height + 34,
    vx,
    vy,
    radius: 30,
    rotation: 0,
    rotationSpeed: (Math.random() - 0.5) * 2,
    sliced: false,
    missed: false,
  };
}

const GRAVITY = 620; // px/s^2, tuned for a satisfying arc at typical viewport sizes

export function updateEntity(entity, dt) {
  entity.vy += GRAVITY * dt;
  entity.x += entity.vx * dt;
  entity.y += entity.vy * dt;
  entity.rotation += entity.rotationSpeed * dt;

  if (entity.halves) {
    for (const half of entity.halves) {
      half.vy += GRAVITY * dt;
      half.x += half.vx * dt;
      half.y += half.vy * dt;
      half.rotation += half.rotationSpeed * dt;
    }
  }
}

export function sliceFruit(fruit, sliceDirX, sliceDirY) {
  fruit.sliced = true;
  // Perpendicular kick so the two halves separate along the slice line.
  const kickX = -sliceDirY * 90;
  const kickY = sliceDirX * 90;
  fruit.halves = [
    {
      x: fruit.x,
      y: fruit.y,
      vx: fruit.vx - kickX,
      vy: fruit.vy - kickY - 40,
      rotation: fruit.rotation,
      rotationSpeed: fruit.rotationSpeed - 3,
      side: -1,
    },
    {
      x: fruit.x,
      y: fruit.y,
      vx: fruit.vx + kickX,
      vy: fruit.vy + kickY - 40,
      rotation: fruit.rotation,
      rotationSpeed: fruit.rotationSpeed + 3,
      side: 1,
    },
  ];
}

function drawFruitBody(ctx, radius, skin, flesh) {
  const gradient = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.2, 0, 0, radius);
  gradient.addColorStop(0, lighten(skin, 25));
  gradient.addColorStop(1, skin);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(-radius * 0.35, -radius * 0.4, radius * 0.28, radius * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fill();

  // stem
  ctx.strokeStyle = "#4A3826";
  ctx.lineWidth = Math.max(2, radius * 0.09);
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.92);
  ctx.lineTo(radius * 0.12, -radius * 1.18);
  ctx.stroke();

  void flesh;
}

function drawFruitHalf(ctx, radius, skin, flesh, side) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, side > 0 ? -Math.PI / 2 : Math.PI / 2, side > 0 ? Math.PI / 2 : (3 * Math.PI) / 2);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.86, side > 0 ? -Math.PI / 2 : Math.PI / 2, side > 0 ? Math.PI / 2 : (3 * Math.PI) / 2);
  ctx.closePath();
  ctx.fillStyle = flesh;
  ctx.fill();
}

export function drawFruit(ctx, fruit) {
  const { type } = fruit;
  if (!fruit.sliced) {
    ctx.save();
    ctx.translate(fruit.x, fruit.y);
    ctx.rotate(fruit.rotation);
    drawFruitBody(ctx, type.radius, type.skin, type.flesh);
    ctx.restore();
    return;
  }

  for (const half of fruit.halves) {
    ctx.save();
    ctx.translate(half.x, half.y);
    ctx.rotate(half.rotation);
    drawFruitHalf(ctx, type.radius, type.skin, type.flesh, half.side);
    ctx.restore();
  }
}

export function drawBomb(ctx, bomb) {
  ctx.save();
  ctx.translate(bomb.x, bomb.y);
  ctx.rotate(bomb.rotation);

  const gradient = ctx.createRadialGradient(-8, -8, 4, 0, 0, bomb.radius);
  gradient.addColorStop(0, "#3a3a3a");
  gradient.addColorStop(1, "#0d0d0d");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, bomb.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#D4A343";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bomb.radius * 0.2, -bomb.radius * 0.9);
  ctx.quadraticCurveTo(bomb.radius * 0.6, -bomb.radius * 1.3, bomb.radius * 0.75, -bomb.radius * 1.55);
  ctx.stroke();

  ctx.fillStyle = "#F2A93C";
  ctx.beginPath();
  ctx.arc(bomb.radius * 0.75, -bomb.radius * 1.55, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function lighten(hex, amt) {
  const num = parseInt(hex.replace("#", ""), 16);
  let r = (num >> 16) + amt;
  let g = ((num >> 8) & 0x00ff) + amt;
  let b = (num & 0x0000ff) + amt;
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `rgb(${r},${g},${b})`;
}
