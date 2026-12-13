import { deviceById, rigById, toolById } from "../content/catalog";
import type { Loadout } from "../game/types";
import { arenaFor, type Arena } from "./world";
import {
  angleDelta,
  clamp,
  dist,
  direction,
  length,
  moveCircle,
  normalize,
  segmentCircle,
  segmentRect,
  visible,
  type Vec,
} from "./geometry";

export const STEP = 1 / 60;
export const REST_SLACK = 1.2,
  LINK_LIMIT = 1.9,
  HOOK_RANGE = 2.2,
  DROP_LOCKOUT = 0.35;
export interface Battery {
  id: string;
  pos: Vec;
  prev: Vec;
  angle: number;
  prevAngle: number;
  angularVelocity: number;
  optional: boolean;
  available: boolean;
  state: "loose" | "attached" | "installed";
  lockout: number;
  strain: number;
  warning: boolean;
  lastSocket: string | null;
}
export interface Enemy {
  id: string;
  type: "sweeper";
  pos: Vec;
  prev: Vec;
  angle: number;
  hp: number;
  maxHp: number;
  spawnAt: number;
  spawned: boolean;
  phase: "spawn" | "approach" | "windup" | "attack" | "cooldown" | "disabled";
  phaseTime: number;
  cooldown: number;
  gate: Vec;
}
export interface Projectile {
  id: string;
  pos: Vec;
  prev: Vec;
  velocity: Vec;
  damage: number;
  life: number;
  owner: "primary" | "A" | "B";
  hit: string[];
}
export interface GameEvent {
  id: string;
  type: string;
  message?: string;
  tick: number;
  data?: Record<string, unknown>;
}
export type RunPhase =
  | "active"
  | "gate_ready"
  | "charging"
  | "receiptPending"
  | "committed"
  | "results"
  | "failed";
export interface RunState {
  operationId: string;
  runId: string;
  seed: number;
  rng: number;
  tick: number;
  activeSeconds: number;
  arena: Arena;
  loadout: Loadout;
  trainingLoans: boolean;
  rig: {
    pos: Vec;
    prev: Vec;
    velocity: Vec;
    angle: number;
    prevAngle: number;
    hp: number;
    maxHp: number;
    radius: number;
    dashTime: number;
    dashCooldown: number;
    dashDirection: Vec;
    invulnerability: number;
  };
  chain: string[];
  batteries: Battery[];
  enemies: Enemy[];
  projectiles: Projectile[];
  sockets: { id: string; pos: Vec; label: string; batteryId: string | null }[];
  objective: { done: boolean; text: string; progress: number; total: number };
  gateSeated: boolean;
  extraction: { progress: number; interrupts: number };
  phase: RunPhase;
  power: { total: number; A: boolean; B: boolean };
  cooldowns: { primary: number; A: number; B: number };
  events: GameEvent[];
  eventSeq: number;
  targetId: string | null;
  targetUntil: number;
  damageTaken: number;
  cargoDropped: boolean;
  optionalDropped: boolean;
  machinesDisabled: number;
  lastDamageTick: number;
  failureReason: string | null;
}
export interface Input {
  x: number;
  y: number;
  dash?: boolean;
  interact?: boolean;
  drop?: boolean;
  cancel?: boolean;
  target?: string | null;
}
const emptyInput = (): Input => ({ x: 0, y: 0 });
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (v: Vec, n: number): Vec => ({ x: v.x * n, y: v.y * n });
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });

