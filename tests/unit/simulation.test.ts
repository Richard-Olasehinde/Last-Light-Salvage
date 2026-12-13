import { describe, expect, it } from "vitest";
import { defaultLoadout } from "../../src/game/save";
import { length, type Vec } from "../../src/sim/geometry";
import {
  cargoCount,
  checkpointState,
  createRun,
  damage,
  dashCooldown,
  dropRear,
  hook,
  inGate,
  interact,
  nearestBattery,
  powerFor,
  restoreRun,
  speedFor,
  STEP,
  step,
  turnResponse,
  type RunState,
} from "../../src/sim/simulation";

const run = (id = "LL01", loadout = defaultLoadout()) =>
  createRun(id, loadout, 73129, "test-run");
function awake(r: RunState): void {
  for (const e of r.enemies) {
    e.spawned = true;
    e.phase = "disabled";
    e.hp = 0;
  }
  step(r);
}
function drive(r: RunState, target: Vec, max = 1200): void {
  for (let i = 0; i < max; i++) {
    const delta = { x: target.x - r.rig.pos.x, y: target.y - r.rig.pos.y },
      d = length(delta),
      v = length(r.rig.velocity),
      stop = (v * v) / (2 * 35);
    if (d < 0.18 && v < 0.2) return;
    const input =
      d < stop + 0.15
        ? { x: 0, y: 0 }
        : {
            x: (delta.x / d) * Math.min(1, d / 1.2),
            y: (delta.y / d) * Math.min(1, d / 1.2),
          };
    step(r, input);
  }
  throw new Error(
    `Could not reach ${target.x},${target.y}; at ${r.rig.pos.x},${r.rig.pos.y}, chain ${r.chain}`,
  );
}
function attach(r: RunState, id: string): void {
  const b = r.batteries.find((b) => b.id === id)!;
  b.available = true;
  b.state = "attached";
  r.chain.push(id);
  r.power = powerFor(r);
  if (r.operationId === "LL01" && r.chain.includes("LL01-B01")) {
    r.objective.done = true;
    r.objective.progress = 1;
  }
}

describe("movement and fixed simulation", () => {
  it("normalizes diagonal input and preserves the Wren baseline", () => {
    const r = run();
    for (let i = 0; i < 60; i++) step(r, { x: 1, y: 1 });
    expect(length(r.rig.velocity)).toBeCloseTo(6.4, 1);
    expect(r.rig.pos.x).toBeGreaterThan(8);
    expect(r.rig.pos.y).toBeGreaterThan(19);
  });
  it("runs deterministically with the same seed and input", () => {
    const a = run(),
      b = run();
    for (let i = 0; i < 240; i++) {
      const input = { x: i < 120 ? 1 : 0, y: i < 120 ? 0 : -1 };
      step(a, input);
      step(b, input);
    }
    expect(a.rig.pos).toEqual(b.rig.pos);
    expect(a.enemies).toEqual(b.enemies);
    expect(a.events).toEqual(b.events);
  });
  it("dash is 0.19 seconds and walls stop it", () => {
    const r = run();
    step(r, { x: 1, y: 0, dash: true });
    expect(r.rig.dashTime).toBeGreaterThan(0.17);
    for (let i = 0; i < 12; i++) step(r, { x: 1, y: 0 });
    expect(r.rig.dashTime).toBe(0);
    expect(r.rig.dashCooldown).toBeGreaterThan(2);
  });
});

