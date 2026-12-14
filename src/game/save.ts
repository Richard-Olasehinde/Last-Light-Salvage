import {
  allScrapItems,
  itemById,
  moduleById,
  recipes,
  rigById,
  toolById,
} from "../content/catalog";
import {
  componentNames,
  districts,
  finaleOf,
  nextOperation,
  operationById,
  operations,
} from "../content/operations";
import type { Component } from "../content/operations";
import type { AdSession, Loadout, Receipt, SaveDocument } from "./types";
import {
  campaignScore,
  checkpointState,
  type RunState,
} from "../sim/simulation";

export const SCHEMA_VERSION = 2;
export const SAVE_KEY = "last-light-breach:save:v2";
export const SESSION_INACTIVITY = 30 * 60 * 1000;
const clone = <T>(v: T): T => structuredClone(v);
export const defaultLoadout = (): Loadout => ({
  rig: "wren",
  tool: "riveter",
  gadget: "emp-pulse",
  module: null,
  moduleGrade: 0,
  priority: "B-first",
});
export function cohort(id: string): "control" | "treatment" {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 2 === 0 ? "control" : "treatment";
}
export function newSession(profileId: string, now = Date.now()): AdSession {
  return {
    id: `play-${now.toString(36)}-${profileId.slice(-6)}`,
    lastActivityWall: now,
    activeCampaignSeconds: 0,
    cardsShown: 0,
    lastCardActiveSeconds: null,
    lastVideoStartActive: null,
    decisions: {},
    midgameAttempted: false,
    cohort: cohort(profileId),
  };
}
export function freshSave(
  profileId = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
  now = Date.now(),
): SaveDocument {
  const loadout = defaultLoadout();
  return {
    schemaVersion: SCHEMA_VERSION,
    revision: 0,
    updatedAt: now,
    profile: { id: profileId },
    unlocks: ["LB01", "foundry"],
    owned: ["riveter", "wren", "emp-pulse"],
    equipped: clone(loadout),
    wallet: { scrap: 0 },
    preferences: {
      aimAssist: false,
      reducedMotion: false,
      reducedEffects: false,
      musicMuted: false,
      soundMuted: false,
      masterMuted: false,
      leftHanded: false,
      hintsDismissed: [],
    },
    checkpoint: null,
    personalRecords: {},
    firstClearKeys: [],
    recentTransactionIds: [],
    districts: Object.fromEntries(
      districts.map((d) => [d.id, { unlocked: d.id === "foundry", trust: 0 }]),
    ),
    operations: Object.fromEntries(
      operations.map((o) => [o.id, { clears: 0, bestTime: null }]),
    ),
    trust: 0,
    loadouts: [clone(loadout), clone(loadout), clone(loadout)],
    components: {
      bearing: 0,
      relay: 0,
      casing: 0,
      coolant: 0,
      condenser: 0,
      "legendary-core": 0,
    },
    receipts: {},
    rigOwnership: ["wren"],
    toolOwnership: ["riveter"],
    deviceOwnership: [],
    workshopGrades: {},
    survivalRecords: {},
    activeOperation: null,
    lastSettledGate: null,
    adSession: newSession(profileId, now),
    pinnedRecipe: null,
    adGrants: {},
    reserved: {},
  };
}
export function touchSession(
  save: SaveDocument,
  now = Date.now(),
): SaveDocument {
  if (now - save.adSession.lastActivityWall >= SESSION_INACTIVITY) {
    save.adSession = newSession(save.profile.id, now);
  } else save.adSession.lastActivityWall = now;
  return save;
}
export function advanceCampaignTime(save: SaveDocument, seconds: number): void {
  touchSession(save);
  save.adSession.activeCampaignSeconds += seconds;
  save.adSession.lastActivityWall = Date.now();
}
export function revision(save: SaveDocument): SaveDocument {
  const next = clone(save);
  next.revision++;
  next.updatedAt = Date.now();
  next.owned = [...new Set(next.owned)].sort();
  next.unlocks = [...new Set(next.unlocks)].sort();
  next.firstClearKeys = [...new Set(next.firstClearKeys)].sort();
  next.rigOwnership = [...new Set(next.rigOwnership)].sort();
  next.toolOwnership = [...new Set(next.toolOwnership)].sort();
  next.deviceOwnership = [...new Set(next.deviceOwnership)].sort();
  return next;
}
export function setCheckpoint(save: SaveDocument, run: RunState): SaveDocument {
  const next = revision(save);
  next.checkpoint = {
    operationId: run.operationId,
    runId: run.runId,
    seed: run.seed,
    tick: run.tick,
    state: checkpointState(run),
    savedAt: Date.now(),
  };
  next.activeOperation = { operationId: run.operationId, runId: run.runId };
  return next;
}
export function abandon(save: SaveDocument): SaveDocument {
  const next = revision(save);
  next.checkpoint = null;
  next.activeOperation = null;
  return next;
}
export function markFailure(save: SaveDocument): SaveDocument {
  const next = revision(save);
  next.checkpoint = null;
  next.activeOperation = null;
  return next;
}
function unlock(next: SaveDocument, id: string): void {
  if (!next.unlocks.includes(id)) next.unlocks.push(id);
  if (id in next.districts) next.districts[id].unlocked = true;
  const item = itemById[id];
  if (item && item.cost === 0) {
    if (id in moduleById) {
      next.workshopGrades[id] = Math.max(1, next.workshopGrades[id] ?? 0);
      if (!next.equipped.module) next.equipped.module = id as Loadout["module"];
      next.equipped.moduleGrade = next.workshopGrades[id];
    } else if (!next.owned.includes(id)) {
      next.owned.push(id);
      if (id in toolById) next.toolOwnership.push(id);
      if (id in rigById) next.rigOwnership.push(id);
    }
  }
}
export function settleExtraction(
  save: SaveDocument,
  run: RunState,
): { save: SaveDocument; receipt: Receipt; duplicate: boolean } {
  const id = `extract:${run.runId}`;
  const existing =
    save.receipts[id] ??
    (save.lastSettledGate?.id === id ? save.lastSettledGate : undefined);
  if (existing) return { save, receipt: existing, duplicate: true };
  if (run.phase !== "receiptPending")
    throw new Error("Extraction is not ready to settle.");
  const op = operationById[run.operationId];
  if (!op) throw new Error("Unknown operation.");
  const next = revision(save),
    firstClear = !next.firstClearKeys.includes(op.id),
    perfect = run.damageTaken === 0 && run.machinesDisabled > 0;
  const perfectNew =
    perfect && !(next.operations[op.id] as { perfect?: boolean }).perfect;
  const receipt: Receipt = {
    id,
    runId: run.runId,
    operationId: op.id,
    firstClear,
    baseScrap: firstClear ? op.baseScrap : Math.floor(op.baseScrap * 0.45),
    optionalScrap: run.scrapCollected,
    component: op.component,
    componentCount: 1 + run.componentCollected,
    trust: (firstClear ? 1 : 0) + (perfectNew ? 1 : 0),
    cargo: run.enemies
      .filter((e) => e.phase === "disabled")
      .map((e) => e.id)
      .sort(),
    unlocks: [],
    activeSeconds: run.activeSeconds,
    score: campaignScore(run),
    damageTaken: run.damageTaken,
    optionalPerfect: perfect,
    settledAt: Date.now(),
  };
  next.wallet.scrap += receipt.baseScrap + receipt.optionalScrap;
  next.components[op.component] += receipt.componentCount;
  next.trust += receipt.trust;
  next.districts[op.district].trust += receipt.trust;
  const record = next.operations[op.id];
  record.clears++;
  if (record.bestTime === null || run.activeSeconds < record.bestTime)
    record.bestTime = run.activeSeconds;
  if (perfect) (record as { perfect?: boolean }).perfect = true;
  if (firstClear) {
    next.firstClearKeys.push(op.id);
    for (const id of op.unlocks) {
      unlock(next, id);
      receipt.unlocks.push(id);
    }
    const following = nextOperation(op.id);
    if (following) unlock(next, following.id);
  }
  next.recentTransactionIds.push(id);
  next.recentTransactionIds = next.recentTransactionIds.slice(-200);
  next.receipts[id] = receipt;
  next.lastSettledGate = receipt;
  next.checkpoint = null;
  next.activeOperation = null;
  const receiptKeys = Object.keys(next.receipts);
  if (receiptKeys.length > 50)
    for (const key of receiptKeys.slice(0, -50)) delete next.receipts[key];
  return { save: next, receipt, duplicate: false };
}

