import { describe, expect, it } from "vitest";
import {
  defaultLoadout,
  freshSave,
  settleSurvival,
} from "../../src/game/save";
import {
  STEP,
  createSurvivalRun,
  interact,
  step,
} from "../../src/sim/simulation";

describe("district survival", () => {
  it("opens on the district finale arena with an empty floor and a gate pool", () => {
    const r = createSurvivalRun("foundry", defaultLoadout(), 91731, "surv-test");
    expect(r.mode).toBe("survival");
    expect(r.operationId).toBe("LB03");
    expect(r.enemies).toHaveLength(0);
    expect(r.survival?.district).toBe("foundry");
    expect(r.survival?.gatePool.length).toBeGreaterThanOrEqual(4);
    expect(r.objective.done).toBe(false);
  });

  it("spawns wave one on the first tick, then opens a supply window when cleared", () => {
    const r = createSurvivalRun("foundry", defaultLoadout(), 91731, "surv-w");
    step(r);
    expect(r.survival?.wave).toBe(1);
    expect(r.enemies.length).toBe(3); // 2 + wave
    expect(r.enemies.some((e) => e.elite)).toBe(false);
    // Clear the wave: every machine disabled.
    for (const e of r.enemies) {
      e.phase = "disabled";
      e.hp = 0;
    }
    step(r);
    expect(r.survival?.cleared).toBe(1);
    expect(r.survival?.intermission).toBeGreaterThan(0);
    expect(r.objective.done).toBe(true);
    expect(r.objective.text).toContain("Supply window");
  });

  it("spawns an elite every fourth wave", () => {
    const r = createSurvivalRun("foundry", defaultLoadout(), 91731, "surv-e");
    // Simulate three banked waves with the intermission about to expire.
    r.survival!.wave = 3;
    r.survival!.cleared = 3;
    r.survival!.intermission = STEP;
    step(r);
    expect(r.survival?.wave).toBe(4);
    expect(r.enemies.filter((e) => e.elite)).toHaveLength(1);
    expect(r.enemies[0].hp).toBeGreaterThan(90);
    expect(r.enemies.length).toBe(6); // 2 + wave
  });

  it("banks a haul at the gate during the supply window without touching the campaign", () => {
    const r = createSurvivalRun("canal", defaultLoadout(), 91731, "surv-bank");
    step(r);
    for (const e of r.enemies) {
      e.phase = "disabled";
      e.hp = 0;
    }
    step(r); // supply window opens (cleared = 1)
    r.scrapCollected = 33;
    r.componentCollected = 1;
    r.rig.pos = { ...r.arena.gate.pos };
    expect(interact(r)).toBe(true);
    expect(r.phase).toBe("charging");
    for (let i = 0; i < 190 && r.phase === "charging"; i++) step(r);
    expect(r.phase).toBe("receiptPending");

    const save = freshSave("survival-test");
    const beforeUnlocks = [...save.unlocks];
    const beforeFirst = [...save.firstClearKeys];
    const { save: next, receipt, duplicate } = settleSurvival(save, r);
    expect(duplicate).toBe(false);
    expect(receipt.mode).toBe("survival");
    expect(receipt.waves).toBe(1);
    expect(receipt.baseScrap).toBe(20);
    expect(receipt.optionalScrap).toBe(33);
    expect(receipt.componentCount).toBe(1); // field component; wave parts from wave 2
    expect(receipt.trust).toBe(0);
    expect(receipt.firstClear).toBe(false);
    expect(next.wallet.scrap).toBe(save.wallet.scrap + 53);
    expect(next.survivalRecords.canal).toMatchObject({ bestWave: 1, runs: 1 });
    // Campaign untouched: no unlocks, no first-clears, no pointer move.
    expect(next.unlocks).toEqual(beforeUnlocks);
    expect(next.firstClearKeys).toEqual(beforeFirst);
    expect(next.lastSettledGate).toBeNull();
    expect(next.checkpoint).toBeNull();

    // Duplicate settle is a no-op returning the same receipt.
    const again = settleSurvival(next, r);
    expect(again.duplicate).toBe(true);
    expect(again.receipt.id).toBe(receipt.id);
  });

  it("keeps survival receipts out of operation records", () => {
    const r = createSurvivalRun("foundry", defaultLoadout(), 91731, "surv-rec");
    r.phase = "receiptPending";
    r.survival!.cleared = 3;
    const save = freshSave("survival-records");
    const { save: next } = settleSurvival(save, r);
    expect(next.operations.LB03.clears).toBe(0);
    expect(next.operations.LB03.bestTime).toBeNull();
    expect(next.receipts[`survival:${r.runId}`]).toBeDefined();
  });
});
