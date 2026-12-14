/**
 * Fixed-capacity object pools. Nothing in the combat loop allocates after
 * createRun: acquire/release recycle pre-made entries (zero-churn policy
 * from docs/06 — projectiles, sparks, casings, explosions, pickups).
 */
export interface Poolable {
  active: boolean;
  idx: number;
}
export interface Pool<T extends Poolable> {
  items: T[];
  free: number[];
}
export function makePool<T extends Poolable>(
  size: number,
  make: (idx: number) => T,
): Pool<T> {
  const items = Array.from({ length: size }, (_, i) => make(i));
  const free = items.map((_, i) => i);
  free.reverse();
  return { items, free };
}
export function acquire<T extends Poolable>(pool: Pool<T>): T | null {
  const i = pool.free.pop();
  if (i === undefined) return null;
  const item = pool.items[i];
  item.active = true;
  return item;
}
export function release<T extends Poolable>(pool: Pool<T>, item: T): void {
  if (!item.active) return;
  item.active = false;
  pool.free.push(item.idx);
}
export function clearPool<T extends Poolable>(pool: Pool<T>): void {
  for (const item of pool.items) item.active = false;
  pool.free.length = 0;
  for (let i = pool.items.length - 1; i >= 0; i--) pool.free.push(i);
}
