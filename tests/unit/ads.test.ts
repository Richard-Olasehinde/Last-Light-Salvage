import { describe, expect, it, vi } from "vitest";
import {
  AdRequest,
  attemptMidgame,
  grantReward,
  markRewardShown,
  midgameEligible,
  reserveMidgame,
  rewardFor,
  standardReward,
} from "../../src/platform/ads";
import type { BuildFlags, SDK } from "../../src/platform/sdk";
import {
  freshSave,
  SESSION_INACTIVITY,
  touchSession,
} from "../../src/game/save";
import type { Receipt, SaveDocument } from "../../src/game/types";

const full: BuildFlags = {
  flavor: "crazygames-full",
  adsEnabled: true,
  baselineRewarded: true,
  targetedWorkshopReward: false,
  midgameTest: false,
  buildId: "test",
};
function receipt(id = "LL02", firstClear = true): Receipt {
  return {
    id: `extract:${id}`,
    runId: id,
    operationId: id,
    firstClear,
    baseScrap: 110,
    optionalScrap: 0,
    component: id === "LL15" ? "coolant" : "relay",
    componentCount: 1,
    trust: 1,
    cargo: [],
    unlocks: [],
    activeSeconds: 720,
    score: 100,
    damageTaken: 0,
    optionalPerfect: false,
    settledAt: 1,
  };
}
function saved(id = "LL02"): { save: SaveDocument; receipt: Receipt } {
  const save = freshSave("test");
  const r = receipt(id);
  save.lastSettledGate = r;
  save.receipts[r.id] = r;
  save.recentTransactionIds.push(r.id);
  save.adSession.activeCampaignSeconds = 720;
  save.firstClearKeys = ["LL01"];
  save.preferences.hintsDismissed = ["tutorial-complete"];
  return { save, receipt: r };
}

describe("rewarded baseline and targeted experiment", () => {
  it("Basic is ad-free and Full baseline is the only default placement", () => {
    const { save, receipt: r } = saved();
    expect(
      rewardFor(save, r, { ...full, flavor: "crazygames-basic" }),
    ).toBeNull();
    expect(rewardFor(save, r, { ...full, adsEnabled: false })).toBeNull();
    expect(rewardFor(save, r, full)?.scrap).toBe(49);
    expect(rewardFor(save, r, full)?.variant).toBe("baseline");
  });
  it("ends a play at 30 minutes of inactivity without erasing progression", () => {
    const save = freshSave("session", 1000);
    save.wallet.scrap = 165;
    save.adSession.activeCampaignSeconds = 720;
    save.adSession.cardsShown = 2;
    touchSession(save, 1000 + SESSION_INACTIVITY - 1);
    expect(save.adSession.activeCampaignSeconds).toBe(720);
    save.adSession.lastActivityWall = 1000;
    touchSession(save, 1000 + SESSION_INACTIVITY);
    expect(save.adSession.activeCampaignSeconds).toBe(0);
    expect(save.adSession.cardsShown).toBe(0);
    expect(save.wallet.scrap).toBe(165);
  });
  it("LL02 +49/1 Relay and LL15 +139/1 Coolant", () => {
    const a = saved("LL02");
    expect(rewardFor(a.save, a.receipt, full)).toMatchObject({
      scrap: 49,
      component: "relay",
    });
    const b = saved("LL15");
    expect(rewardFor(b.save, b.receipt, full)).toMatchObject({
      scrap: 139,
      component: "coolant",
    });
    expect(standardReward(560)).toBe(180);
  });
  it("requires four active minutes, caps cards and spaces visible offers by ten minutes", () => {
    const { save, receipt: r } = saved();
    save.adSession.activeCampaignSeconds = 239;
    expect(rewardFor(save, r, full)).toBeNull();
    save.adSession.activeCampaignSeconds = 240;
    expect(rewardFor(save, r, full)).not.toBeNull();
    markRewardShown(save, r.id);
    save.adSession.activeCampaignSeconds = 839;
    const second = receipt("LL03");
    save.receipts[second.id] = second;
    expect(rewardFor(save, second, full)).toBeNull();
    save.adSession.activeCampaignSeconds = 840;
    expect(rewardFor(save, second, full)).not.toBeNull();
    save.adSession.cardsShown = 2;
    expect(rewardFor(save, second, full)).toBeNull();
  });
  it("targeted LL15 freezes +120 scrap and 1 Coolant only behind its flag", () => {
    const { save, receipt: r } = saved("LL15");
    save.wallet.scrap = 330;
    save.components.coolant = 1;
    save.pinnedRecipe = "foam-lance";
    save.unlocks.push("foam-lance");
    expect(rewardFor(save, r, full)).toMatchObject({
      scrap: 139,
      variant: "baseline",
    });
    expect(
      rewardFor(save, r, { ...full, targetedWorkshopReward: true }),
    ).toMatchObject({ scrap: 120, component: "coolant", variant: "targeted" });
  });
  it("grants scrap and component once using the source receipt", () => {
    const { save, receipt: r } = saved("LL02");
    const reward = rewardFor(save, r, full)!;
    const first = grantReward(save, reward);
    expect(first.save.wallet.scrap).toBe(49);
    expect(first.save.components.relay).toBe(1);
    const second = grantReward(first.save, reward);
    expect(second.duplicate).toBe(true);
    expect(second.save.wallet.scrap).toBe(49);
  });
});

