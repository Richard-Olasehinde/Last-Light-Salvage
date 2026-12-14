import type { Component } from "./operations";

export type RigId = "wren" | "dart" | "relay-rig" | "atlas";
export type ToolId =
  | "riveter"
  | "pulse-cutter"
  | "bolt-driver"
  | "arc-tap"
  | "foam-lance"
  | "hammer-coil";
export type GadgetId = "emp-pulse" | "frag-charge" | "barrier-burst";
export type ModuleId =
  | "tether-guide"
  | "hull-plating"
  | "compact-axle"
  | "field-capacitor"
  | "recycler"
  | "overclock"
  | "scrap-magnet";
export type ItemId = RigId | ToolId | GadgetId | ModuleId;
export interface Rig {
  id: RigId;
  name: string;
  hp: number;
  speed: number;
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
  /** Firing pattern for the manual-aim loop. */
  pattern: "single" | "spread" | "splash";
  pellets?: number;
  spread?: number;
  speed?: number;
  splash?: number;
  note: string;
  /** Retired from the shop but kept so old saves stay valid. */
  retired?: boolean;
}
export interface Gadget {
  id: GadgetId;
  name: string;
  cost: number;
  unlock: string;
  cooldown: number;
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
    radius: 0.55,
    cost: 0,
    unlock: "Start",
    note: "Balanced breacher. The entire campaign is reachable with free unlocks.",
  },
  {
    id: "dart",
    name: "Dart",
    hp: 75,
    speed: 8,
    radius: 0.55,
    cost: 440,
    unlock: "LB05",
    note: "+15% dash travel; light armor. Reaches side alleys.",
  },
  {
    id: "relay-rig",
    name: "Relay",
    hp: 105,
    speed: 5.8,
    radius: 0.55,
    cost: 650,
    unlock: "LB08",
    note: "Steady armor and a longer gadget reach.",
  },
  {
    id: "atlas",
    name: "Atlas",
    hp: 145,
    speed: 4.8,
    radius: 0.68,
    cost: 820,
    unlock: "LB11",
    note: "Heavy armor plating; slower to swing around.",
  },
];
export const tools: Tool[] = [
  {
    id: "riveter",
    name: "Rapid Riveter",
    cost: 0,
    unlock: "Start",
    damage: 14,
    interval: 0.38,
    range: 6.5,
    pattern: "single",
    speed: 22,
    note: "14 damage · 0.38 s · 6.5 m · fast aimed shots",
  },
  {
    id: "pulse-cutter",
    name: "Breach Shotgun",
    cost: 0,
    unlock: "LB03",
    damage: 6,
    interval: 0.85,
    range: 4.2,
    pattern: "spread",
    pellets: 5,
    spread: 0.34,
    speed: 20,
    note: "5 pellets × 6 · 0.85 s · 4.2 m · brutal up close",
  },
  {
    id: "bolt-driver",
    name: "Bolt Marksman",
    cost: 240,
    unlock: "LB06",
    damage: 34,
    interval: 1.05,
    range: 11,
    pattern: "single",
    speed: 34,
    note: "34 damage · 1.05 s · 11 m · punches cover lines",
  },
  {
    id: "arc-tap",
    name: "Arc Chain Gun",
    cost: 340,
    unlock: "LB09",
    damage: 9,
    interval: 0.16,
    range: 5,
    pattern: "single",
    speed: 24,
    note: "9 damage · 0.16 s · 5 m · hose them down",
  },
  {
    id: "hammer-coil",
    name: "Heavy Cannon",
    cost: 600,
    unlock: "LB12",
    damage: 46,
    interval: 1.4,
    range: 9,
    pattern: "splash",
    speed: 17,
    splash: 1.7,
    note: "46 damage · 1.4 s · 9 m · 1.7 m splash",
  },
  {
    id: "foam-lance",
    name: "Foam Lance",
    cost: 450,
    unlock: "LB15",
    damage: 11,
    interval: 0.55,
    range: 5.2,
    pattern: "single",
    speed: 20,
    note: "Retired field tool.",
    retired: true,
  },
];
export const gadgets: Gadget[] = [
  {
    id: "emp-pulse",
    name: "EMP Pulse",
    cost: 0,
    unlock: "Start",
    cooldown: 8,
    note: "12 damage and a 1.8 s stun inside 4.5 m.",
  },
  {
    id: "frag-charge",
    name: "Frag Charge",
    cost: 0,
    unlock: "LB02",
    cooldown: 6,
    note: "Lobs toward your aim: 30 damage in a 1.8 m blast.",
  },
  {
    id: "barrier-burst",
    name: "Barrier Burst",
    cost: 0,
    unlock: "LB07",
    cooldown: 12,
    note: "2.5 s of 70% damage reduction and a knockback pulse.",
  },
];
export const modules: Module[] = [
  {
    id: "tether-guide",
    name: "Tether Guide",
    cost: 0,
    gradeTwoCost: 250,
    unlock: "LB02",
    note: "Retired towing hardware.",
    tradeoff: "",
    },
  {
    id: "hull-plating",
    name: "Hull Plating",
    cost: 180,
    gradeTwoCost: 270,
    unlock: "LB04",
    note: "+12, then +24 max HP.",
    tradeoff: "Uses the only mounted module slot.",
  },
  {
    id: "compact-axle",
    name: "Compact Axle",
    cost: 240,
    gradeTwoCost: 360,
    unlock: "LB09",
    note: "Retired towing hardware.",
    tradeoff: "",
  },
  {
    id: "field-capacitor",
    name: "Field Capacitor",
    cost: 320,
    gradeTwoCost: 480,
    unlock: "LB06",
    note: "Dash cooldown −0.25, then −0.45 s.",
    tradeoff: "Uses the only mounted module slot.",
  },
  {
    id: "recycler",
    name: "Recycler",
    cost: 380,
    gradeTwoCost: 570,
    unlock: "LB10",
    note: "Retired contract hardware.",
    tradeoff: "",
  },
  {
    id: "overclock",
    name: "Overclock",
    cost: 330,
    gradeTwoCost: 500,
    unlock: "LB08",
    note: "Weapon cycles 10%, then 20% faster.",
    tradeoff: "Uses the only mounted module slot.",
  },
  {
    id: "scrap-magnet",
    name: "Scrap Magnet",
    cost: 280,
    gradeTwoCost: 420,
    unlock: "LB10",
    note: "Pickup range +0.5, then +0.9 m.",
    tradeoff: "Uses the only mounted module slot.",
  },
];
export const recipes: Record<string, { component: Component; count: number }> =
  {
    "hammer-coil": { component: "condenser", count: 2 },
    "bolt-driver": { component: "coolant", count: 2 },
    "arc-tap": { component: "relay", count: 2 },
    "overclock": { component: "casing", count: 2 },
    "scrap-magnet": { component: "bearing", count: 2 },
  };
export const rigById = Object.fromEntries(rigs.map((r) => [r.id, r])) as Record<
  RigId,
  Rig
>;
export const toolById = Object.fromEntries(
  tools.map((t) => [t.id, t]),
) as Record<ToolId, Tool>;
export const gadgetById = Object.fromEntries(
  gadgets.map((g) => [g.id, g]),
) as Record<GadgetId, Gadget>;
export const moduleById = Object.fromEntries(
  modules.map((m) => [m.id, m]),
) as Record<ModuleId, Module>;
export const itemById = Object.fromEntries([
  ...rigs,
  ...tools,
  ...gadgets,
  ...modules,
].map((i) => [i.id, i])) as Record<
  string,
  Rig | Tool | Gadget | Module
>;
/** Everything buyable/scrap-earning that is actually shown in the armory. */
export const allScrapItems = [...rigs, ...tools, ...gadgets, ...modules].filter(
  (i) =>
    !(i as Tool).retired &&
    !["tether-guide", "compact-axle", "recycler"].includes(i.id) &&
    (i.cost > 0 ||
      (i.id in moduleById && moduleById[i.id as ModuleId].gradeTwoCost > 0)),
);
