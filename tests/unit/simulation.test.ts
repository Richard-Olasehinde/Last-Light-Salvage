import { describe, expect, it } from "vitest";
import { defaultLoadout } from "../../src/game/save";
import { length, type Vec } from "../../src/sim/geometry";
import {
  checkpointState,
  createRun,
  damage,
  dashCooldown,
  hostilesLeft,
  inGate,
  interact,
  restoreRun,
  speedFor,
  STEP,
  step,
  type RunState,
} from "../../src/sim/simulation";

const run = (id = "LB01", loadout = defaultLoadout()) =>
  createRun(id, loadout, 73129, "test-run");

function forceSpawn(r: RunState): void {
  for (const e of r.enemies) {
    e.spawned = true;
    if (e.phase === "spawn") e.phase = "approach";
  }
}
function killAll(r: RunState): void {
  for (const e of r.enemies) {
    e.spawned = true;
    e.phase = "disabled";
    e.hp = 0;
  }
  r.machinesDisabled = r.enemies.length;
  step(r);
}
function activeCount(r: RunState, key: "projectiles" | "sparks" | "casings" | "explosions" | "pickups"): number {
  return r.pools[key].items.filter((i) => i.active).length;
}

describe("movement and fixed simulation", () => {
  it("normalizes diagonal input and preserves the Wren baseline", () => {
    const r = run();
    for (let i = 0; i < 60; i++) step(r, { x: 1, y: 1 });
    expect(length(r.rig.velocity)).toBeCloseTo(6.4, 1);
    expect(r.rig.pos.x).toBeGreaterThan(8);
    expect(r.rig.pos.y).toBeGreaterThan(19);
    expect(speedFor(r)).toBe(6.4);
  });
  it("runs deterministically with the same seed and input", () => {
    const a = run(),
      b = run();
    for (let i = 0; i < 240; i++) {
      const input = {
        x: i < 120 ? 1 : 0,
        y: i < 120 ? 0 : -1,
        aim: { x: 20, y: 10 },
        fire: i % 3 === 0,
      };
      step(a, input);
      step(b, input);
    }
    expect(a.rig.pos).toEqual(b.rig.pos);
    expect(a.enemies).toEqual(b.enemies);
    expect(a.events).toEqual(b.events);
  });
  it("dash is 0.19 seconds, walls stop it, cooldown is 2.4 s base", () => {
    const r = run();
    step(r, { x: 1, y: 0, dash: true });
    expect(r.rig.dashTime).toBeGreaterThan(0.17);
    for (let i = 0; i < 12; i++) step(r, { x: 1, y: 0 });
    expect(r.rig.dashTime).toBe(0);
    expect(r.rig.dashCooldown).toBeGreaterThan(2);
    expect(dashCooldown(r)).toBe(2.4);
  });
});

describe("direct shooting and aim assist", () => {
  it("aimed fire disables a spawned Sweeper and drops salvage", () => {
    const r = run();
    forceSpawn(r);
    const e = r.enemies[0];
    for (let i = 0; i < 400 && e.phase !== "disabled"; i++)
      step(r, { x: 0, y: 0, aim: { ...e.pos }, fire: true });
    expect(e.phase).toBe("disabled");
    expect(r.machinesDisabled).toBe(1);
    expect(r.kills).toBe(1);
    expect(activeCount(r, "pickups")).toBeGreaterThan(0);
    expect(r.objective.progress).toBe(1);
  });
  it("aim assist snaps a near-miss shot onto the target", () => {
    const r = run();
    forceSpawn(r);
    const e = r.enemies[0];
    const off: Vec = { x: e.pos.x, y: e.pos.y - 1.4 };
    // Without assist the offset aim misses; with assist the cone correction hits.
    for (let i = 0; i < 240; i++)
      step(r, { x: 0, y: 0, aim: { ...off }, fire: true, assist: true });
    expect(e.hp).toBeLessThan(e.maxHp);
  });
  it("manual fire respects the weapon interval", () => {
    const r = run();
    forceSpawn(r);
    const e = r.enemies[0];
    for (let i = 0; i < 10; i++)
      step(r, { x: 0, y: 0, aim: { ...e.pos }, fire: true });
    expect(activeCount(r, "projectiles")).toBeLessThanOrEqual(2);
    expect(r.cooldowns.primary).toBeGreaterThan(0);
  });
  it("projectile pool never exceeds its 120 cap under sustained fire", () => {
    const r = run();
    forceSpawn(r);
    r.cooldowns.primary = 0;
    const e = r.enemies[0];
    for (let i = 0; i < 600; i++) {
      r.cooldowns.primary = 0;
      step(r, { x: 0, y: 0, aim: { ...e.pos }, fire: true });
    }
    expect(activeCount(r, "projectiles")).toBeLessThanOrEqual(120);
    const pool = r.pools.projectiles;
    expect(pool.free.length + activeCount(r, "projectiles")).toBe(
      pool.items.length,
    );
  });
  it("walks over dropped scrap to bank it", () => {
    const r = run();
    forceSpawn(r);
    const e = r.enemies[0];
    for (let i = 0; i < 400 && e.phase !== "disabled"; i++)
      step(r, { x: 0, y: 0, aim: { ...e.pos }, fire: true });
    const pickup = r.pools.pickups.items.find((p) => p.active)!;
    expect(pickup).toBeTruthy();
    r.rig.pos = { ...pickup.pos };
    step(r);
    expect(r.scrapCollected + r.componentCollected).toBeGreaterThan(0);
  });
});

