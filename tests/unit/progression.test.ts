import { describe, expect, it } from "vitest";
import {
  defaultLoadout,
  freshSave,
  migrate,
  settleExtraction,
  validateSave,
} from "../../src/game/save";
import { createRun, type RunState } from "../../src/sim/simulation";
import { validateContent } from "../../src/content/validate";

function ready(id = "LB01"): RunState {
  const r = createRun(id, defaultLoadout(), 73129, `run-${id}`);
  r.phase = "receiptPending";
  r.objective.done = true;
  r.machinesDisabled = r.enemies.length;
  for (const e of r.enemies) {
    e.phase = "disabled";
    e.hp = 0;
  }
  r.scrapCollected = 40;
  r.componentCollected = 1;
  r.activeSeconds = 42;
  r.tick = 2520;
  return r;
}

describe("content and progression", () => {
  it("lists only playable operations across five districts", () => {
    expect(validateContent()).toEqual([]);
  });
  it("banks LB01 base, field scrap, components and Trust once", () => {
    const save = freshSave("test");
    const r = ready("LB01");
    const first = settleExtraction(save, r);
    expect(first.receipt.baseScrap).toBe(95);
    expect(first.receipt.optionalScrap).toBe(40);
    expect(first.receipt.componentCount).toBe(2);
    expect(first.receipt.trust).toBe(2);
    expect(first.receipt.cargo).toHaveLength(6); // LB01: 3 machines + 3 reinforcements
    expect(first.save.wallet.scrap).toBe(135);
    expect(first.save.components.bearing).toBe(2);
    expect(first.save.unlocks).toContain("LB02");
    expect(first.save.checkpoint).toBeNull();
    const duplicate = settleExtraction(first.save, r);
    expect(duplicate.duplicate).toBe(true);
    expect(duplicate.save.wallet.scrap).toBe(135);
  });
  it("LB02 replays pay 45% and bank its own component", () => {
    const save = freshSave("test");
    const first = settleExtraction(save, ready("LB02"));
    expect(first.save.components.relay).toBe(2);
    const replay = createRun("LB02", defaultLoadout(), 73129, "replay");
    replay.phase = "receiptPending";
    replay.objective.done = true;
    replay.machinesDisabled = replay.enemies.length;
    const second = settleExtraction(first.save, replay);
    expect(second.receipt.baseScrap).toBe(49);
    expect(second.receipt.firstClear).toBe(false);
    expect(second.save.components.relay).toBe(3);
    expect(second.save.wallet.scrap).toBe(110 + 40 + 49);
  });
  it("migrates v0 and v1 saves and rejects future schemas without overwrite", () => {
    const migrated = migrate({
      version: 0,
      profileId: "legacy",
      wallet: { scrap: 75 },
      owned: ["wren", "riveter"],
    });
    expect(migrated.wallet.scrap).toBe(75);
    expect(migrated.schemaVersion).toBe(2);
    const v1 = migrate({
      schemaVersion: 1,
      profile: { id: "salvage-era" },
      wallet: { scrap: 165 },
      owned: ["wren", "riveter"],
      preferences: { reducedMotion: true, musicMuted: true },
    });
    expect(v1.wallet.scrap).toBe(165);
    expect(v1.profile.id).toBe("salvage-era");
    expect(v1.preferences.reducedMotion).toBe(true);
    expect(v1.preferences.aimAssist).toBe(false);
    expect(() => migrate({ schemaVersion: 99 })).toThrow("Future save schema");
    expect(() => migrate({ garbage: true })).toThrow();
    expect(validateSave(freshSave("test")).profile.id).toBe("test");
  });
});