describe("towing, power and cargo decision", () => {
  it("hooks only after the first machine is disabled and powers A with one cell", () => {
    const r = run();
    r.rig.pos = { x: 13, y: 15 };
    expect(hook(r)).toBe(false);
    awake(r);
    expect(hook(r)).toBe(true);
    expect(r.chain).toEqual(["LL01-B01"]);
    expect(r.power).toEqual({ total: 2, A: true, B: false });
    expect(speedFor(r)).toBeCloseTo(5.824, 3);
    expect(turnResponse(r)).toBeCloseTo(0.143, 3);
    expect(dashCooldown(r)).toBe(2.65);
  });
  it("two Wren cells power B-first, A-first is an explicit alternative", () => {
    const r = run();
    attach(r, "LL01-B01");
    attach(r, "LL01-B02");
    expect(powerFor(r)).toEqual({ total: 4, A: false, B: true });
    expect(speedFor(r)).toBeCloseTo(5.248, 3);
    expect(turnResponse(r)).toBeCloseTo(0.156, 3);
    r.loadout.priority = "A-first";
    expect(powerFor(r)).toEqual({ total: 4, A: true, B: false });
  });
  it("Relay bonus and Atlas capacity can run both devices", () => {
    const relay = run("LL01", { ...defaultLoadout(), rig: "relay-rig" });
    attach(relay, "LL01-B01");
    attach(relay, "LL01-B02");
    expect(powerFor(relay)).toEqual({ total: 5, A: true, B: true });
    const atlas = run("LL01", { ...defaultLoadout(), rig: "atlas" });
    attach(atlas, "LL01-B01");
    attach(atlas, "LL01-B02");
    atlas.chain.push("LL01-B03");
    expect(powerFor(atlas)).toEqual({ total: 6, A: true, B: true });
  });
  it("drops rear cargo in-world, locks it for 350 ms, then rehooks it", () => {
    const r = run();
    awake(r);
    r.rig.pos = { x: 13, y: 15 };
    hook(r);
    const b = r.batteries.find((b) => b.id === "LL01-B02")!;
    b.pos = { x: 13, y: 15 };
    b.available = true;
    hook(r);
    expect(r.chain).toHaveLength(2);
    const pos = { ...b.pos };
    expect(dropRear(r)).toBe(true);
    expect(b.pos).toEqual(pos);
    expect(b.state).toBe("loose");
    expect(b.lockout).toBe(0.35);
    expect(nearestBattery(r)?.id).not.toBe(b.id);
    for (let i = 0; i < 22; i++) step(r);
    expect(b.lockout).toBe(0);
    expect(hook(r)).toBe(true);
    expect(r.chain.at(-1)).toBe(b.id);
  });
  it("one battery fits the short service gap and two retain through the wide bypass", () => {
    const single = run();
    awake(single);
    drive(single, { x: 13, y: 15 });
    hook(single);
    for (const p of [
      { x: 18, y: 15 },
      { x: 20, y: 13.2 },
      { x: 24, y: 13.2 },
      { x: 25, y: 11.4 },
      { x: 29, y: 11.4 },
      { x: 34, y: 11.5 },
    ])
      drive(single, p);
    expect(single.chain).toEqual(["LL01-B01"]);
    expect(inGate(single)).toBe(true);
    const double = run();
    awake(double);
    drive(double, { x: 13, y: 15 });
    hook(double);
    drive(double, { x: 13, y: 8 });
    hook(double);
    for (let i = 0; i < 60; i++) step(double);
    expect(cargoCount(double)).toBe(2);
    for (const p of [
      { x: 18, y: 8 },
      { x: 18, y: 2.5 },
      { x: 29, y: 2.5 },
      { x: 29, y: 11.5 },
      { x: 34, y: 11.5 },
    ])
      drive(double, p);
    expect(double.chain).toEqual(["LL01-B01", "LL01-B02"]);
    expect(inGate(double)).toBe(true);
  });
  it("checkpoint preserves chain, health, objective and seed without projectiles", () => {
    const r = run();
    awake(r);
    attach(r, "LL01-B01");
    r.rig.hp = 67;
    r.tick = 120;
    r.activeSeconds = 2;
    const state = checkpointState(r);
    const restored = restoreRun(state)!;
    expect(restored.chain).toEqual(["LL01-B01"]);
    expect(restored.rig.hp).toBe(67);
    expect(restored.seed).toBe(73129);
    expect(restored.projectiles).toEqual([]);
    expect(restored.objective.done).toBe(true);
  });
});

describe("combat and extraction", () => {
  it("auto-fire disables the visible Sweeper and wakes the first cell", () => {
    const r = run();
    for (let i = 0; i < 240; i++) step(r);
    expect(r.enemies[0].phase).toBe("disabled");
    expect(r.batteries[0].available).toBe(true);
    expect(r.machinesDisabled).toBe(1);
  });
  it("extraction takes 3 active seconds and E prioritizes the gate", () => {
    const r = run();
    awake(r);
    attach(r, "LL01-B01");
    r.rig.pos = { ...r.arena.gate.pos };
    r.gateSeated = true;
    r.phase = "gate_ready";
    expect(interact(r)).toBe(true);
    for (let i = 0; i < 180; i++) step(r);
    expect(r.phase).toBe("receiptPending");
    expect(r.extraction.progress).toBe(3);
  });
  it("lethal damage on the final tick defeats, nonlethal damage resets", () => {
    const r = run();
    awake(r);
    attach(r, "LL01-B01");
    r.rig.pos = { ...r.arena.gate.pos };
    r.gateSeated = true;
    r.phase = "charging";
    r.extraction.progress = 3 - STEP;
    r.rig.hp = 8;
    damage(r, 8, "final tick");
    step(r);
    expect(r.phase).toBe("failed");
    expect(r.extraction.progress).toBe(0);
    const s = run();
    awake(s);
    attach(s, "LL01-B01");
    s.rig.pos = { ...s.arena.gate.pos };
    s.gateSeated = true;
    s.phase = "charging";
    s.extraction.progress = 3 - STEP;
    s.rig.hp = 20;
    damage(s, 8, "final tick");
    step(s);
    expect(s.phase).toBe("gate_ready");
    expect(s.extraction.progress).toBe(0);
  });
  it("LL02 installs two distinct batteries automatically and opens the gate", () => {
    const r = run("LL02");
    for (const e of r.enemies) {
      e.spawned = true;
      e.phase = "disabled";
      e.hp = 0;
    }
    const b1 = r.batteries[0],
      b2 = r.batteries[1];
    r.rig.pos = { ...b1.pos };
    hook(r);
    drive(r, r.sockets[0].pos);
    drive(r, { x: 14, y: 8.5 });
    expect(r.sockets[0].batteryId).toBe(b1.id);
    for (const p of [
      { x: 16, y: 10 },
      { x: 16, y: 2.5 },
      { x: 29, y: 2.5 },
      b2.pos,
    ])
      drive(r, p);
    hook(r);
    drive(r, r.sockets[1].pos);
    drive(r, { x: 30, y: 19 });
    expect(r.sockets[1].batteryId).toBe(b2.id);
    expect(r.objective.done).toBe(true);
    expect(r.chain).toHaveLength(0);
  });
});
