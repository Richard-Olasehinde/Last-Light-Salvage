/**
 * Hand-wired production art registry.
 *
 * Every entry below is one Flow-produced asset, hand-picked from
 * `source-assets/intake/` and sliced/keyed to `assets/world/` by hand.
 * Nothing here is procedurally generated; add new art only by picking a
 * file, slicing the cell and registering it with its world size.
 */
export type AssetKey =
  | "rig"
  | "sweeper"
  | "cell"
  | "cellSpare"
  | "floor"
  | "wall";

type Entry = { url: string; /** width in world units; 0 = tiling texture */ w: number };

const registry: Record<AssetKey, Entry> = {
  // Rover "Wren" idle, screen-up pose — Rover_idle_pose_sheet_62c9b6a2.jpg
  rig: { url: new URL("../../assets/world/rig-wren.png", import.meta.url).href, w: 2.35 },
  // Sweep Drone hostile, screen-up pose — Game_assets_for_sweeper_machine_06ee4052.jpg
  sweeper: { url: new URL("../../assets/world/enemy-sweeper.png", import.meta.url).href, w: 2.05 },
  // Power cell (locked/dark state) — 2D_game_asset_sprite_sheet_d984f58f.jpg
  cell: { url: new URL("../../assets/world/cell-battery.png", import.meta.url).href, w: 0.8 },
  // Spare/optional power cell (amber core) — same sheet
  cellSpare: { url: new URL("../../assets/world/cell-battery-3.png", import.meta.url).href, w: 0.8 },
  // Foundry floor panel — Game_environment_tile_sheet_layout_1d4a794c.jpg
  floor: { url: new URL("../../assets/world/tile-floor.png", import.meta.url).href, w: 2.1 },
  // Rusted wall face — Game_environment_tile_sheet_layout_4137cc77.jpg
  wall: { url: new URL("../../assets/world/tile-wall.png", import.meta.url).href, w: 0 },
};

const images = new Map<AssetKey, HTMLImageElement>();

export function loadWorldAssets(): void {
  for (const [key, entry] of Object.entries(registry) as [AssetKey, Entry][]) {
    if (images.has(key)) continue;
    const im = new Image();
    im.src = entry.url;
    images.set(key, im);
  }
}

export function asset(key: AssetKey): { im: HTMLImageElement; w: number } | null {
  const im = images.get(key);
  if (!im || !im.complete || im.naturalWidth === 0) return null;
  return { im, w: registry[key].w };
}