/**
 * Survival banking: waves only. Never touches operation records,
 * unlocks, trust, first-clears or the campaign pointer — a survival
 * haul is pure economy plus the district's wave record.
 */
export function settleSurvival(
  save: SaveDocument,
  run: RunState,
): { save: SaveDocument; receipt: Receipt; duplicate: boolean } {
  const id = `survival:${run.runId}`;
  const existing = save.receipts[id];
  if (existing) return { save, receipt: existing, duplicate: true };
  if (run.phase !== "receiptPending")
    throw new Error("The survival bank is not ready to settle.");
  if (run.mode !== "survival" || !run.survival)
    throw new Error("Not a survival run.");
  const sv = run.survival;
  const op = operationById[finaleOf(sv.district)];
  if (!op) throw new Error("Unknown district finale.");
  const next = revision(save);
  const cleared = sv.cleared;
  const receipt: Receipt = {
    id,
    runId: run.runId,
    operationId: op.id,
    mode: "survival",
    waves: cleared,
    firstClear: false,
    baseScrap: 20 * cleared,
    optionalScrap: run.scrapCollected,
    component: op.component,
    componentCount: Math.floor(cleared / 2) + run.componentCollected,
    trust: 0,
    cargo: run.enemies
      .filter((e) => e.phase === "disabled")
      .map((e) => e.id)
      .sort(),
    unlocks: [],
    activeSeconds: run.activeSeconds,
    score: campaignScore(run) + cleared * 120,
    damageTaken: run.damageTaken,
    optionalPerfect: run.damageTaken === 0,
    settledAt: Date.now(),
  };
  next.wallet.scrap += receipt.baseScrap + receipt.optionalScrap;
  next.components[op.component] += receipt.componentCount;
  const prev = next.survivalRecords[sv.district] as
    | { bestWave?: number; runs?: number; banked?: number }
    | undefined;
  next.survivalRecords[sv.district] = {
    bestWave: Math.max(prev?.bestWave ?? 0, cleared),
    runs: (prev?.runs ?? 0) + 1,
    banked: (prev?.banked ?? 0) + receipt.baseScrap + receipt.optionalScrap,
  };
  next.recentTransactionIds.push(id);
  next.recentTransactionIds = next.recentTransactionIds.slice(-200);
  next.receipts[id] = receipt;
  next.checkpoint = null;
  next.activeOperation = null;
  const receiptKeys = Object.keys(next.receipts);
  if (receiptKeys.length > 50)
    for (const key of receiptKeys.slice(0, -50)) delete next.receipts[key];
  return { save: next, receipt, duplicate: false };
}
export function equip(
  save: SaveDocument,
  change: Partial<Loadout>,
): SaveDocument {
  const next = revision(save);
  const candidate = { ...next.equipped, ...change };
  if (
    !next.owned.includes(candidate.rig) ||
    !next.owned.includes(candidate.tool)
  )
    throw new Error("Equipment is not owned.");
  if (candidate.gadget && !next.owned.includes(candidate.gadget))
    throw new Error("Gadget is not unlocked.");
  if (candidate.module && !next.workshopGrades[candidate.module])
    throw new Error("Module is not owned.");
  next.equipped = candidate;
  next.equipped.moduleGrade = candidate.module
    ? (next.workshopGrades[candidate.module] ?? 0)
    : 0;
  return next;
}
export function purchase(save: SaveDocument, id: string): SaveDocument {
  const item = itemById[id];
  if (!item) throw new Error("Unknown item.");
  if (!save.unlocks.includes(id))
    throw new Error(`Unlock ${id} through the campaign first.`);
  const next = revision(save);
  const module = id in moduleById;
  const grade = module ? (next.workshopGrades[id] ?? 0) : 0;
  const price = module
    ? grade === 1
      ? moduleById[id as keyof typeof moduleById].gradeTwoCost
      : item.cost
    : item.cost;
  if (module && grade >= 2) throw new Error("Maximum grade reached.");
  if (!module && next.owned.includes(id)) throw new Error("Already owned.");
  if (next.wallet.scrap < price) throw new Error("Insufficient scrap.");
  if (module && grade === 1 && next.firstClearKeys.includes("LB09")) {
    const component = Object.keys(componentNames).find(
      (k) => k !== "legendary-core" && next.components[k as Component] > 0,
    ) as Component | undefined;
    if (!component)
      throw new Error("Grade two needs one component of any type.");
    next.components[component]--;
  }
  const recipe = recipes[id];
  if (recipe && next.firstClearKeys.includes("LB09")) {
    if (next.components[recipe.component] < recipe.count)
      throw new Error(
        `Needs ${recipe.count} ${componentNames[recipe.component]}.`,
      );
    next.components[recipe.component] -= recipe.count;
  }
  next.wallet.scrap -= price;
  if (module) {
    next.workshopGrades[id] = grade + 1;
    if (!next.equipped.module) {
      next.equipped.module = id as Loadout["module"];
      next.equipped.moduleGrade = grade + 1;
    }
  } else {
    next.owned.push(id);
    if (id in rigById) next.rigOwnership.push(id);
    if (id in toolById) next.toolOwnership.push(id);
  }
  next.recentTransactionIds.push(
    `purchase:${id}:${grade + 1}:${next.revision}`,
  );
  return next;
}
export function allScrapGearOwned(save: SaveDocument): boolean {
  return allScrapItems.every((i) =>
    i.id in moduleById
      ? (save.workshopGrades[i.id] ?? 0) >= 2
      : save.owned.includes(i.id),
  );
}
export function validateSave(value: unknown): SaveDocument {
  if (!value || typeof value !== "object")
    throw new Error("Save is not an object.");
  const s = value as SaveDocument;
  if (s.schemaVersion !== SCHEMA_VERSION)
    throw new Error(`Unsupported save schema ${s.schemaVersion}.`);
  if (
    !Number.isInteger(s.revision) ||
    s.revision < 0 ||
    !s.profile?.id ||
    !s.wallet ||
    !Number.isInteger(s.wallet.scrap) ||
    s.wallet.scrap < 0
  )
    throw new Error("Invalid save wallet or revision.");
  if (
    !Array.isArray(s.owned) ||
    !Array.isArray(s.unlocks) ||
    !s.equipped ||
    !s.preferences ||
    !s.adSession ||
    !s.components ||
    !s.districts ||
    !s.operations
  )
    throw new Error("Incomplete save.");
  s.receipts ??= {};
  s.adGrants ??= {};
  for (const id of s.owned)
    if (!itemById[id]) throw new Error(`Unknown owned ID: ${id}`);
  for (const key of Object.keys(componentNames))
    if (
      !Number.isInteger(s.components[key as Component]) ||
      s.components[key as Component] < 0
    )
      throw new Error("Invalid component quantity.");
  for (const id of s.unlocks)
    if (
      !operationById[id] &&
      !itemById[id] &&
      !districts.some((d) => d.id === id) &&
      id !== "cross-city"
    )
      throw new Error(`Unknown unlock ID: ${id}`);
  if (!s.owned.includes(s.equipped.rig) || !s.owned.includes(s.equipped.tool))
    throw new Error("Equipped item not owned.");
  return s;
}
export function migrate(value: unknown): SaveDocument {
  if (!value || typeof value !== "object")
    throw new Error("Save is not an object.");
  const raw = value as Record<string, unknown>;
  const version = raw.schemaVersion ?? raw.version;
  if (version === SCHEMA_VERSION) return validateSave(value);
  if (version === 1 || version === "1") {
    const profile = raw.profile as { id?: unknown } | undefined;
    const base = freshSave(
      typeof profile?.id === "string" ? profile.id : undefined,
    );
    const wallet = raw.wallet as { scrap?: unknown } | undefined;
    if (wallet && Number.isInteger(wallet.scrap) && Number(wallet.scrap) >= 0)
      base.wallet.scrap = Number(wallet.scrap);
    const prefs = raw.preferences as Record<string, unknown> | undefined;
    if (prefs)
      for (const key of ["reducedMotion", "reducedEffects", "musicMuted", "soundMuted", "masterMuted", "leftHanded"] as const)
        if (typeof prefs[key] === "boolean") base.preferences[key] = prefs[key] as boolean;
    if (Array.isArray(raw.owned))
      base.owned = [
        ...new Set([
          ...base.owned,
          ...raw.owned.filter((x): x is string => typeof x === "string" && !!itemById[x]),
        ]),
      ].sort();
    base.reserved = { legacy: raw };
    return validateSave(base);
  }
  if (version === 0 || version === "0") {
    const base = freshSave(
      typeof raw.profileId === "string" ? raw.profileId : undefined,
    );
    if (raw.wallet && typeof raw.wallet === "object") {
      const scrap = (raw.wallet as { scrap?: unknown }).scrap;
      if (Number.isInteger(scrap) && Number(scrap) >= 0)
        base.wallet.scrap = Number(scrap);
    }
    if (Array.isArray(raw.owned))
      base.owned = [
        ...new Set([
          ...base.owned,
          ...raw.owned.filter(
            (x): x is string => typeof x === "string" && !!itemById[x],
          ),
        ]),
      ].sort();
    base.reserved = { legacy: raw };
    return validateSave(base);
  }
  throw new Error(`Future save schema ${version}; no data was overwritten.`);
}
