export type DistrictId = "foundry" | "canal" | "signal" | "ash" | "crown";
export type Component =
  | "bearing"
  | "relay"
  | "casing"
  | "coolant"
  | "condenser"
  | "legendary-core";
export interface District {
  id: DistrictId;
  index: number;
  name: string;
  subtitle: string;
  color: string;
  operations: string[];
}
export interface Operation {
  id: string;
  district: DistrictId;
  name: string;
  encounter: string;
  objective: string;
  finish: string;
  baseScrap: number;
  component: Component;
  unlocks: string[];
  finale?: boolean;
  implemented: boolean;
}

export const districts: District[] = [
  {
    id: "foundry",
    index: 1,
    name: "Foundry Yard",
    subtitle: "The first current",
    color: "#edb66d",
    operations: ["LL01", "LL02", "LL03", "LL04", "LL05"],
  },
  {
    id: "canal",
    index: 2,
    name: "Canal Works",
    subtitle: "Below the waterline",
    color: "#80cbd8",
    operations: ["LL06", "LL07", "LL08", "LL09", "LL10"],
  },
  {
    id: "signal",
    index: 3,
    name: "Signal Ward",
    subtitle: "A voice in the dark",
    color: "#b6a0f5",
    operations: ["LL11", "LL12", "LL13", "LL14", "LL15"],
  },
  {
    id: "ash",
    index: 4,
    name: "Ash Depot",
    subtitle: "What the rails remember",
    color: "#d2917a",
    operations: ["LL16", "LL17", "LL18", "LL19", "LL20"],
  },
  {
    id: "crown",
    index: 5,
    name: "Central Crown",
    subtitle: "The city wakes",
    color: "#7ce6ca",
    operations: ["LL21", "LL22", "LL23", "LL24", "LL25"],
  },
];

