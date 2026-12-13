import { itemById, recipes } from "../content/catalog";
import {
  componentNames,
  midgameOperations,
  operationById,
  operations,
} from "../content/operations";
import type { Component } from "../content/operations";
import { allScrapGearOwned, revision } from "../game/save";
import type { Receipt, SaveDocument } from "../game/types";
import type { AdCallbacks, BuildFlags, SDK } from "./sdk";

export interface Reward {
  id: string;
  sourceReceipt: string;
  scrap: number;
  component: Component;
  variant: "baseline" | "targeted";
  label: string;
  recipe?: string;
}
export const standardReward = (base: number) =>
  Math.min(180, Math.floor(0.45 * base));
export function savedReceipt(save: SaveDocument, id: string): boolean {
  return (
    save.lastSettledGate?.id === id ||
    !!save.receipts[id] ||
    save.recentTransactionIds.includes(id)
  );
}
export function rewardFor(
  save: SaveDocument,
  receipt: Receipt,
  flags: BuildFlags,
  hostEligible = true,
): Reward | null {
  if (
    flags.flavor !== "crazygames-full" ||
    !flags.adsEnabled ||
    !flags.baselineRewarded ||
    !hostEligible ||
    !savedReceipt(save, receipt.id) ||
    !receipt.firstClear ||
    receipt.operationId === "LL01"
  )
    return null;
  const op = operationById[receipt.operationId];
  if (
    !op ||
    operations.findIndex((o) => o.id === op.id) < 1 ||
    op.component === "legendary-core" ||
    allScrapGearOwned(save)
  )
    return null;
  const session = save.adSession;
  if (
    session.activeCampaignSeconds < 240 ||
    session.cardsShown >= 2 ||
    (session.lastCardActiveSeconds !== null &&
      session.activeCampaignSeconds - session.lastCardActiveSeconds < 600)
  )
    return null;
  if (session.decisions[receipt.id]) return null;
  const base = {
    id: `reward:workshopSalvage:${receipt.id}`,
    sourceReceipt: receipt.id,
    scrap: standardReward(op.baseScrap),
    component: op.component,
    variant: "baseline" as const,
    label: `Watch ad · Get +${standardReward(op.baseScrap)} scrap and 1 ${componentNames[op.component]}`,
  };
  if (flags.targetedWorkshopReward && save.pinnedRecipe) {
    const recipe = recipes[save.pinnedRecipe],
      item = itemById[save.pinnedRecipe];
    if (
      recipe &&
      item &&
      save.unlocks.includes(save.pinnedRecipe) &&
      !save.owned.includes(save.pinnedRecipe) &&
      recipe.component === op.component
    ) {
      const gap = recipe.count - save.components[recipe.component];
      const scrapGap = item.cost - save.wallet.scrap;
      if (gap === 1 && scrapGap > 0 && scrapGap <= base.scrap)
        return {
          ...base,
          scrap: scrapGap,
          variant: "targeted",
          recipe: save.pinnedRecipe,
          label: `Watch ad · Get +${scrapGap} scrap and 1 ${componentNames[op.component]}`,
        };
    }
  }
  return base;
}
export function markRewardShown(
  save: SaveDocument,
  receiptId: string,
): boolean {
  if (save.adSession.decisions[receiptId]) return false;
  save.adSession.decisions[receiptId] = "shown";
  save.adSession.cardsShown++;
  save.adSession.lastCardActiveSeconds = save.adSession.activeCampaignSeconds;
  return true;
}
export function midgameEligible(
  save: SaveDocument,
  receipt: Receipt,
  flags: BuildFlags,
  hostEligible = true,
): boolean {
  if (
    flags.flavor !== "crazygames-full" ||
    !flags.adsEnabled ||
    !flags.midgameTest ||
    !hostEligible ||
    !savedReceipt(save, receipt.id) ||
    !receipt.firstClear ||
    !midgameOperations.has(receipt.operationId)
  )
    return false;
  const session = save.adSession;
  const tutorial =
    save.preferences.hintsDismissed.includes("tutorial-complete") ||
    save.firstClearKeys.includes("LL01");
  if (
    !tutorial ||
    session.activeCampaignSeconds < 720 ||
    session.midgameAttempted ||
    (session.lastVideoStartActive !== null &&
      session.activeCampaignSeconds - session.lastVideoStartActive < 300)
  )
    return false;
  const prior = session.decisions[receipt.id];
  if (prior && prior !== "midgame-reserved" && prior !== "midgame-attempted")
    return false;
  return true;
}
export function reserveMidgame(
  save: SaveDocument,
  receipt: Receipt,
  flags: BuildFlags,
  hostEligible = true,
): boolean {
  if (!midgameEligible(save, receipt, flags, hostEligible)) return false;
  if (save.adSession.decisions[receipt.id] === "midgame-attempted")
    return false;
  save.adSession.decisions[receipt.id] = "midgame-reserved";
  return true;
}
export function attemptMidgame(save: SaveDocument, receiptId: string): boolean {
  if (
    save.adSession.midgameAttempted ||
    save.adSession.decisions[receiptId] !== "midgame-reserved"
  )
    return false;
  save.adSession.midgameAttempted = true;
  save.adSession.decisions[receiptId] = "midgame-attempted";
  return true;
}
export function grantReward(
  save: SaveDocument,
  reward: Reward,
): { save: SaveDocument; duplicate: boolean } {
  if (save.recentTransactionIds.includes(reward.id) || save.adGrants[reward.id])
    return { save, duplicate: true };
  if (!savedReceipt(save, reward.sourceReceipt))
    throw new Error("Reward source result is not saved.");
  const next = revision(save);
  next.wallet.scrap += reward.scrap;
  next.components[reward.component]++;
  next.recentTransactionIds.push(reward.id);
  next.recentTransactionIds = next.recentTransactionIds.slice(-200);
  next.adGrants[reward.id] = {
    scrap: reward.scrap,
    component: reward.component,
    receiptId: reward.sourceReceipt,
  };
  next.adSession.decisions[reward.sourceReceipt] = "granted";
  return { save: next, duplicate: false };
}
export type AdState = "idle" | "pending" | "started" | "settled" | "error";
export class AdRequest {
  state: AdState = "idle";
  started = false;
  settled = false;
  requestId: string;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(
    public type: "rewarded" | "midgame",
    requestId: string,
    private sdk: SDK | undefined,
    private onState: (state: AdState) => void,
    private onFinish: () => void,
    private onError: () => void,
  ) {
    this.requestId = requestId;
  }
  request(): void {
    if (this.state !== "idle") return;
    this.state = "pending";
    this.onState("pending");
    if (!this.sdk?.ad?.requestAd) {
      this.error("unsupported");
      return;
    }
    this.timer = setTimeout(() => {
      if (this.state === "pending" && !this.started) this.error("timeout");
    }, 8000);
    const callbacks: AdCallbacks = {
      adStarted: () => this.start(),
      adFinished: () => this.finish(),
      adError: (error) => this.error(error),
    };
    try {
      this.sdk.ad.requestAd(this.type, callbacks);
    } catch (error) {
      this.error(error);
    }
  }
  start(): void {
    if (this.settled || this.state !== "pending") return;
    this.started = true;
    this.state = "started";
    if (this.timer) clearTimeout(this.timer);
    this.onState("started");
  }
  finish(): void {
    if (this.settled || this.state !== "started" || !this.started) return;
    this.settled = true;
    this.state = "settled";
    if (this.timer) clearTimeout(this.timer);
    this.onState("settled");
    this.onFinish();
  }
  error(_error: unknown): void {
    if (this.settled) return;
    this.settled = true;
    this.state = "error";
    if (this.timer) clearTimeout(this.timer);
    this.onState("error");
    this.onError();
  }
  dispose(): void {
    if (this.timer) clearTimeout(this.timer);
  }
}
