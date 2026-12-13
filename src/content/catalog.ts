import type { Component } from "./operations";

export type RigId = "wren" | "dart" | "relay-rig" | "atlas";
export type ToolId =
  | "riveter"
  | "pulse-cutter"
  | "bolt-driver"
  | "arc-tap"
  | "foam-lance"
  | "hammer-coil";
export type DeviceId =
  | "sweep-drone"
  | "guard-ring"
  | "arc-sentry"
  | "beacon-lance"
  | "decoy-cell";
export type ModuleId =
  | "tether-guide"
  | "hull-plating"
  | "compact-axle"
  | "field-capacitor"
  | "recycler";
export type ItemId = RigId | ToolId | DeviceId | ModuleId;
export interface Rig {
  id: RigId;
  name: string;
  hp: number;
  speed: number;
  capacity: number;
  radius: number;
  cost: number;
  unlock: string;
  note: string;
}
export interface Tool {
  id: ToolId;
  name: string;
  cost: number;
  unlock: string;
  damage: number;
  interval: number;
  range: number;
  note: string;
}
export interface Device {
  id: DeviceId;
  name: string;
  slot: "A" | "B";
  cost: number;
  unlock: string;
  damage: number;
  interval: number;
  range: number;
  note: string;
}
export interface Module {
  id: ModuleId;
  name: string;
  cost: number;
  gradeTwoCost: number;
  unlock: string;
  note: string;
  tradeoff: string;
}