describe("EMP gadget", () => {
  it("stuns machines in range, goes on cooldown, and cannot retrigger", () => {
    const r = run();
    forceSpawn(r);
    r.rig.pos = { ...r.enemies[0].pos };
    step(r, { x: 0, y: 0, gadget: true });
    expect(r.cooldowns.gadget).toBe(8);
    expect(r.gadgetUsed).toBe(true);
    expect(r.enemies[0].phase).toBe("stunned");
    expect(r.empFlash).toBeGreaterThan(0);
    step(r, { x: 0, y: 0, gadget: true });
    expect(r.cooldowns.gadget).toBeGreaterThan(7.9);
    for (let i = 0; i < 130; i++) step(r);
    expect(r.enemies[0].phase).not.toBe("stunned");
  });
});

describe("objective, extraction and defeat", () => {
  it("clearing every machine opens the gate and E holds for 3 seconds", () => {
    const r = run();
    killAll(r);
    expect(r.objective.done).toBe(true);
    expect(r.phase).toBe("gate_ready");
    r.rig.pos = { ...r.arena.gate.pos };
    expect(interact(r)).toBe(true);
    expect(r.phase).toBe("charging");
    for (let i = 0; i < 180; i++) step(r);
    expect(r.phase).toBe("receiptPending");
    expect(r.extraction.progress).toBe(3);
  });
  it("lethal damage during the hold defeats; nonlethal resets the hold", () => {
    const r = run();
    killAll(r);
    r.rig.pos = { ...r.arena.gate.pos };
    r.phase = "charging";
    r.extraction.progress = 3 - STEP;
    r.rig.hp = 8;
    damage(r, 8, "final tick");
    step(r);
    expect(r.phase).toBe("failed");
    const s = run();
    killAll(s);
    s.rig.pos = { ...s.arena.gate.pos };
    s.phase = "charging";
    s.extraction.progress = 3 - STEP;
    s.rig.hp = 20;
    damage(s, 8, "final tick");
    step(s);
    expect(s.phase).toBe("gate_ready");
    expect(s.extraction.progress).toBe(0);
  });
  it("leaving the ring cancels the hold", () => {
    const r = run();
    killAll(r);
    r.rig.pos = { ...r.arena.gate.pos };
    interact(r);
    expect(r.phase).toBe("charging");
    r.rig.pos = { x: 2, y: 2 };
    step(r);
    expect(r.phase).toBe("gate_ready");
    expect(inGate(r)).toBe(false);
  });
  it("LB02 hosts seven hostiles", () => {
    const r = run("LB02");
    expect(r.enemies).toHaveLength(7);
    expect(hostilesLeft(r)).toBe(7);
  });
  it("machines slide along cover instead of pinning against it", () => {
    const r = run("LB01");
    forceSpawn(r);
    // A nailer directly east of the long partition with the rig due west:
    // the straight line is wall, so a dumb bot would hug it forever.
    const e = r.enemies.find((x) => x.type === "riveter")!;
    e.pos = { x: 33.5, y: 8 };
    e.prev = { ...e.pos };
    r.rig.pos = { x: 24, y: 8 };
    r.rig.prev = { ...r.rig.pos };
    for (let i = 0; i < 360; i++) step(r);
    // It shuffled along the wall toward a lane instead of freezing on it.
    expect(Math.abs(e.pos.y - 8)).toBeGreaterThan(1.2);
  });
});

describe("checkpoint safety", () => {
  it("checkpoint preserves health, kills and seed without live projectiles", () => {
    const r = run();
    forceSpawn(r);
    const e = r.enemies[0];
    for (let i = 0; i < 400 && e.phase !== "disabled"; i++)
      step(r, { x: 0, y: 0, aim: { ...e.pos }, fire: true });
    r.rig.hp = 67;
    r.tick = 120;
    r.activeSeconds = 2;
    const state = checkpointState(r);
    const restored = restoreRun(state)!;
    expect(restored.rig.hp).toBe(67);
    expect(restored.seed).toBe(73129);
    expect(restored.machinesDisabled).toBe(1);
    expect(activeCount(restored, "projectiles")).toBe(0);
    expect(restored.pools.projectiles.free.length).toBe(
      restored.pools.projectiles.items.length,
    );
    expect(restored.objective.progress).toBe(1);
  });
  it("rejects failed or settled checkpoints", () => {
    const r = run();
    r.phase = "failed";
    expect(restoreRun(checkpointState(r))).toBeNull();
  });
});
