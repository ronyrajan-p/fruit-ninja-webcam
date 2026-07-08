// Converts raw fingertip motion into discrete "slice" segments and tests
// those segments against fruit/bomb hitboxes for the current frame.

// Minimum pixel-per-second speed for a hand movement to count as a slice
// rather than idle drift. Tuned for a ~640px-wide play area.
const SLICE_VELOCITY_THRESHOLD = 900;

// Caps how far back we look for the "previous" point, so a stale point
// after a tracking dropout doesn't produce a bogus giant slice segment.
const MAX_SEGMENT_MS = 120;

export function getSliceSegment(trail) {
  if (trail.length < 2) return null;

  const curr = trail[trail.length - 1];
  const prev = trail[trail.length - 2];
  const dt = (curr.t - prev.t) / 1000;
  if (dt <= 0 || dt > MAX_SEGMENT_MS / 1000) return null;

  const dx = curr.x - prev.x;
  const dy = curr.y - prev.y;
  const distance = Math.hypot(dx, dy);
  const speed = distance / dt;

  if (speed < SLICE_VELOCITY_THRESHOLD) return null;

  return {
    x1: prev.x,
    y1: prev.y,
    x2: curr.x,
    y2: curr.y,
    dirX: dx / (distance || 1),
    dirY: dy / (distance || 1),
    speed,
  };
}

// Closest-point-on-segment test against a circle, used to detect whether a
// slice segment passes through a fruit/bomb this frame.
export function segmentIntersectsCircle(segment, cx, cy, radius) {
  const { x1, y1, x2, y2 } = segment;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;

  let t = lengthSq === 0 ? 0 : ((cx - x1) * dx + (cy - y1) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));

  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;
  const distSq = (cx - closestX) ** 2 + (cy - closestY) ** 2;

  return distSq <= radius * radius;
}