export const rigs: Rig[] = [
  {
    id: "wren",
    name: "Wren",
    hp: 100,
    speed: 6.4,
    capacity: 2,
    radius: 0.55,
    cost: 0,
    unlock: "Start",
    note: "Balanced. The entire campaign is reachable with free unlocks.",
  },
  {
    id: "dart",
    name: "Dart",
    hp: 75,
    speed: 8,
    capacity: 1,
    radius: 0.55,
    cost: 440,
    unlock: "LL08",
    note: "+15% dash travel; one battery. Reaches side caches.",
  },
  {
    id: "relay-rig",
    name: "Relay",
    hp: 105,
    speed: 5.8,
    capacity: 2,
    radius: 0.55,
    cost: 650,
    unlock: "LL13",
    note: "+1 device power with a battery; +0.75 m device range.",
  },
  {
    id: "atlas",
    name: "Atlas",
    hp: 145,
    speed: 4.8,
    capacity: 3,
    radius: 0.68,
    cost: 820,
    unlock: "LL18",
    note: "Three batteries can run both devices; higher turning inertia.",
  },
];
export const tools: Tool[] = [
  {
    id: "riveter",
    name: "Riveter",
    cost: 0,
    unlock: "Start",
    damage: 14,
    interval: 0.48,
    range: 6.2,
    note: "14 damage · 0.48 s · 6.2 m · one target",
  },
  {
    id: "pulse-cutter",
    name: "Pulse Cutter",
    cost: 0,
    unlock: "LL05",
    damage: 9,
    interval: 0.21,
    range: 3.8,
    note: "9 damage · 0.21 s · 3.8 m arc · up to two",
  },
  {
    id: "bolt-driver",
    name: "Bolt Driver",
    cost: 240,
    unlock: "LL08",
    damage: 28,
    interval: 0.95,
    range: 8.5,
    note: "28 damage · 0.95 s · 8.5 m · 50% on second small target",
  },
  {
    id: "arc-tap",
    name: "Arc Tap",
    cost: 340,
    unlock: "LL11",
    damage: 18,
    interval: 0.76,
    range: 5.5,
    note: "18 damage · 0.76 s · 5.5 m · one 60% chain",
  },
  {
    id: "foam-lance",
    name: "Foam Lance",
    cost: 450,
    unlock: "LL15",
    damage: 11,
    interval: 0.55,
    range: 5.2,
    note: "11 damage · 0.55 s · 5.2 m · 1.3 s drag; 28% cap",
  },
  {
    id: "hammer-coil",
    name: "Hammer Coil",
    cost: 600,
    unlock: "LL20",
    damage: 42,
    interval: 1.35,
    range: 4,
    note: "42 damage · 1.35 s · 4 m pulse · small-machine stagger",
  },
];
export const devices: Device[] = [
  {
    id: "sweep-drone",
    name: "Sweep Drone",
    slot: "A",
    cost: 0,
    unlock: "LL02",
    damage: 8,
    interval: 0.42,
    range: 5,
    note: "8 damage · 0.42 s · 5 m; 2 power",
  },
  {
    id: "guard-ring",
    name: "Guard Ring",
    slot: "A",
    cost: 0,
    unlock: "LL10",
    damage: 0,
    interval: 0,
    range: 0,
    note: "20% front damage reduction; 3 s wait after three blocks",
  },
  {
    id: "arc-sentry",
    name: "Arc Sentry",
    slot: "A",
    cost: 330,
    unlock: "LL12",
    damage: 17,
    interval: 1.6,
    range: 2.5,
    note: "17 damage · 1.6 s · up to three within 2.5 m",
  },
  {
    id: "beacon-lance",
    name: "Beacon Lance",
    slot: "B",
    cost: 0,
    unlock: "LL15",
    damage: 25,
    interval: 1.1,
    range: 7,
    note: "25 damage · 1.1 s · 7 m; 3 power",
  },
  {
    id: "decoy-cell",
    name: "Decoy Cell",
    slot: "B",
    cost: 470,
    unlock: "LL19",
    damage: 0,
    interval: 8,
    range: 5,
    note: "Draws nearby machines for 2 s every 8 s",
  },
];
export const modules: Module[] = [
  {
    id: "tether-guide",
    name: "Tether Guide",
    cost: 0,
    gradeTwoCost: 250,
    unlock: "LL03",
    note: "Trims speed loss per battery by 2, then 4 points.",
    tradeoff: "No tradeoff; one mounted module slot.",
  },
  {
    id: "hull-plating",
    name: "Hull Plating",
    cost: 180,
    gradeTwoCost: 270,
    unlock: "LL06",
    note: "+12, then +24 max HP.",
    tradeoff: "Uses the only mounted module slot.",
  },
  {
    id: "compact-axle",
    name: "Compact Axle",
    cost: 240,
    gradeTwoCost: 360,
    unlock: "LL09",
    note: "Steering response 12%, then 20% shorter.",
    tradeoff: "+5% contact damage while hauling.",
  },
  {
    id: "field-capacitor",
    name: "Field Capacitor",
    cost: 320,
    gradeTwoCost: 480,
    unlock: "LL14",
    note: "Dash cooldown −0.25, then −0.45 s.",
    tradeoff: "Uses the only mounted module slot.",
  },
  {
    id: "recycler",
    name: "Recycler",
    cost: 380,
    gradeTwoCost: 570,
    unlock: "LL17",
    note: "First extract of every third, then second contract: +1 component.",
    tradeoff: "Scores unchanged; uses the only mounted module slot.",
  },
];
export const recipes: Record<string, { component: Component; count: number }> =
  {
    "foam-lance": { component: "coolant", count: 2 },
    "hammer-coil": { component: "condenser", count: 2 },
    "decoy-cell": { component: "relay", count: 2 },
    recycler: { component: "bearing", count: 2 },
  };
export const rigById = Object.fromEntries(rigs.map((r) => [r.id, r])) as Record<
  RigId,
  Rig
>;
export const toolById = Object.fromEntries(
  tools.map((t) => [t.id, t]),
) as Record<ToolId, Tool>;
export const deviceById = Object.fromEntries(
  devices.map((d) => [d.id, d]),
) as Record<DeviceId, Device>;
export const moduleById = Object.fromEntries(
  modules.map((m) => [m.id, m]),
) as Record<ModuleId, Module>;
export const itemById = Object.fromEntries(
  [...rigs, ...tools, ...devices, ...modules].map((i) => [i.id, i]),
) as Record<string, Rig | Tool | Device | Module>;
export const allScrapItems = [...rigs, ...tools, ...devices, ...modules].filter(
  (i) =>
    i.cost > 0 ||
    (i.id in moduleById && moduleById[i.id as ModuleId].gradeTwoCost > 0),
);
