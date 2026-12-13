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

function ready(id = "LL01", optional = false): RunState {
  const r = createRun(id, defaultLoadout(), 73129, `run-${id}-${optional}`);
  r.phase = "receiptPending";
  r.objective.done = true;
  r.chain =
    id === "LL01" ? (optional ? ["LL01-B01", "LL01-B02"] : ["LL01-B01"]) : [];
  for (const b of r.batteries) if (r.chain.includes(b.id)) b.state = "attached";
  r.activeSeconds = 42;
  r.tick = 2520;
  return r;
}

describe("content and progression", () => {
  it("validates all 25 authored operations and five districts", () => {
    expect(validateContent()).toEqual([]);
  });
  it("banks LL01 base, optional scrap, component and Trust once", () => {
    const save = freshSave("test");
    const r = ready("LL01", true);
    const first = settleExtraction(save, r);
    expect(first.receipt.baseScrap).toBe(95);
    expect(first.receipt.optionalScrap).toBe(70);
    expect(first.receipt.componentCount).toBe(1);
    expect(first.receipt.trust).toBe(2);
    expect(first.save.wallet.scrap).toBe(165);
    expect(first.save.components.bearing).toBe(1);
    expect(first.save.unlocks).toContain("LL02");
    expect(first.save.checkpoint).toBeNull();
    const duplicate = settleExtraction(first.save, r);
    expect(duplicate.duplicate).toBe(true);
    expect(duplicate.save.wallet.scrap).toBe(165);
  });
  it("LL02 unlocks Sweep Drone permanently and replays pay 45%", () => {
    const save = freshSave("test");
    const first = settleExtraction(save, ready("LL02"));
    expect(first.save.owned).toContain("sweep-drone");
    expect(first.save.equipped.deviceA).toBe("sweep-drone");
    const replay = createRun("LL02", defaultLoadout(), 73129, "replay");
    replay.phase = "receiptPending";
    replay.objective.done = true;
    const second = settleExtraction(first.save, replay);
    expect(second.receipt.baseScrap).toBe(49);
    expect(second.receipt.firstClear).toBe(false);
    expect(second.save.components.relay).toBe(2);
  });
  it("migrates explicit v0 and rejects future/invalid saves without overwrite", () => {
    const migrated = migrate({
      version: 0,
      profileId: "legacy",
      wallet: { scrap: 75 },
      owned: ["wren", "riveter"],
    });
    expect(migrated.wallet.scrap).toBe(75);
    expect(migrated.schemaVersion).toBe(1);
    expect(() => migrate({ schemaVersion: 99 })).toThrow("Future save schema");
    expect(() => migrate({ garbage: true })).toThrow();
    expect(validateSave(freshSave("test")).profile.id).toBe("test");
  });
});
