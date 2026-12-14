import type { GadgetId, ModuleId, RigId, ToolId } from "../content/catalog";
import type { Component } from "../content/operations";

export type Priority = "A-first" | "B-first";
export interface Loadout {
  rig: RigId;
  tool: ToolId;
  gadget: GadgetId | null;
  module: ModuleId | null;
  moduleGrade?: number;
  priority: Priority;
}
export interface Preferences {
  aimAssist: boolean;
  reducedMotion: boolean;
  reducedEffects: boolean;
  musicMuted: boolean;
  soundMuted: boolean;
  masterMuted: boolean;
  leftHanded: boolean;
  hintsDismissed: string[];
}
export interface Wallet {
  scrap: number;
}
export interface Receipt {
  id: string;
  runId: string;
  operationId: string;
  firstClear: boolean;
  baseScrap: number;
  optionalScrap: number;
  component: Component;
  componentCount: number;
  trust: number;
  cargo: string[];
  unlocks: string[];
  activeSeconds: number;
  score: number;
  damageTaken: number;
  optionalPerfect: boolean;
  settledAt: number;
  mode?: "operation" | "survival";
  waves?: number;
}
export interface Checkpoint {
  operationId: string;
  runId: string;
  seed: number;
  tick: number;
  state: unknown;
  savedAt: number;
}
export interface SaveDocument {
  schemaVersion: number;
  revision: number;
  updatedAt: number;
  profile: { id: string };
  unlocks: string[];
  owned: string[];
  equipped: Loadout;
  wallet: Wallet;
  preferences: Preferences;
  checkpoint: Checkpoint | null;
  personalRecords: Record<string, unknown>;
  firstClearKeys: string[];
  recentTransactionIds: string[];
  districts: Record<string, { unlocked: boolean; trust: number }>;
  operations: Record<string, { clears: number; bestTime: number | null }>;
  trust: number;
  loadouts: [Loadout, Loadout, Loadout];
  components: Record<Component, number>;
  receipts: Record<string, Receipt>;
  rigOwnership: string[];
  toolOwnership: string[];
  deviceOwnership: string[];
  workshopGrades: Record<string, number>;
  survivalRecords: Record<string, unknown>;
  activeOperation: { operationId: string; runId: string } | null;
  lastSettledGate: Receipt | null;
  adSession: AdSession;
  pinnedRecipe: string | null;
  adGrants: Record<
    string,
    { scrap: number; component: Component; receiptId: string }
  >;
  reserved?: Record<string, unknown>;
}
export interface AdSession {
  id: string;
  lastActivityWall: number;
  activeCampaignSeconds: number;
  cardsShown: number;
  lastCardActiveSeconds: number | null;
  lastVideoStartActive: number | null;
  decisions: Record<
    string,
    | "shown"
    | "skipped"
    | "unavailable"
    | "granted"
    | "midgame-reserved"
    | "midgame-attempted"
  >;
  midgameAttempted: boolean;
  cohort: "control" | "treatment";
}
