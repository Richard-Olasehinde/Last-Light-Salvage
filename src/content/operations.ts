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
    subtitle: "The first breach",
    color: "#edb66d",
    operations: ["LB01", "LB02", "LB03"],
  },
  {
    id: "canal",
    index: 2,
    name: "Canal Works",
    subtitle: "Below the waterline",
    color: "#80cbd8",
    operations: ["LB04", "LB05", "LB06"],
  },
  {
    id: "signal",
    index: 3,
    name: "Signal Ward",
    subtitle: "A voice in the dark",
    color: "#b6a0f5",
    operations: ["LB07", "LB08", "LB09"],
  },
  {
    id: "ash",
    index: 4,
    name: "Ash Depot",
    subtitle: "What the rails remember",
    color: "#d2917a",
    operations: ["LB10", "LB11", "LB12"],
  },
  {
    id: "crown",
    index: 5,
    name: "Central Crown",
    subtitle: "The city wakes",
    color: "#7ce6ca",
    operations: ["LB13", "LB14", "LB15"],
  },
];

/**
 * Launch-content rule: every operation listed here is playable —
 * no unimplemented rows, so no reachable slot can dead-end.
 * 3 operations per district, district warden at each finale.
 */
export const operations: Operation[] = [
  {
    id: "LB01",
    district: "foundry",
    name: "Foundry Breach",
    encounter: "Two Sweepers and one ranged Nailer behind cover.",
    objective: "Disable every machine, then extract through Gate A.",
    finish: "Gate A",
    baseScrap: 95,
    component: "bearing",
    unlocks: [],
    implemented: true,
  },
  {
    id: "LB02",
    district: "foundry",
    name: "Press Line",
    encounter: "Sweeper pair with two Nailers firing across cover.",
    objective: "Clear the press floor of machines, then extract.",
    finish: "Side Gate B",
    baseScrap: 110,
    component: "relay",
    unlocks: ["frag-charge"],
    implemented: true,
  },
  {
    id: "LB03",
    district: "foundry",
    name: "Stamp Press",
    encounter: "Press floor with a Warden guarding the controller.",
    objective: "Put down the Stamp Warden and clear its guard line.",
    finish: "Gate A",
    baseScrap: 165,
    component: "casing",
    unlocks: ["canal", "pulse-cutter"],
    finale: true,
    implemented: true,
  },
  {
    id: "LB04",
    district: "canal",
    name: "Sluice Run",
    encounter: "Two channels, staggered gates, mixed machines.",
    objective: "Clear both sluice channels and extract uphill.",
    finish: "Upper gate",
    baseScrap: 150,
    component: "coolant",
    unlocks: ["hull-plating"],
    implemented: true,
  },
  {
    id: "LB05",
    district: "canal",
    name: "Lock Pair",
    encounter: "Twin lock chambers with crossfire from Nailers.",
    objective: "Storm both locks, then leave from the north gate.",
    finish: "North gate",
    baseScrap: 170,
    component: "coolant",
    unlocks: ["dart"],
    implemented: true,
  },
  {
    id: "LB06",
    district: "canal",
    name: "Floodgate",
    encounter: "Stepped floodgate stairs with a Warden at the top.",
    objective: "Fight up the floodgate and put down its Warden.",
    finish: "Upper dock",
    baseScrap: 230,
    component: "condenser",
    unlocks: ["signal", "bolt-driver", "field-capacitor"],
    finale: true,
    implemented: true,
  },
  {
    id: "LB07",
    district: "signal",
    name: "Antenna Row",
    encounter: "Three antenna pillars, Nailers using them as cover.",
    objective: "Sweep the antenna row and extract at the relay gate.",
    finish: "Relay gate",
    baseScrap: 205,
    component: "relay",
    unlocks: ["barrier-burst"],
    implemented: true,
  },
  {
    id: "LB08",
    district: "signal",
    name: "Split Frequency",
    encounter: "Divided ward with machines on both frequencies.",
    objective: "Clear the split ward on either side of the divider.",
    finish: "East gate",
    baseScrap: 225,
    component: "relay",
    unlocks: ["relay-rig", "overclock"],
    implemented: true,
  },
  {
    id: "LB09",
    district: "signal",
    name: "Relay Crown",
    encounter: "Pillar ring with the Crown Warden at its heart.",
    objective: "Break the ring and put down the Crown Warden.",
    finish: "Gate A",
    baseScrap: 300,
    component: "condenser",
    unlocks: ["ash", "arc-tap"],
    finale: true,
    implemented: true,
  },
  {
    id: "LB10",
    district: "ash",
    name: "Ash Fence",
    encounter: "Fence line with three gaps and mixed patrols.",
    objective: "Push through the fence gaps and extract rails-side.",
    finish: "Yard gate",
    baseScrap: 275,
    component: "bearing",
    unlocks: ["scrap-magnet"],
    implemented: true,
  },
  {
    id: "LB11",
    district: "ash",
    name: "Dead Siding",
    encounter: "Parallel rail sidings with Nailers on the high ground.",
    objective: "Clear the dead sidings from end to end.",
    finish: "East gate",
    baseScrap: 295,
    component: "casing",
    unlocks: ["atlas"],
    implemented: true,
  },
  {
    id: "LB12",
    district: "ash",
    name: "Boiler Keeper",
    encounter: "Boiler core with the Keeper Warden and its guard.",
    objective: "Shut down the Boiler Keeper and bank its core.",
    finish: "Gate A",
    baseScrap: 390,
    component: "condenser",
    unlocks: ["crown", "hammer-coil"],
    finale: true,
    implemented: true,
  },
  {
    id: "LB13",
    district: "crown",
    name: "City Switch",
    encounter: "Grid of city blocks with mixed machine patrols.",
    objective: "Take the city switch and clear the forecourt.",
    finish: "West gate",
    baseScrap: 365,
    component: "relay",
    unlocks: [],
    implemented: true,
  },
  {
    id: "LB14",
    district: "crown",
    name: "Two Powers",
    encounter: "Twin towers with crossfire lanes between them.",
    objective: "Silence both towers and cross the divide.",
    finish: "North gate",
    baseScrap: 385,
    component: "casing",
    unlocks: [],
    implemented: true,
  },
  {
    id: "LB15",
    district: "crown",
    name: "Last Light",
    encounter: "The final forecourt: full machine cast and the Grid Warden.",
    objective: "Put down the Grid Warden and relight the city.",
    finish: "Network relight",
    baseScrap: 540,
    component: "legendary-core",
    unlocks: [],
    finale: true,
    implemented: true,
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
export const nextOperation = (id: string): Operation | undefined => {
  const index = operations.findIndex((o) => o.id === id);
  return index < 0 ? undefined : operations[index + 1];
};
/** The finale operation that opens a district's Survival board. */
export const finaleOf = (district: DistrictId): string => {
  const d = districtById[district];
  const last = d.operations[d.operations.length - 1];
  return last;
};
/** District/operation transition boundaries for midgame ads (never a finale). */
export const midgameOperations = new Set(["LB03", "LB06", "LB09", "LB12"]);
