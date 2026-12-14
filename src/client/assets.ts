/**
 * Hand-wired production art registry — Last Light: Breach.
 *
 * Every entry is a Flow-produced asset from `source-assets/flow-batch2/`,
 * keyed/trimmed/sized by hand into `assets/world/`. Nothing here is
 * procedurally generated; new art enters only by picking a file and
 * registering it with its world size.
 */
export type DistrictId = "foundry" | "canal" | "signal" | "ash" | "crown";
export type AssetKey = string;

type Entry = { url: string; /** width in world units (pattern textures: tile size) */ w: number };

const world = (name: string): string =>
  new URL(`../../assets/world/${name}`, import.meta.url).href;

const registry: Record<string, Entry> = {
  // Player rigs (nose east)
  "rig-wren": { url: world("rig-wren.png"), w: 2.75 },
  "rig-dart": { url: world("rig-dart.png"), w: 2.75 },
  // Machines — normal cast
  "enemy-m01": { url: world("enemy-m01.png"), w: 2.1 },
  "enemy-m02": { url: world("enemy-m02.png"), w: 2.2 },
  "enemy-m03": { url: world("enemy-m03.png"), w: 2.3 },
  // District wardens (elite cast)
  "enemy-m04": { url: world("enemy-m04.png"), w: 3.1 },
  "enemy-m05": { url: world("enemy-m05.png"), w: 3.1 },
  "enemy-m06": { url: world("enemy-m06.png"), w: 3.1 },
  "enemy-m07": { url: world("enemy-m07.png"), w: 3.1 },
  "enemy-m08": { url: world("enemy-m08.png"), w: 3.25 },
  // Environment packs — floor is a tiling texture (w = tile world size)
  "floor-foundry": { url: world("floor-foundry.jpg"), w: 4 },
  "floor-canal": { url: world("floor-canal.jpg"), w: 4 },
  "floor-signal": { url: world("floor-signal.jpg"), w: 4 },
  "floor-ash": { url: world("floor-ash.jpg"), w: 4 },
  "floor-crown": { url: world("floor-crown.jpg"), w: 4 },
  "wall-foundry": { url: world("wall-foundry.png"), w: 2.6 },
  "wall-canal": { url: world("wall-canal.png"), w: 2.6 },
  "wall-signal": { url: world("wall-signal.png"), w: 2.6 },
  "wall-ash": { url: world("wall-ash.png"), w: 2.6 },
  "wall-crown": { url: world("wall-crown.png"), w: 2.6 },
  "crate-foundry": { url: world("crate-foundry.png"), w: 2.3 },
  "crate-canal": { url: world("crate-canal.png"), w: 2.3 },
  "crate-signal": { url: world("crate-signal.png"), w: 2.3 },
  "crate-ash": { url: world("crate-ash.png"), w: 2.3 },
  "crate-crown": { url: world("crate-crown.png"), w: 2.3 },
  "gate-foundry": { url: world("gate-foundry.png"), w: 5.2 },
  "gate-canal": { url: world("gate-canal.png"), w: 5.2 },
  "gate-signal": { url: world("gate-signal.png"), w: 5.2 },
  "gate-ash": { url: world("gate-ash.png"), w: 5.2 },
  "gate-crown": { url: world("gate-crown.png"), w: 5.2 },
  // Effects
  "fx-muzzle": { url: world("fx-muzzle.png"), w: 1.3 },
  "fx-impact": { url: world("fx-impact.png"), w: 1.5 },
  "fx-explosion": { url: world("fx-explosion.png"), w: 3 },
  "fx-emp-arc": { url: world("fx-emp-arc.png"), w: 9 },
  "fx-glint": { url: world("fx-glint.png"), w: 1 },
  "fx-emp-ring": { url: world("fx-emp-ring.png"), w: 4.6 },
  "fx-barrier": { url: world("fx-barrier.png"), w: 7 },
  "fx-frag": { url: world("fx-frag.png"), w: 3.8 },
  // Pickups (legacy cells, kept from the first intake)
  cell: { url: world("cell-battery.png"), w: 1.0 },
  cellSpare: { url: world("cell-battery-3.png"), w: 1.0 },
};

const images = new Map<string, HTMLImageElement>();

export function loadWorldAssets(): void {
  for (const [key, entry] of Object.entries(registry)) {
    if (images.has(key)) continue;
    const im = new Image();
    im.src = entry.url;
    images.set(key, im);
  }
}

export function asset(key: string): { im: HTMLImageElement; w: number } | null {
  const entry = registry[key];
  const im = images.get(key);
  if (!entry || !im || !im.complete || im.naturalWidth === 0) return null;
  return { im, w: entry.w };
}

const DISTRICTS: DistrictId[] = ["foundry", "canal", "signal", "ash", "crown"];

export const floorFor = (d: DistrictId): string => `floor-${d}`;
export const wallFor = (d: DistrictId): string => `wall-${d}`;
export const crateFor = (d: DistrictId): string => `crate-${d}`;
export const gateFor = (d: DistrictId): string => `gate-${d}`;
/** Elite warden skin per district: foundry→m04 … crown→m08. */
export const wardenFor = (d: DistrictId): string =>
  `enemy-m0${4 + Math.max(0, DISTRICTS.indexOf(d))}`;
/**
 * Machine skin: sweepers run M01 (foundry/signal/crown) or the M03
 * charger body (canal/ash); Nailers always M02; elites wear the
 * district warden.
 */
export function enemySprite(
  type: "sweeper" | "riveter",
  d: DistrictId,
  elite: boolean,
): string {
  if (elite) return wardenFor(d);
  if (type === "riveter") return "enemy-m02";
  return d === "canal" || d === "ash" ? "enemy-m03" : "enemy-m01";
}

export function rigSprite(rig: string): string | null {
  if (rig === "wren") return "rig-wren";
  if (rig === "dart") return "rig-dart";
  return null; // relay/atlas keep the procedural fallback until their art lands
}