export const operations: Operation[] = [
  {
    id: "LL01",
    district: "foundry",
    name: "First Power",
    encounter: "Tutorial lane; one Sweeper; visible lift.",
    objective: "Carry one battery to Gate A.",
    finish: "Gate A",
    baseScrap: 95,
    component: "bearing",
    unlocks: [],
    implemented: true,
  },
  {
    id: "LL02",
    district: "foundry",
    name: "The Side Gate",
    encounter: "Sweeper pair and a side pocket.",
    objective: "Restore two sockets with one battery each, then leave.",
    finish: "Side Gate B",
    baseScrap: 110,
    component: "relay",
    unlocks: ["sweep-drone"],
    implemented: true,
  },
  {
    id: "LL03",
    district: "foundry",
    name: "Heavy Pull",
    encounter: "Tight gap and marked wider escape.",
    objective: "Extract a charged two-link chain; spare optional.",
    finish: "Gate A",
    baseScrap: 125,
    component: "bearing",
    unlocks: ["tether-guide"],
    implemented: false,
  },
  {
    id: "LL04",
    district: "foundry",
    name: "Broken Crane",
    encounter: "Pivoting crane and distinct rush lane.",
    objective: "Rescue two power pods via staging markers and extract.",
    finish: "Gate A",
    baseScrap: 140,
    component: "casing",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL05",
    district: "foundry",
    name: "The Stamp Press",
    encounter: "Stamp Press; duel at a broken production line.",
    objective: "Disable press controller and bank its core.",
    finish: "Gate A",
    baseScrap: 200,
    component: "casing",
    unlocks: ["pulse-cutter", "canal"],
    finale: true,
    implemented: false,
  },
  {
    id: "LL06",
    district: "canal",
    name: "Low Head",
    encounter: "Visible rising water in the lowest lane.",
    objective:
      "Switch on two sluice nodes and tow one spare clear of rising water.",
    finish: "Upper gate",
    baseScrap: 150,
    component: "coolant",
    unlocks: ["hull-plating"],
    implemented: false,
  },
  {
    id: "LL07",
    district: "canal",
    name: "The Lock Pair",
    encounter: "Crossfire and high cover.",
    objective:
      "Recover two pump cells without pushing either into drainage; optional spare.",
    finish: "Gate A",
    baseScrap: 170,
    component: "coolant",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL08",
    district: "canal",
    name: "Tidal Gap",
    encounter: "Route changes after a gate cycle.",
    objective: "Tow a cell through a marked bypass and dock at the north gate.",
    finish: "North gate",
    baseScrap: 185,
    component: "relay",
    unlocks: ["dart", "bolt-driver"],
    implemented: false,
  },
  {
    id: "LL09",
    district: "canal",
    name: "Channel Runner",
    encounter: "First Haul Jack with a safe sidetrack.",
    objective: "Drop and reclaim cargo once, then bank it.",
    finish: "Gate A",
    baseScrap: 195,
    component: "bearing",
    unlocks: ["compact-axle"],
    implemented: false,
  },
  {
    id: "LL10",
    district: "canal",
    name: "Floodgate Engine",
    encounter: "Floodgate Engine; breaker-machines and two valve cycles.",
    objective: "Recover engine core and leave from upper dock.",
    finish: "Upper dock",
    baseScrap: 245,
    component: "coolant",
    unlocks: ["guard-ring", "signal"],
    finale: true,
    implemented: false,
  },
  {
    id: "LL11",
    district: "signal",
    name: "Find the Antenna",
    encounter: "Alternating relay flares and Moths.",
    objective: "Bring two unpowered relays back, one at a time.",
    finish: "Gate A",
    baseScrap: 205,
    component: "relay",
    unlocks: ["arc-tap"],
    implemented: false,
  },
  {
    id: "LL12",
    district: "signal",
    name: "Split Current",
    encounter: "Two socket circuits and Sentry attacks.",
    objective: "Power north and south towers in either order and extract.",
    finish: "Gate A",
    baseScrap: 225,
    component: "relay",
    unlocks: ["arc-sentry"],
    implemented: false,
  },
  {
    id: "LL13",
    district: "signal",
    name: "Silent Verge",
    encounter: "Short lights-out lane with readable silhouettes.",
    objective: "Bank two sight beacons, then turn on the marked exit.",
    finish: "Marked exit",
    baseScrap: 245,
    component: "casing",
    unlocks: ["relay-rig"],
    implemented: false,
  },
  {
    id: "LL14",
    district: "signal",
    name: "The Fork",
    encounter: "Battery route opens an alternate gate.",
    objective: "Link a backup signal and reach your own extraction.",
    finish: "Own extraction",
    baseScrap: 265,
    component: "condenser",
    unlocks: ["field-capacitor"],
    implemented: false,
  },
  {
    id: "LL15",
    district: "signal",
    name: "The Relay Crown",
    encounter: "Relay Crown; three transmitting phases.",
    objective: "Recover the transmitting core.",
    finish: "Gate A",
    baseScrap: 310,
    component: "coolant",
    unlocks: ["beacon-lance", "ash", "foam-lance"],
    finale: true,
    implemented: false,
  },
  {
    id: "LL16",
    district: "ash",
    name: "Ash Fence",
    encounter: "Smoke fronts and yard breakers.",
    objective:
      "Restore a damaged maintenance station and extract one charged cell.",
    finish: "Gate A",
    baseScrap: 275,
    component: "bearing",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL17",
    district: "ash",
    name: "Cargo Storm",
    encounter: "Two timed machine swarms and a protected side flat.",
    objective: "Load two repair units and recover charges.",
    finish: "Gate A",
    baseScrap: 295,
    component: "bearing",
    unlocks: ["recycler"],
    implemented: false,
  },
  {
    id: "LL18",
    district: "ash",
    name: "Dead Siding",
    encounter: "Rail-side machinery opens and closes paths.",
    objective: "Recover the large joint assembly and extract.",
    finish: "Gate A",
    baseScrap: 325,
    component: "condenser",
    unlocks: ["atlas"],
    implemented: false,
  },
  {
    id: "LL19",
    district: "ash",
    name: "The Narrow Exit",
    encounter: "Heavy and light routes split late.",
    objective:
      "Choose the light gate or carry two batteries through the yard gate.",
    finish: "Light or yard gate",
    baseScrap: 345,
    component: "relay",
    unlocks: ["decoy-cell"],
    implemented: false,
  },
  {
    id: "LL20",
    district: "ash",
    name: "Boiler Keeper",
    encounter: "Boiler Keeper; cores open between marked pressure sweeps.",
    objective: "Destroy the regulator and recover its safe core.",
    finish: "Gate A",
    baseScrap: 405,
    component: "condenser",
    unlocks: ["hammer-coil", "crown"],
    finale: true,
    implemented: false,
  },
  {
    id: "LL21",
    district: "crown",
    name: "City Switch",
    encounter: "Mixed enemy cast and dual-route entry.",
    objective: "Restore two initial isolation keys and bank any spare.",
    finish: "Gate A",
    baseScrap: 365,
    component: "relay",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL22",
    district: "crown",
    name: "The Spare Line",
    encounter: "Labyrinthine rail yard; two parallel routes.",
    objective: "Bring three power signatures to relay nodes, one at a time.",
    finish: "Gate A",
    baseScrap: 385,
    component: "condenser",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL23",
    district: "crown",
    name: "Distant Lamps",
    encounter: "Low-lit ward with side routes and narrow bridge.",
    objective: "Secure dispatch beacons and reopen the old path to Gate A.",
    finish: "Gate A",
    baseScrap: 410,
    component: "bearing",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL24",
    district: "crown",
    name: "Two Powers",
    encounter: "Split device priority and pressure; prepare finale forecourt.",
    objective:
      "Bank two batteries in either dedicated socket or the two-cell gate.",
    finish: "Two-cell gate",
    baseScrap: 440,
    component: "casing",
    unlocks: [],
    implemented: false,
  },
  {
    id: "LL25",
    district: "crown",
    name: "Last Light",
    encounter: "Grid Keeper; three phases after a safe checkpoint.",
    objective: "Link city core, survive the final channel and extract.",
    finish: "Network relight",
    baseScrap: 560,
    component: "legendary-core",
    unlocks: ["cross-city"],
    finale: true,
    implemented: false,
  },
];

export const operationById = Object.fromEntries(
  operations.map((o) => [o.id, o]),
) as Record<string, Operation>;
export const districtById = Object.fromEntries(
  districts.map((d) => [d.id, d]),
) as Record<DistrictId, District>;
export const componentNames: Record<Component, string> = {
  bearing: "Bearing",
  relay: "Relay",
  casing: "Casing",
  coolant: "Coolant",
  condenser: "Condenser",
  "legendary-core": "Legendary core",
};
export const nextOperation = (id: string): Operation | undefined =>
  operations[operations.findIndex((o) => o.id === id) + 1];
export const midgameOperations = new Set(["LL05", "LL10", "LL15", "LL20"]);