describe("midgame boundary and callbacks", () => {
  it("LL05 is ineligible at 719 seconds and eligible at 720; reward shown excludes it", () => {
    const { save, receipt: r } = saved("LL05");
    const flags = { ...full, midgameTest: true };
    save.adSession.activeCampaignSeconds = 719;
    expect(midgameEligible(save, r, flags)).toBe(false);
    save.adSession.activeCampaignSeconds = 720;
    expect(midgameEligible(save, r, flags)).toBe(true);
    markRewardShown(save, r.id);
    expect(midgameEligible(save, r, flags)).toBe(false);
  });
  it("reserves in both cohorts, attempts once, and respects video spacing", () => {
    const { save, receipt: r } = saved("LL05");
    const flags = { ...full, midgameTest: true };
    expect(reserveMidgame(save, r, flags)).toBe(true);
    expect(attemptMidgame(save, r.id)).toBe(true);
    expect(attemptMidgame(save, r.id)).toBe(false);
    save.adSession.midgameAttempted = false;
    save.adSession.lastVideoStartActive = 500;
    save.adSession.activeCampaignSeconds = 799;
    expect(midgameEligible(save, r, flags)).toBe(false);
    save.adSession.activeCampaignSeconds = 800;
    expect(midgameEligible(save, r, flags)).toBe(true);
  });
  it("ignores finish before start and duplicate callbacks; errors never grant", () => {
    let callbacks: {
      adStarted?: () => void;
      adFinished?: () => void;
      adError?: (e: unknown) => void;
    } = {};
    const sdk: SDK = {
      ad: {
        requestAd: (_type, c) => {
          callbacks = c;
        },
      },
    };
    const finish = vi.fn(),
      error = vi.fn();
    const request = new AdRequest(
      "rewarded",
      "reward:test",
      sdk,
      () => {},
      finish,
      error,
    );
    request.request();
    callbacks.adFinished?.();
    expect(finish).not.toHaveBeenCalled();
    callbacks.adStarted?.();
    callbacks.adFinished?.();
    callbacks.adFinished?.();
    expect(finish).toHaveBeenCalledTimes(1);
    const bad = new AdRequest(
      "rewarded",
      "reward:bad",
      sdk,
      () => {},
      finish,
      error,
    );
    bad.request();
    callbacks.adError?.("adblock");
    expect(error).toHaveBeenCalledTimes(1);
    expect(finish).toHaveBeenCalledTimes(1);
  });
});
