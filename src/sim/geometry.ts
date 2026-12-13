export interface Vec {
  x: number;
  y: number;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  id?: string;
}
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
export const length = (v: Vec) => Math.hypot(v.x, v.y);
export const normalize = (v: Vec): Vec => {
  const n = length(v);
  return n > 1e-8 ? { x: v.x / n, y: v.y / n } : { x: 0, y: 0 };
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpVec = (a: Vec, b: Vec, t: number): Vec => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
export const angleDelta = (a: number, b: number) =>
  Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const direction = (angle: number): Vec => ({
  x: Math.cos(angle),
  y: Math.sin(angle),
});
export function circleRect(p: Vec, r: number, w: Rect): boolean {
  const x = clamp(p.x, w.x, w.x + w.w),
    y = clamp(p.y, w.y, w.y + w.h);
  return (p.x - x) ** 2 + (p.y - y) ** 2 < r * r;
}
export function resolveCircle(p: Vec, r: number, w: Rect): Vec {
  const x = clamp(p.x, w.x, w.x + w.w),
    y = clamp(p.y, w.y, w.y + w.h);
  let dx = p.x - x,
    dy = p.y - y,
    d = Math.hypot(dx, dy);
  if (d >= r) return p;
  if (d > 1e-7)
    return {
      x: p.x + (dx / d) * (r - d + 0.0001),
      y: p.y + (dy / d) * (r - d + 0.0001),
    };
  const sides = [
    { d: p.x - w.x, x: w.x - r, y: p.y },
    { d: w.x + w.w - p.x, x: w.x + w.w + r, y: p.y },
    { d: p.y - w.y, x: p.x, y: w.y - r },
    { d: w.y + w.h - p.y, x: p.x, y: w.y + w.h + r },
  ];
  const side = sides.sort((a, b) => a.d - b.d)[0];
  return { x: side.x, y: side.y };
}
export function moveCircle(
  _p: Vec,
  desired: Vec,
  r: number,
  walls: Rect[],
  bounds: { w: number; h: number },
): Vec {
  let q = {
    x: clamp(desired.x, r + 0.6, bounds.w - r - 0.6),
    y: clamp(desired.y, r + 0.6, bounds.h - r - 0.6),
  };
  // Resolve stable wall order; a small correction is not a teleport.
  for (let pass = 0; pass < 3; pass++)
    for (const wall of walls) q = resolveCircle(q, r, wall);
  if (q.x !== desired.x || q.y !== desired.y) {
    // Prevent a corner correction from crossing another wall on the same tick.
    for (const wall of walls)
      if (circleRect(q, r, wall)) q = resolveCircle(q, r, wall);
  }
  return {
    x: clamp(q.x, r + 0.6, bounds.w - r - 0.6),
    y: clamp(q.y, r + 0.6, bounds.h - r - 0.6),
  };
}
export function segmentCircle(
  a: Vec,
  b: Vec,
  c: Vec,
  r: number,
): number | null {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    fx = a.x - c.x,
    fy = a.y - c.y;
  const aa = dx * dx + dy * dy;
  if (aa < 1e-10) return fx * fx + fy * fy <= r * r ? 0 : null;
  const bb = 2 * (fx * dx + fy * dy),
    cc = fx * fx + fy * fy - r * r,
    disc = bb * bb - 4 * aa * cc;
  if (disc < 0) return null;
  const t = (-bb - Math.sqrt(disc)) / (2 * aa);
  return t >= 0 && t <= 1 ? t : cc <= 0 ? 0 : null;
}
export function segmentRect(a: Vec, b: Vec, r: Rect): number | null {
  let low = 0,
    high = 1;
  const d = { x: b.x - a.x, y: b.y - a.y };
  for (const [p, q, min, max] of [
    [a.x, d.x, r.x, r.x + r.w],
    [a.y, d.y, r.y, r.y + r.h],
  ]) {
    if (Math.abs(q) < 1e-9) {
      if (p < min || p > max) return null;
      continue;
    }
    let t1 = (min - p) / q,
      t2 = (max - p) / q;
    if (t1 > t2) [t1, t2] = [t2, t1];
    low = Math.max(low, t1);
    high = Math.min(high, t2);
    if (low > high) return null;
  }
  return low;
}
export function visible(a: Vec, b: Vec, walls: Rect[]): boolean {
  return walls.every((w) => segmentRect(a, b, w) === null);
}