export function emit(
  r: RunState,
  type: string,
  message?: string,
  data?: Record<string, unknown>,
): void {
  r.eventSeq++;
  r.events.push({
    id: `${r.runId}:${r.tick}:${r.eventSeq}`,
    type,
    message,
    tick: r.tick,
    data,
  });
  if (r.events.length > 100) r.events.shift();
}
export function createRun(
  operationId: string,
  loadout: Loadout,
  seed = 73129,
  runId = `run-${seed}-${Date.now().toString(36)}`,
): RunState {
  const arena = arenaFor(operationId),
    rig = rigById[loadout.rig];
  const trainingLoans = operationId === "LL01";
  const equipped = structuredClone(loadout);
  if (trainingLoans) {
    equipped.deviceA = "sweep-drone";
    equipped.deviceB = "beacon-lance";
  }
  const hp =
    rig.hp +
    (equipped.module === "hull-plating" ? 12 * (equipped.moduleGrade ?? 1) : 0);
  const r: RunState = {
    operationId,
    runId,
    seed,
    rng: seed >>> 0,
    tick: 0,
    activeSeconds: 0,
    arena,
    loadout: equipped,
    trainingLoans,
    rig: {
      pos: { ...arena.start },
      prev: { ...arena.start },
      velocity: { x: 0, y: 0 },
      angle: -Math.PI / 2,
      prevAngle: -Math.PI / 2,
      hp,
      maxHp: hp,
      radius: rig.radius,
      dashTime: 0,
      dashCooldown: 0,
      dashDirection: { x: 0, y: -1 },
      invulnerability: 0,
    },
    chain: [],
    batteries: arena.batteries.map((b) => ({
      id: b.id,
      pos: { ...b.pos },
      prev: { ...b.pos },
      angle: -Math.PI / 2,
      prevAngle: -Math.PI / 2,
      angularVelocity: 0,
      optional: b.optional,
      available: b.available,
      state: "loose",
      lockout: 0,
      strain: 0,
      warning: false,
      lastSocket: null,
    })),
    enemies: arena.spawns.map((s) => ({
      id: s.id,
      type: s.type,
      pos: { ...s.pos },
      prev: { ...s.pos },
      angle: Math.PI / 2,
      hp: 38,
      maxHp: 38,
      spawnAt: s.at,
      spawned: false,
      phase: "spawn",
      phaseTime: 0,
      cooldown: 0,
      gate: { ...s.pos },
    })),
    projectiles: [],
    sockets: arena.sockets.map((s) => ({ ...s, batteryId: null })),
    objective: {
      done: false,
      text:
        operationId === "LL01"
          ? "Disable the Sweeper to wake the batteries."
          : "Restore two sockets with one battery each.",
      progress: 0,
      total: operationId === "LL01" ? 1 : 2,
    },
    gateSeated: false,
    extraction: { progress: 0, interrupts: 0 },
    phase: "active",
    power: { total: 0, A: false, B: false },
    cooldowns: { primary: 0, A: 0, B: 0 },
    events: [],
    eventSeq: 0,
    targetId: null,
    targetUntil: 0,
    damageTaken: 0,
    cargoDropped: false,
    optionalDropped: false,
    machinesDisabled: 0,
    lastDamageTick: -100,
    failureReason: null,
  };
  return r;
}
export function cargoCount(r: RunState): number {
  return r.chain.length;
}
export function speedFor(r: RunState): number {
  const n = cargoCount(r),
    grade =
      r.loadout.module === "tether-guide" ? (r.loadout.moduleGrade ?? 1) : 0;
  const loss = Math.max(0, 0.09 - 0.02 * grade);
  return rigById[r.loadout.rig].speed * Math.max(0.7, 1 - loss * n);
}
export function turnResponse(r: RunState): number {
  const base = 0.13 * (1 + 0.1 * cargoCount(r));
  return r.loadout.module === "compact-axle"
    ? base * (r.loadout.moduleGrade === 2 ? 0.8 : 0.88)
    : base;
}
export function dashCooldown(r: RunState): number {
  const module =
    r.loadout.module === "field-capacitor"
      ? r.loadout.moduleGrade === 2
        ? 0.45
        : 0.25
      : 0;
  return Math.max(0.5, 2.4 + 0.25 * cargoCount(r) - module);
}
export function powerFor(r: RunState): {
  total: number;
  A: boolean;
  B: boolean;
} {
  const n = cargoCount(r),
    total = 2 * n + (r.loadout.rig === "relay-rig" && n > 0 ? 1 : 0);
  let remaining = total;
  const powered = { total, A: false, B: false };
  const order =
    r.loadout.priority === "A-first"
      ? (["A", "B"] as const)
      : (["B", "A"] as const);
  for (const slot of order) {
    const id = slot === "A" ? r.loadout.deviceA : r.loadout.deviceB;
    const cost = slot === "A" ? 2 : 3;
    if (id && remaining >= cost) {
      powered[slot] = true;
      remaining -= cost;
    }
  }
  return powered;
}
export function nearestBattery(r: RunState): Battery | undefined {
  return r.batteries
    .filter(
      (b) =>
        b.state === "loose" &&
        b.available &&
        b.lockout <= 0 &&
        dist(b.pos, r.rig.pos) <= HOOK_RANGE,
    )
    .sort(
      (a, b) =>
        dist(a.pos, r.rig.pos) - dist(b.pos, r.rig.pos) ||
        a.id.localeCompare(b.id),
    )[0];
}
export function inGate(r: RunState): boolean {
  return dist(r.rig.pos, r.arena.gate.pos) <= r.arena.gate.radius;
}
export function gateEligible(r: RunState): boolean {
  return r.objective.done && r.gateSeated && inGate(r);
}
function updatePower(r: RunState): void {
  const next = powerFor(r);
  if (
    next.total !== r.power.total ||
    next.A !== r.power.A ||
    next.B !== r.power.B
  )
    emit(r, "power", undefined, { ...next });
  r.power = next;
}
function detach(r: RunState, index: number, reason: string): void {
  const ids = r.chain.splice(index);
  for (const id of ids) {
    const b = r.batteries.find((x) => x.id === id);
    if (b) {
      b.state = "loose";
      b.lockout = DROP_LOCKOUT;
      b.strain = 0;
      b.warning = false;
      b.lastSocket = null;
      if (b.optional) r.optionalDropped = true;
      emit(r, "release", reason, { batteryId: id });
    }
  }
  r.cargoDropped = true;
  updatePower(r);
  updateObjective(r);
}
export function dropRear(r: RunState): boolean {
  if (!r.chain.length) {
    emit(r, "invalid-drop", "No rear cargo to drop.");
    return false;
  }
  detach(r, r.chain.length - 1, "Rear cargo released.");
  return true;
}
export function hook(r: RunState): boolean {
  if (r.chain.length >= rigById[r.loadout.rig].capacity) {
    emit(r, "invalid-hook", "Tow capacity reached. Drop the rear cell first.");
    return false;
  }
  const b = nearestBattery(r);
  if (!b) {
    emit(
      r,
      "invalid-hook",
      "Too far. Drive within 2.2 m of a glowing battery.",
    );
    return false;
  }
  b.state = "attached";
  b.lastSocket = r.chain.at(-1) ?? "rig";
  r.chain.push(b.id);
  b.strain = 0;
  b.warning = false;
  updatePower(r);
  updateObjective(r);
  emit(
    r,
    "hook",
    `${b.id} connected. ${r.power.B ? "Beacon Lance online" : r.power.A ? "Sweep Drone online" : "No powered device owned"}.`,
    { batteryId: b.id },
  );
  return true;
}
export function interact(r: RunState): boolean {
  if (inGate(r) && r.objective.done) {
    if (!r.gateSeated) r.gateSeated = true;
    if (r.phase === "charging") return false;
    r.extraction.progress = 0;
    r.phase = "charging";
    emit(
      r,
      "extraction-start",
      "Extraction started. Hold position for 3 seconds.",
    );
    return true;
  }
  return hook(r);
}
export function cancelExtraction(r: RunState): void {
  if (r.phase === "charging") {
    r.extraction.progress = 0;
    r.extraction.interrupts++;
    r.phase = r.objective.done ? "gate_ready" : "active";
    emit(r, "extraction-cancel", "Extraction cancelled. The haul is safe.");
  }
}
function updateObjective(r: RunState): void {
  if (r.operationId === "LL01") {
    const awake = r.enemies.every((e) => e.phase === "disabled");
    if (awake) for (const b of r.batteries) b.available = true;
    const carried = r.chain.includes("LL01-B01");
    r.objective.done = carried;
    r.objective.progress = carried ? 1 : 0;
    r.objective.text = awake
      ? carried
        ? "Carry B01 to Gate A. Optional B02 is worth +70 scrap."
        : "Hook B01. Optional B02 adds power and +70 scrap."
      : "Disable the Sweeper to wake the batteries.";
  } else {
    const count = r.sockets.filter((s) => s.batteryId).length;
    r.objective.progress = count;
    r.objective.done = count >= 2;
    r.objective.text =
      count >= 2
        ? "Sockets restored. Leave through Side Gate B."
        : `Restore the sockets: ${count}/2. Drive a hooked cell into each ring.`;
  }
  if (r.objective.done && r.phase === "active") {
    r.phase = "gate_ready";
    emit(r, "gate-ready", "Gate ready. Drive into the marked ring.");
  }
  if (!r.objective.done && r.phase === "gate_ready") r.phase = "active";
}
function rearAnchor(r: RunState, id: string): Vec {
  if (id === "rig") return add(r.rig.pos, mul(direction(r.rig.angle), -0.72));
  const b = r.batteries.find((x) => x.id === id)!;
  return add(b.pos, mul(direction(b.angle), -0.48));
}
function frontAnchor(b: Battery): Vec {
  return add(b.pos, mul(direction(b.angle), 0.42));
}
function solveTether(r: RunState): void {
  for (let pass = 0; pass < 4; pass++)
    for (let i = 0; i < r.chain.length; i++) {
      const b = r.batteries.find((x) => x.id === r.chain[i])!;
      const anchor = rearAnchor(r, i === 0 ? "rig" : r.chain[i - 1]);
      const delta = sub(frontAnchor(b), anchor),
        d = length(delta);
      if (d < 1e-6) continue;
      const desired = Math.max(0, d - REST_SLACK);
      if (desired <= 0) continue;
      const correction = Math.min(desired * 0.65, 0.055);
      const proposed = add(b.pos, mul(normalize(delta), -correction));
      const moved = moveCircle(b.pos, proposed, 0.46, r.arena.walls, {
        w: r.arena.width,
        h: r.arena.height,
      });
      b.pos = moved;
      if (d > LINK_LIMIT) {
        const extra = d - LINK_LIMIT;
        const projected = add(
          b.pos,
          mul(normalize(delta), -Math.min(extra, 0.055)),
        );
        b.pos = moveCircle(b.pos, projected, 0.46, r.arena.walls, {
          w: r.arena.width,
          h: r.arena.height,
        });
      }
    }
  for (let i = 0; i < r.chain.length; i++) {
    const b = r.batteries.find((x) => x.id === r.chain[i])!;
    const anchor = rearAnchor(r, i === 0 ? "rig" : r.chain[i - 1]);
    const d = dist(frontAnchor(b), anchor);
    const toward = Math.atan2(anchor.y - b.pos.y, anchor.x - b.pos.x);
    const delta = angleDelta(toward, b.angle);
    b.angularVelocity = clamp(
      b.angularVelocity * 0.72 + delta * 0.28,
      -0.35,
      0.35,
    );
    b.angle += b.angularVelocity * 0.32;
    if (d > REST_SLACK * 1.2) {
      b.strain += STEP;
      if (b.strain >= 0.25 && !b.warning) {
        b.warning = true;
        emit(
          r,
          "strain-warning",
          "Cargo strain. Take the wider route or drop the rear cell.",
          { batteryId: b.id },
        );
      }
      if (b.strain >= 0.45) {
        detach(r, i, "Emergency release: cargo strained at a corner.");
        break;
      }
    } else {
      b.strain = 0;
      b.warning = false;
    }
  }
}
function moveRig(r: RunState, input: Input): void {
  const rig = r.rig;
  rig.prev = { ...rig.pos };
  rig.prevAngle = rig.angle;
  for (const b of r.batteries) {
    b.prev = { ...b.pos };
    b.prevAngle = b.angle;
  }
  rig.dashCooldown = Math.max(0, rig.dashCooldown - STEP);
  rig.invulnerability = Math.max(0, rig.invulnerability - STEP);
  const raw = length(input) > 1 ? normalize(input) : { x: input.x, y: input.y };
  const speed = speedFor(r);
  if (input.dash && rig.dashCooldown <= 0) {
    rig.dashTime = 0.19;
    rig.dashCooldown = dashCooldown(r);
    rig.dashDirection =
      length(raw) > 0.01 ? normalize(raw) : direction(rig.angle);
    emit(r, "dash", "Dash");
  }
  if (rig.dashTime > 0) {
    rig.dashTime = Math.max(0, rig.dashTime - STEP);
    const dashSpeed = 14 * (r.loadout.rig === "dart" ? 1.15 : 1);
    rig.velocity = mul(rig.dashDirection, dashSpeed);
  } else {
    const target = mul(raw, speed),
      accel = length(raw) > 0.01 ? 24 : 35;
    const delta = sub(target, rig.velocity),
      n = length(delta);
    rig.velocity = add(
      rig.velocity,
      mul(delta, n > 0 ? Math.min(1, (accel * STEP) / n) : 0),
    );
  }
  const desired = add(rig.pos, mul(rig.velocity, STEP));
  rig.pos = moveCircle(rig.pos, desired, rig.radius, r.arena.walls, {
    w: r.arena.width,
    h: r.arena.height,
  });
  if (length(raw) > 0.01) {
    const target = Math.atan2(raw.y, raw.x);
    rig.angle +=
      angleDelta(target, rig.angle) * (1 - Math.exp(-STEP / turnResponse(r)));
  }
  if (dist(desired, rig.pos) > 0.02 && rig.dashTime > 0) {
    rig.dashTime = 0;
    rig.velocity = { x: 0, y: 0 };
  }
}
function updateEnemies(r: RunState): void {
  for (const e of r.enemies) {
    e.prev = { ...e.pos };
    if (e.phase === "disabled") continue;
    if (!e.spawned) {
      if (r.activeSeconds >= e.spawnAt) {
        e.spawned = true;
        e.phase = "approach";
        emit(r, "spawn", `${e.type.charAt(0).toUpperCase()}${e.type.slice(1)} entered from a marked gate.`, {
          enemyId: e.id,
        });
      } else continue;
    }
    e.cooldown = Math.max(0, e.cooldown - STEP);
    const delta = sub(r.rig.pos, e.pos),
      d = length(delta);
    e.angle = Math.atan2(delta.y, delta.x);
    if (e.phase === "approach") {
      if (d < 2.4 && e.cooldown <= 0) {
        e.phase = "windup";
        e.phaseTime = 0.32;
        emit(r, "warning", "Sweeper swipe", { enemyId: e.id });
      } else {
        const step = mul(normalize(delta), 3 * STEP);
        const desired = add(e.pos, step);
        const moved = moveCircle(e.pos, desired, 0.55, r.arena.walls, {
          w: r.arena.width,
          h: r.arena.height,
        });
        if (dist(moved, desired) > 0.01) {
          const side = { x: -delta.y, y: delta.x };
          e.pos = moveCircle(
            e.pos,
            add(e.pos, mul(normalize(side), 2.5 * STEP)),
            0.55,
            r.arena.walls,
            { w: r.arena.width, h: r.arena.height },
          );
        } else e.pos = moved;
      }
    } else if (e.phase === "windup") {
      e.phaseTime -= STEP;
      if (e.phaseTime <= 0) {
        e.phase = "attack";
        e.phaseTime = 0.16;
        if (d < 2.05) damage(r, 12, "Sweeper swipe");
      }
    } else if (e.phase === "attack") {
      e.phaseTime -= STEP;
      if (e.phaseTime <= 0) {
        e.phase = "cooldown";
        e.phaseTime = 0.65;
        e.cooldown = 1.2;
      }
    } else if (e.phase === "cooldown") {
      e.phaseTime -= STEP;
      if (e.phaseTime <= 0) e.phase = "approach";
    }
    if (d < r.rig.radius + 0.55) damage(r, 8, "Machine contact");
  }
}
export function damage(r: RunState, amount: number, reason: string): void {
  if (
    r.rig.invulnerability > 0 ||
    r.phase === "failed" ||
    r.phase === "committed" ||
    r.phase === "results"
  )
    return;
  const actual = r.rig.dashTime > 0 ? Math.ceil(amount * 0.5) : amount;
  r.rig.hp = Math.max(0, r.rig.hp - actual);
  r.rig.invulnerability = 0.6;
  r.damageTaken += actual;
  r.lastDamageTick = r.tick;
  if (r.phase === "charging") {
    r.extraction.progress = 0;
    r.extraction.interrupts++;
    r.phase = r.objective.done ? "gate_ready" : "active";
    emit(r, "extraction-cancel", "Extraction interrupted by damage.");
  }
  emit(r, "damage", reason, { amount: actual });
  if (r.rig.hp <= 0) {
    r.phase = "failed";
    r.failureReason = reason;
    emit(r, "defeat", reason);
  }
}
function target(r: RunState, range: number): Enemy | undefined {
  const valid = r.enemies.filter(
    (e) =>
      e.spawned &&
      e.phase !== "disabled" &&
      dist(e.pos, r.rig.pos) <= range &&
      visible(r.rig.pos, e.pos, r.arena.walls),
  );
  const explicit = valid.find(
    (e) => e.id === r.targetId && r.activeSeconds <= r.targetUntil,
  );
  if (explicit) return explicit;
  const rank = (e: Enemy) =>
    e.phase === "windup" || e.phase === "attack"
      ? 0
      : dist(e.pos, r.rig.pos) < 3
        ? 1
        : 2;
  return valid.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      dist(a.pos, r.rig.pos) - dist(b.pos, r.rig.pos) ||
      a.id.localeCompare(b.id),
  )[0];
}
function fire(
  r: RunState,
  owner: "primary" | "A" | "B",
  damage: number,
  range: number,
): void {
  const e = target(r, range);
  if (!e) return;
  const v = mul(normalize(sub(e.pos, r.rig.pos)), 18);
  r.projectiles.push({
    id: `${r.runId}-p${r.tick}-${owner}-${r.projectiles.length}`,
    pos: { ...r.rig.pos },
    prev: { ...r.rig.pos },
    velocity: v,
    damage,
    life: 1.4,
    owner,
    hit: [],
  });
  emit(r, "fire", undefined, { owner, target: e.id });
}
function updateTools(r: RunState): void {
  for (const key of ["primary", "A", "B"] as const)
    r.cooldowns[key] = Math.max(0, r.cooldowns[key] - STEP);
  const tool = toolById[r.loadout.tool];
  if (r.cooldowns.primary <= 0 && target(r, tool.range)) {
    fire(r, "primary", tool.damage, tool.range);
    r.cooldowns.primary = tool.interval;
  }
  for (const slot of ["A", "B"] as const) {
    const id = slot === "A" ? r.loadout.deviceA : r.loadout.deviceB;
    if (!id || !r.power[slot]) continue;
    const d = deviceById[id];
    if (d.damage <= 0 || r.cooldowns[slot] > 0) continue;
    const range = d.range + (r.loadout.rig === "relay-rig" ? 0.75 : 0);
    if (target(r, range)) {
      fire(r, slot, d.damage, range);
      r.cooldowns[slot] = d.interval;
    }
  }
}
function updateProjectiles(r: RunState): void {
  for (const p of r.projectiles) {
    p.prev = { ...p.pos };
    const next = add(p.pos, mul(p.velocity, STEP));
    let hit: { e: Enemy; t: number } | null = null;
    for (const e of r.enemies) {
      if (!e.spawned || e.phase === "disabled" || p.hit.includes(e.id))
        continue;
      const t = segmentCircle(p.pos, next, e.pos, 0.55);
      if (t !== null && (!hit || t < hit.t)) hit = { e, t };
    }
    const wallHit = r.arena.walls
      .map((w) => segmentRect(p.pos, next, w))
      .filter((x): x is number => x !== null)
      .sort((a, b) => a - b)[0];
    if (wallHit !== undefined && (!hit || wallHit < hit.t)) {
      p.life = 0;
      continue;
    }
    if (hit) {
      const e = hit.e;
      e.hp = Math.max(0, e.hp - p.damage);
      p.hit.push(e.id);
      p.life = 0;
      emit(r, "hit", undefined, {
        enemyId: e.id,
        damage: p.damage,
        owner: p.owner,
      });
      if (e.hp <= 0) {
        e.phase = "disabled";
        r.machinesDisabled++;
        emit(r, "enemy-disabled", `${e.type.charAt(0).toUpperCase()}${e.type.slice(1)} disabled.`, { enemyId: e.id });
        updateObjective(r);
      }
    } else p.pos = next;
    p.life -= STEP;
  }
  r.projectiles = r.projectiles.filter((p) => p.life > 0).slice(-120);
}
function updateSockets(r: RunState): void {
  for (const socket of r.sockets) {
    if (socket.batteryId) continue;
    for (const id of [...r.chain]) {
      const b = r.batteries.find((x) => x.id === id)!;
      if (dist(b.pos, socket.pos) <= 1.35) {
        b.state = "installed";
        b.lastSocket = socket.id;
        socket.batteryId = id;
        r.chain = r.chain.filter((x) => x !== id);
        if (r.chain[0]) {
          const head = r.batteries.find((x) => x.id === r.chain[0]);
          if (head) head.lastSocket = "rig";
        }
        b.strain = 0;
        b.warning = false;
        emit(r, "socket", `${socket.label} restored.`, {
          socketId: socket.id,
          batteryId: id,
        });
        updatePower(r);
        updateObjective(r);
        break;
      }
    }
  }
}
export function step(r: RunState, input: Input = emptyInput()): void {
  if (
    r.phase === "failed" ||
    r.phase === "receiptPending" ||
    r.phase === "committed" ||
    r.phase === "results"
  )
    return;
  r.tick++;
  r.activeSeconds = r.tick * STEP;
  const oldPhase = r.phase;
  for (const b of r.batteries) b.lockout = Math.max(0, b.lockout - STEP);
  if (input.target !== undefined) {
    r.targetId = input.target;
    r.targetUntil = input.target ? r.activeSeconds + 3 : 0;
  }
  if (input.cancel) cancelExtraction(r);
  if (input.drop) dropRear(r);
  if (input.interact) interact(r);
  moveRig(r, input);
  solveTether(r);
  updatePower(r);
  updateEnemies(r);
  updateTools(r);
  updateProjectiles(r);
  updateSockets(r);
  updateObjective(r);
  if (r.objective.done && inGate(r)) r.gateSeated = true;
  if (r.phase === "charging") {
    if (!inGate(r)) {
      cancelExtraction(r);
    } else {
      r.extraction.progress += STEP;
      if (r.extraction.progress >= 3 - 1e-8) {
        r.extraction.progress = 3;
        r.phase = "receiptPending";
        emit(
          r,
          "extraction-complete",
          "Extraction complete. Banking the haul.",
        );
      }
    }
  }
  if (oldPhase !== r.phase && r.phase === "gate_ready")
    emit(r, "gate-state", "Gate ready.");
}
export function clearTarget(r: RunState): void {
  r.targetId = null;
  r.targetUntil = 0;
}
export function carriedIds(r: RunState): string[] {
  return [...r.chain].sort();
}
export function optionalDelivered(r: RunState): Battery[] {
  return r.batteries.filter((b) => b.optional && r.chain.includes(b.id));
}
export function campaignScore(r: RunState): number {
  return (
    100 * r.machinesDisabled +
    22 * r.chain.length +
    Math.floor(r.activeSeconds / 5)
  );
}
export function checkpointState(r: RunState): unknown {
  const clone = structuredClone(r);
  clone.events = [];
  clone.projectiles = [];
  clone.rig.prev = { ...clone.rig.pos };
  clone.rig.prevAngle = clone.rig.angle;
  for (const b of clone.batteries) {
    b.prev = { ...b.pos };
    b.prevAngle = b.angle;
  }
  for (const e of clone.enemies) e.prev = { ...e.pos };
  return clone;
}
export function restoreRun(value: unknown): RunState | null {
  if (!value || typeof value !== "object") return null;
  const s = value as RunState;
  if (
    !s.operationId ||
    !arenasHas(s.operationId) ||
    !s.runId ||
    !Number.isFinite(s.tick) ||
    !Array.isArray(s.chain) ||
    !Array.isArray(s.batteries) ||
    !s.rig ||
    !s.loadout
  )
    return null;
  if (
    s.phase === "failed" ||
    s.phase === "receiptPending" ||
    s.phase === "committed" ||
    s.phase === "results"
  )
    return null;
  const base = createRun(s.operationId, s.loadout, s.seed, s.runId);
  const restored = {
    ...base,
    ...structuredClone(s),
    arena: base.arena,
    events: [],
    projectiles: [],
  };
  restored.rig.prev = { ...restored.rig.pos };
  restored.rig.prevAngle = restored.rig.angle;
  for (const b of restored.batteries) {
    b.prev = { ...b.pos };
    b.prevAngle = b.angle;
  }
  for (const e of restored.enemies) e.prev = { ...e.pos };
  return restored;
}
function arenasHas(id: string): boolean {
  try {
    arenaFor(id);
    return true;
  } catch {
    return false;
  }
}
