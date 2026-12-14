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
    operations: ["LB01", "LB02"],
  },
  {
    id: "canal",
    index: 2,
    name: "Canal Works",
    subtitle: "Below the waterline",
    color: "#80cbd8",
    operations: [],
  },
  {
    id: "signal",
    index: 3,
    name: "Signal Ward",
    subtitle: "A voice in the dark",
    color: "#b6a0f5",
    operations: [],
  },
  {
    id: "ash",
    index: 4,
    name: "Ash Depot",
    subtitle: "What the rails remember",
    color: "#d2917a",
    operations: [],
  },
  {
    id: "crown",
    index: 5,
    name: "Central Crown",
    subtitle: "The city wakes",
    color: "#7ce6ca",
    operations: [],
  },
];

/**
 * Launch-content rule: every operation listed here is playable.
 * No `implemented: false` rows — cards for unbreached districts simply
 * do not exist yet, so no reachable slot can dead-end.
 */
export const operations: Operation[] = [
  {
    id: "LB01",
    district: "foundry",
    name: "Foundry Breach",
    encounter: "Two Sweepers and one ranged Riveter behind cover.",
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
    encounter: "Sweeper pair with two Riveters firing across cover.",
    objective: "Clear the press floor of machines, then extract.",
    finish: "Side Gate B",
    baseScrap: 110,
    component: "relay",
    unlocks: [],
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
/** District/operation transition boundaries for midgame ads (never a finale). */
export const midgameOperations = new Set(["LB03", "LB06", "LB09", "LB12"]);
