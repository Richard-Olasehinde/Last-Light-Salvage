import { gadgetById, rigById, toolById } from "../content/catalog";
import { finaleOf, type DistrictId } from "../content/operations";
import type { Loadout } from "../game/types";
import { arenaFor, type Arena, type EnemyType } from "./world";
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
import {
  acquire,
  clearPool,
  makePool,
  release,
  type Pool,
  type Poolable,
} from "./pools";

export const STEP = 1 / 60;
export const EMP_RADIUS = 4.5,
  EMP_COOLDOWN = 8,
  EMP_STUN = 1.8,
  EMP_DAMAGE = 12,
  BARRIER_TIME = 2.5,
  FRAG_DAMAGE = 30,
  FRAG_RADIUS = 1.8,
  FRAG_LIFE = 1.4,
  PICKUP_RANGE = 1.05,
  PROJECTILE_SPEED = 22,
  ENEMY_SHOT_SPEED = 11;

const enemyName = (t: EnemyType): string =>
  t === "sweeper" ? "Sweeper" : "Nailer";

export interface Enemy {
  id: string;
  type: EnemyType;
  pos: Vec;
  prev: Vec;
  angle: number;
  hp: number;
  maxHp: number;
  spawnAt: number;
  spawned: boolean;
  phase: "spawn" | "approach" | "windup" | "attack" | "cooldown" | "stunned" | "disabled";
  phaseTime: number;
  cooldown: number;
  gate: Vec;
  aimPoint: Vec | null;
  elite: boolean;
  /** Wall-slide state: seconds blocked, active flank, progress mark. */
  stuckT?: number;
  slide?: 1 | -1;
  slideMark?: Vec | null;
}
export interface Projectile extends Poolable {
  pos: Vec;
  prev: Vec;
  velocity: Vec;
  damage: number;
  life: number;
  owner: "player" | "enemy";
  splash?: number;
}
export interface Spark extends Poolable {
  pos: Vec;
  velocity: Vec;
  life: number;
  maxLife: number;
}
export interface Casing extends Poolable {
  pos: Vec;
  prev: Vec;
  velocity: Vec;
  angle: number;
  life: number;
}
export interface Explosion extends Poolable {
  pos: Vec;
  life: number;
  maxLife: number;
  radius: number;
  tone: 0 | 1;
}
export interface Pickup extends Poolable {
  pos: Vec;
  kind: "scrap" | "component";
  value: number;
  bob: number;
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
  aim: number;
  mode: "operation" | "survival";
  survival: {
    district: DistrictId;
    wave: number;
    cleared: number;
    intermission: number;
    gatePool: { pos: Vec; type: "sweeper" | "riveter" }[];
  } | null;
  barrierTime: number;
  enemies: Enemy[];
  pools: {
    projectiles: Pool<Projectile>;
    sparks: Pool<Spark>;
    casings: Pool<Casing>;
    explosions: Pool<Explosion>;
    pickups: Pool<Pickup>;
  };
  objective: { done: boolean; text: string; progress: number; total: number };
  gateSeated: boolean;
  extraction: { progress: number; interrupts: number };
  phase: RunPhase;
  cooldowns: { primary: number; gadget: number };
  empFlash: number;
  gadgetUsed: boolean;
  reviveUsed: boolean;
  events: GameEvent[];
  eventSeq: number;
  damageTaken: number;
  machinesDisabled: number;
  kills: number;
  scrapCollected: number;
  componentCollected: number;
  lastDamageTick: number;
  failureReason: string | null;
  /** Transient echo of the current step's input (aim assist); not gameplay state. */
  inputAssist: boolean;
  inputAim: Vec | null;
}
export interface Input {
  x: number;
  y: number;
  aim?: Vec;
  assist?: boolean;
  fire?: boolean;
  gadget?: boolean;
  dash?: boolean;
  interact?: boolean;
}
const emptyInput = (): Input => ({ x: 0, y: 0 });
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (v: Vec, n: number): Vec => ({ x: v.x * n, y: v.y * n });
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });

function nextRand(r: RunState): number {
  r.rng = (Math.imul(r.rng, 1664525) + 1013904223) >>> 0;
  return r.rng / 4294967296;
}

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

function makePools(): RunState["pools"] {
  return {
    projectiles: makePool<Projectile>(120, (idx) => ({
      active: false,
      idx,
      pos: { x: 0, y: 0 },
      prev: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      damage: 0,
      life: 0,
      owner: "player",
    })),
    sparks: makePool<Spark>(180, (idx) => ({
      active: false,
      idx,
      pos: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      life: 0,
      maxLife: 0,
    })),
    casings: makePool<Casing>(90, (idx) => ({
      active: false,
      idx,
      pos: { x: 0, y: 0 },
      prev: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      angle: 0,
      life: 0,
    })),
    explosions: makePool<Explosion>(24, (idx) => ({
      active: false,
      idx,
      pos: { x: 0, y: 0 },
      life: 0,
      maxLife: 0,
      radius: 0,
      tone: 0,
    })),
    pickups: makePool<Pickup>(40, (idx) => ({
      active: false,
      idx,
      pos: { x: 0, y: 0 },
      kind: "scrap",
      value: 0,
      bob: 0,
    })),
  };
}

export function createRun(
  operationId: string,
  loadout: Loadout,
  seed = 73129,
  runId = `run-${seed}-${Date.now().toString(36)}`,
): RunState {
  const arena = arenaFor(operationId),
    rig = rigById[loadout.rig];
  const equipped = structuredClone(loadout);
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
    aim: -Math.PI / 2,
    mode: "operation",
    survival: null,
    barrierTime: 0,
    enemies: arena.spawns.map((s) => ({
      id: s.id,
      type: s.type,
      pos: { ...s.pos },
      prev: { ...s.pos },
      angle: Math.PI / 2,
      hp: s.hp ?? (s.type === "sweeper" ? 38 : 30),
      maxHp: s.hp ?? (s.type === "sweeper" ? 38 : 30),
      spawnAt: s.at,
      spawned: false,
      phase: "spawn",
      phaseTime: 0,
      cooldown: 0,
      gate: { ...s.pos },
      aimPoint: null,
      elite: !!s.elite,
    })),
    pools: makePools(),
    objective: {
      done: false,
      text: `Disable the machines: 0 / ${arena.spawns.length}.`,
      progress: 0,
      total: arena.spawns.length,
    },
    gateSeated: false,
    extraction: { progress: 0, interrupts: 0 },
    phase: "active",
    cooldowns: { primary: 0, gadget: 0 },
    empFlash: 0,
    gadgetUsed: false,
    reviveUsed: false,
    events: [],
    eventSeq: 0,
    damageTaken: 0,
    machinesDisabled: 0,
    kills: 0,
    scrapCollected: 0,
    componentCollected: 0,
    lastDamageTick: -100,
    failureReason: null,
    inputAssist: false,
    inputAim: null,
  };
  return r;
}
export function createSurvivalRun(
  district: DistrictId,
  loadout: Loadout,
  seed = 91731,
  runId = `surv-${district}-${Date.now().toString(36)}`,
): RunState {
  const finale = finaleOf(district);
  const r = createRun(finale, loadout, seed, runId);
  const arena = arenaFor(finale);
  r.mode = "survival";
  r.enemies = [];
  r.survival = {
    district,
    wave: 0,
    cleared: 0,
    intermission: 0,
    gatePool: arena.spawns.map((sp) => ({ pos: { ...sp.pos }, type: sp.type })),
  };
  r.objective = {
    done: false,
    text: "Survive the waves. Bank your haul during a supply window.",
    progress: 0,
    total: 0,
  };
  return r;
}
function startSurvivalWave(r: RunState): void {
  const sv = r.survival;
  if (!sv) return;
  sv.wave++;
  const count = 2 + sv.wave;
  const eliteWave = sv.wave % 4 === 0;
  for (let i = 0; i < count; i++) {
    const seed = sv.gatePool[(sv.wave * 3 + i) % sv.gatePool.length];
    const baseHp = seed.type === "sweeper" ? 38 : 30;
    const elite = eliteWave && i === 0;
    r.enemies.push({
      id: `${r.runId}-w${sv.wave}-${i}`,
      type: seed.type,
      pos: { ...seed.pos },
      prev: { ...seed.pos },
      angle: Math.PI / 2,
      hp: elite ? 90 + sv.wave * 6 : baseHp,
      maxHp: elite ? 90 + sv.wave * 6 : baseHp,
      spawnAt: r.activeSeconds + 0.6 + i * 0.45,
      spawned: false,
      phase: "spawn",
      phaseTime: 0,
      cooldown: 0,
      gate: { ...seed.pos },
      aimPoint: null,
      elite,
    });
  }
  emit(r, "wave-start", `Wave ${sv.wave} — ${count} machines incoming.`);
}
function updateSurvival(r: RunState): void {
  const sv = r.survival;
  if (!sv || r.phase === "failed" || r.phase === "receiptPending") return;
  const alive = r.enemies.some((e) => e.phase !== "disabled");
  if (alive) return;
  if (sv.intermission > 0) {
    sv.intermission -= STEP;
    if (sv.intermission <= 0) {
      sv.intermission = 0;
      startSurvivalWave(r);
    }
  } else if (sv.wave === 0) {
    startSurvivalWave(r);
  } else {
    sv.cleared = sv.wave;
    r.rig.hp = Math.min(r.rig.maxHp, r.rig.hp + 25);
    sv.intermission = 6;
    emit(
      r,
      "supply-window",
      `Wave ${sv.wave} cleared — supply window open. Extract to bank.`,
    );
  }
}
export function dashCooldown(r: RunState): number {
  const module =
    r.loadout.module === "field-capacitor"
      ? r.loadout.moduleGrade === 2
        ? 0.45
        : 0.25
      : 0;
  return Math.max(0.5, 2.4 - module);
}
export function speedFor(r: RunState): number {
  return rigById[r.loadout.rig].speed;
}
export function inGate(r: RunState): boolean {
  return dist(r.rig.pos, r.arena.gate.pos) <= r.arena.gate.radius;
}
export function gateEligible(r: RunState): boolean {
  return r.objective.done && inGate(r);
}
export function hostilesLeft(r: RunState): number {
  return r.enemies.filter((e) => e.phase !== "disabled").length;
}
function spawnSparks(
  r: RunState,
  pos: Vec,
  count: number,
  speed = 4,
): void {
  for (let i = 0; i < count; i++) {
    const s = acquire(r.pools.sparks);
    if (!s) return;
    const a = nextRand(r) * Math.PI * 2,
      v = speed * (0.4 + nextRand(r) * 0.8);
    s.pos = { ...pos };
    s.velocity = { x: Math.cos(a) * v, y: Math.sin(a) * v };
    s.maxLife = 0.18 + nextRand(r) * 0.2;
    s.life = s.maxLife;
  }
}
function spawnExplosion(r: RunState, pos: Vec, tone: 0 | 1, radius: number): void {
  const x = acquire(r.pools.explosions);
  if (!x) return;
  x.pos = { ...pos };
  x.maxLife = tone === 1 ? 0.5 : 0.28;
  x.life = x.maxLife;
  x.radius = radius;
  x.tone = tone;
}
function spawnCasing(r: RunState, pos: Vec, angle: number): void {
  const c = acquire(r.pools.casings);
  if (!c) return;
  const side = angle + Math.PI / 2;
  c.pos = { ...pos };
  c.prev = { ...pos };
  c.velocity = {
    x: Math.cos(side) * (1.6 + nextRand(r)) + Math.cos(angle) * 0.8,
    y: Math.sin(side) * (1.6 + nextRand(r)) + Math.sin(angle) * 0.8,
  };
  c.angle = angle;
  c.life = 0.55;
}
function spawnPickup(r: RunState, pos: Vec, kind: "scrap" | "component", value: number): void {
  const p = acquire(r.pools.pickups);
  if (!p) return;
  p.pos = {
    x: clamp(pos.x + (nextRand(r) - 0.5) * 0.8, 1, r.arena.width - 1),
    y: clamp(pos.y + (nextRand(r) - 0.5) * 0.8, 1, r.arena.height - 1),
  };
  p.kind = kind;
  p.value = value;
  p.bob = nextRand(r) * Math.PI * 2;
}
function dropLoot(r: RunState, e: Enemy): void {
  const scraps = 2 + (nextRand(r) < 0.4 ? 1 : 0);
  for (let i = 0; i < scraps; i++)
    spawnPickup(r, e.pos, "scrap", 5 + Math.floor(nextRand(r) * 5));
  if (nextRand(r) < 0.35)
    spawnPickup(r, e.pos, "component", 1);
}
function killEnemy(r: RunState, e: Enemy): void {
  e.phase = "disabled";
  r.machinesDisabled++;
  r.kills++;
  spawnExplosion(r, e.pos, 0, 1.4);
  spawnSparks(r, e.pos, 14, 6);
  dropLoot(r, e);
  emit(
    r,
    "enemy-disabled",
    `${enemyName(e.type)} disabled. Salvage dropped.`,
    { enemyId: e.id },
  );
  updateObjective(r);
}
function updateObjective(r: RunState): void {
  if (r.mode === "survival" && r.survival) {
    const sv = r.survival;
    r.objective.progress = sv.cleared;
    r.objective.done = sv.cleared >= 1 && sv.intermission > 0;
    r.objective.text = r.objective.done
      ? "Supply window open — hold E at the gate to bank this haul."
      : sv.intermission > 0
        ? `Supply window closes in ${sv.intermission.toFixed(1)} s.`
        : `Survive the waves · incoming wave ${sv.wave + 1} · banked waves ${sv.cleared}.`;
    if (r.objective.done && r.phase === "active") {
      r.phase = "gate_ready";
      emit(r, "gate-ready", "Supply window — gate ready, hold E to bank.");
    }
    if (!r.objective.done && r.phase === "gate_ready") r.phase = "active";
    return;
  }
  r.objective.progress = r.machinesDisabled;
  r.objective.done = r.machinesDisabled >= r.objective.total;
  r.objective.text = r.objective.done
    ? "Area clear. Reach the marked gate and hold E to extract."
    : `Disable the machines: ${r.objective.progress} / ${r.objective.total}.`;
  if (r.objective.done && r.phase === "active") {
    r.phase = "gate_ready";
    emit(r, "gate-ready", "Area clear. Gate ready — hold E to extract.");
  }
  if (!r.objective.done && r.phase === "gate_ready") r.phase = "active";
}
export function interact(r: RunState): boolean {
  if (inGate(r) && r.objective.done) {
    if (!r.gateSeated) r.gateSeated = true;
    if (r.phase === "charging") return false;
    r.extraction.progress = 0;
    r.phase = "charging";
    emit(r, "extraction-start", "Extraction started. Hold position for 3 seconds.");
    return true;
  }
  return false;
}
function firePlayer(r: RunState): void {
  const tool = toolById[r.loadout.tool];
  let angle = r.aim;
  if (r.inputAssist && r.inputAim) {
    // Aim assist: snap to the nearest live enemy inside a soft cone.
    let best: Enemy | null = null,
      bestDelta = 0.38;
    for (const e of r.enemies) {
      if (!e.spawned || e.phase === "disabled") continue;
      const d = dist(e.pos, r.rig.pos);
      if (d > tool.range) continue;
      const to = Math.atan2(e.pos.y - r.rig.pos.y, e.pos.x - r.rig.pos.x);
      const delta = Math.abs(angleDelta(to, angle));
      if (delta < bestDelta && visible(r.rig.pos, e.pos, r.arena.walls)) {
        best = e;
        bestDelta = delta;
      }
    }
    if (best)
      angle = Math.atan2(best.pos.y - r.rig.pos.y, best.pos.x - r.rig.pos.x);
  }
  const speed = tool.speed ?? PROJECTILE_SPEED;
  const pellets = tool.pattern === "spread" ? Math.max(1, tool.pellets ?? 1) : 1;
  const arc = tool.pattern === "spread" ? tool.spread ?? 0.3 : 0;
  for (let i = 0; i < pellets; i++) {
    const a = pellets > 1 ? angle + (i / (pellets - 1) - 0.5) * arc : angle;
    const p = acquire(r.pools.projectiles);
    if (!p) break;
    p.pos = {
      x: r.rig.pos.x + Math.cos(a) * 0.7,
      y: r.rig.pos.y + Math.sin(a) * 0.7,
    };
    p.prev = { ...p.pos };
    p.velocity = mul({ x: Math.cos(a), y: Math.sin(a) }, speed);
    p.damage = tool.damage;
    p.life = tool.range / speed + 0.12;
    p.owner = "player";
    p.splash = tool.pattern === "splash" ? tool.splash : undefined;
    if (i === 0) {
      spawnCasing(r, p.pos, a);
      spawnSparks(r, p.pos, 3, 3);
    }
  }
  const overclock = r.loadout.module === "overclock";
  const rate = overclock ? (r.loadout.moduleGrade === 2 ? 0.8 : 0.9) : 1;
  r.cooldowns.primary = tool.interval * rate;
  emit(r, "fire", undefined, { owner: "player" });
}
function fireEnemy(r: RunState, e: Enemy): void {
  const p = acquire(r.pools.projectiles);
  if (!p) return;
  const angle = Math.atan2(
    (e.aimPoint ?? r.rig.pos).y - e.pos.y,
    (e.aimPoint ?? r.rig.pos).x - e.pos.x,
  );
  p.pos = {
    x: e.pos.x + Math.cos(angle) * 0.6,
    y: e.pos.y + Math.sin(angle) * 0.6,
  };
  p.prev = { ...p.pos };
  p.velocity = mul({ x: Math.cos(angle), y: Math.sin(angle) }, ENEMY_SHOT_SPEED);
  p.damage = 11;
  p.life = 2.4;
  p.owner = "enemy";
  spawnSparks(r, p.pos, 3, 3);
  emit(r, "enemy-fire", undefined, { enemyId: e.id });
}
function useGadget(r: RunState): void {
  const gadget = r.loadout.gadget ?? "emp-pulse";
  r.gadgetUsed = true;
  if (gadget === "frag-charge") {
    const angle = r.inputAim
      ? Math.atan2(r.inputAim.y - r.rig.pos.y, r.inputAim.x - r.rig.pos.x)
      : r.rig.angle;
    const p = acquire(r.pools.projectiles);
    if (!p) return;
    p.pos = { ...r.rig.pos };
    p.prev = { ...p.pos };
    p.velocity = mul({ x: Math.cos(angle), y: Math.sin(angle) }, 12);
    p.damage = FRAG_DAMAGE;
    p.life = FRAG_LIFE;
    p.owner = "player";
    p.splash = FRAG_RADIUS;
    r.cooldowns.gadget = gadgetById["frag-charge"].cooldown;
    spawnSparks(r, p.pos, 4, 4);
    emit(r, "frag", "Frag charge out — fire in the hole.");
    return;
  }
  if (gadget === "barrier-burst") {
    r.barrierTime = BARRIER_TIME;
    r.cooldowns.gadget = gadgetById["barrier-burst"].cooldown;
    spawnExplosion(r, r.rig.pos, 1, 3.4);
    spawnSparks(r, r.rig.pos, 12, 6);
    let pushed = 0;
    for (const e of r.enemies) {
      if (!e.spawned || e.phase === "disabled") continue;
      const d = dist(e.pos, r.rig.pos);
      if (d > 3.4) continue;
      const a = Math.atan2(e.pos.y - r.rig.pos.y, e.pos.x - r.rig.pos.x);
      e.pos = moveCircle(
        e.pos,
        { x: e.pos.x + Math.cos(a) * 1.1, y: e.pos.y + Math.sin(a) * 1.1 },
        0.55,
        r.arena.walls,
        { w: r.arena.width, h: r.arena.height },
      );
      pushed++;
    }
    emit(
      r,
      "barrier",
      pushed
        ? `Barrier up — ${pushed} pushed back, 70% damage cut for 2.5 s.`
        : "Barrier up — 70% damage cut for 2.5 s.",
    );
    return;
  }
  r.cooldowns.gadget = EMP_COOLDOWN;
  r.empFlash = 0.5;
  spawnExplosion(r, r.rig.pos, 1, EMP_RADIUS);
  spawnSparks(r, r.rig.pos, 16, 7);
  let hits = 0;
  for (const e of r.enemies) {
    if (!e.spawned || e.phase === "disabled") continue;
    if (dist(e.pos, r.rig.pos) > EMP_RADIUS) continue;
    e.hp = Math.max(0, e.hp - EMP_DAMAGE);
    e.phase = e.hp <= 0 ? "disabled" : "stunned";
    e.phaseTime = EMP_STUN;
    e.aimPoint = null;
    hits++;
    if (e.hp <= 0) killEnemy(r, e);
  }
  emit(
    r,
    "emp",
    hits
      ? `EMP Pulse — ${hits} machine${hits > 1 ? "s" : ""} stunned.`
      : "EMP Pulse discharged. Nothing in range.",
  );
}
function moveRig(r: RunState, input: Input): void {
  const rig = r.rig;
  rig.prev = { ...rig.pos };
  rig.prevAngle = rig.angle;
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
  // Aim: mouse/touch world point wins; keyboard-only play steers the barrel
  // along movement until the pointer first aims.
  if (input.aim)
    r.aim = Math.atan2(input.aim.y - rig.pos.y, input.aim.x - rig.pos.x);
  else if (length(raw) > 0.01) r.aim = Math.atan2(raw.y, raw.x);
  rig.angle = r.aim;
  if (dist(desired, rig.pos) > 0.02 && rig.dashTime > 0) {
    rig.dashTime = 0;
    rig.velocity = { x: 0, y: 0 };
  }
}
/**
 * Steps an enemy toward `dir`. When cover blocks the move, the machine
 * slides along it toward the target's flank — flipping sides when that
 * flank makes no progress — so nobody hugs a wall forever.
 */
function stepEnemy(r: RunState, e: Enemy, dir: Vec, speed: number): boolean {
  const bounds = { w: r.arena.width, h: r.arena.height };
  const desired = add(e.pos, mul(dir, speed * STEP));
  const moved = moveCircle(e.pos, desired, 0.55, r.arena.walls, bounds);
  if (dist(moved, desired) < 0.012) {
    e.stuckT = 0;
    e.slide = undefined;
    e.slideMark = null;
    e.pos = moved;
    return true;
  }
  // Blocked: shuffle along the obstacle, biased forward so corners wrap.
  const stuckT = (e.stuckT ?? 0) + STEP;
  let slide: 1 | -1 = e.slide ?? 1;
  const mark = e.slideMark;
  if (stuckT > 0.6 && mark && dist(e.pos, mark) < 0.4) {
    // This flank is shut too — take the other side from here.
    slide = slide === 1 ? -1 : 1;
    e.stuckT = 0;
    e.slide = slide;
    e.slideMark = { ...e.pos };
  } else {
    e.stuckT = stuckT;
    e.slide = slide;
    e.slideMark = mark ?? { ...e.pos };
  }
  const side = { x: -dir.y, y: dir.x };
  const plan = normalize(add(mul(dir, 0.6), mul(side, slide)));
  e.pos = moveCircle(
    e.pos,
    add(e.pos, mul(plan, speed * STEP)),
    0.55,
    r.arena.walls,
    bounds,
  );
  return false;
}
function updateEnemies(r: RunState): void {
  for (const e of r.enemies) {
    e.prev = { ...e.pos };
    if (e.phase === "disabled") continue;
    if (!e.spawned) {
      if (r.activeSeconds >= e.spawnAt) {
        e.spawned = true;
        e.phase = "approach";
        emit(
          r,
          "spawn",
          `${enemyName(e.type)} entered from a marked gate.`,
          { enemyId: e.id },
        );
      } else continue;
    }
    e.cooldown = Math.max(0, e.cooldown - STEP);
    const delta = sub(r.rig.pos, e.pos),
      d = length(delta);
    e.angle = Math.atan2(delta.y, delta.x);
    if (e.phase === "stunned") {
      e.phaseTime -= STEP;
      if (e.phaseTime <= 0) {
        e.phase = "approach";
        e.cooldown = 0.5;
      }
      continue;
    }
    if (e.type === "sweeper") {
      if (e.phase === "approach") {
        if (d < 2.4 && e.cooldown <= 0) {
          e.phase = "windup";
          e.phaseTime = 0.32;
          emit(r, "warning", "Sweeper swipe incoming", { enemyId: e.id });
        } else {
          stepEnemy(r, e, normalize(delta), 3.3);
        }
      } else if (e.phase === "windup") {
        e.phaseTime -= STEP;
        if (e.phaseTime <= 0) {
          e.phase = "attack";
          e.phaseTime = 0.16;
          if (d < 2.05) damage(r, 10, "Sweeper swipe");
        }
      } else if (e.phase === "attack") {
        e.phaseTime -= STEP;
        if (e.phaseTime <= 0) {
          e.phase = "cooldown";
          e.phaseTime = 0.65;
          e.cooldown = 1.0;
        }
      } else if (e.phase === "cooldown") {
        e.phaseTime -= STEP;
        if (e.phaseTime <= 0) e.phase = "approach";
      }
      if (d < r.rig.radius + 0.55) damage(r, 6, "Machine contact");
    } else {
      // Nailer: ranged — holds a firing band, telegraphs with a visible
      // aim line, then fires a rivet that cover can block.
      const band = 8.5,
        keep = 5;
      if (e.phase === "approach") {
        if (d > band) {
          stepEnemy(r, e, normalize(delta), 2.9);
        } else if (d < keep) {
          stepEnemy(r, e, mul(normalize(delta), -1), 2.2);
        } else if (visible(r.rig.pos, e.pos, r.arena.walls)) {
          if (e.cooldown <= 0) {
            e.phase = "windup";
            e.phaseTime = 0.42;
            e.aimPoint = { ...r.rig.pos };
            emit(r, "warning", "Nailer lining up a shot", { enemyId: e.id });
          }
        } else {
          // Cover broke the line — strafe along it until a lane opens,
          // rather than walking into the keep-distance ping-pong.
          const side = { x: -delta.y, y: delta.x };
          stepEnemy(r, e, normalize(side), 2.2);
        }
      } else if (e.phase === "windup") {
        e.phaseTime -= STEP;
        if (e.phaseTime <= 0) {
          e.phase = "attack";
          e.phaseTime = 0.12;
          fireEnemy(r, e);
          e.aimPoint = null;
        }
      } else if (e.phase === "attack") {
        e.phaseTime -= STEP;
        if (e.phaseTime <= 0) {
          e.phase = "cooldown";
          e.phaseTime = 0.35;
          e.cooldown = 1.15;
        }
      } else if (e.phase === "cooldown") {
        e.phaseTime -= STEP;
        if (e.phaseTime <= 0) e.phase = "approach";
      }
      if (d < r.rig.radius + 0.55) damage(r, 5, "Machine contact");
    }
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
  const barrier = r.barrierTime > 0 ? 0.3 : 1;
  const actual = Math.ceil(
    amount * barrier * (r.rig.dashTime > 0 ? 0.5 : 1),
  );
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
function splashAt(r: RunState, at: Vec, damage: number, radius: number): void {
  spawnExplosion(r, at, 1, radius);
  spawnSparks(r, at, 12, 6);
  let hits = 0;
  for (const e of r.enemies) {
    if (!e.spawned || e.phase === "disabled") continue;
    if (dist(e.pos, at) > radius + 0.55) continue;
    hits++;
    const hp = e.hp;
    e.hp = Math.max(0, e.hp - damage);
    const push = Math.min(0.45, (radius - dist(e.pos, at) + 0.2) * 0.5);
    if (push > 0) {
      const a = Math.atan2(e.pos.y - at.y, e.pos.x - at.x);
      e.pos = moveCircle(
        e.pos,
        { x: e.pos.x + Math.cos(a) * push, y: e.pos.y + Math.sin(a) * push },
        0.55,
        r.arena.walls,
        { w: r.arena.width, h: r.arena.height },
      );
    }
    if (hp > 0 && e.hp <= 0) killEnemy(r, e);
  }
  emit(r, "hit", hits ? `Splash — ${hits} machine${hits > 1 ? "s" : ""} hit.` : undefined, {
    splash: true,
  });
}
function updateProjectiles(r: RunState): void {
  for (const p of r.pools.projectiles.items) {
    if (!p.active) continue;
    p.prev = { ...p.pos };
    const next = add(p.pos, mul(p.velocity, STEP));
    let wallT = Infinity;
    for (const w of r.arena.walls) {
      const t = segmentRect(p.pos, next, w);
      if (t !== null && t < wallT) wallT = t;
    }
    let impactT = wallT,
      hitEnemy: Enemy | null = null;
    if (p.owner === "player") {
      for (const e of r.enemies) {
        if (!e.spawned || e.phase === "disabled") continue;
        const t = segmentCircle(p.pos, next, e.pos, 0.55);
        if (t !== null && t < impactT) {
          impactT = t;
          hitEnemy = e;
        }
      }
    } else {
      const t = segmentCircle(p.pos, next, r.rig.pos, r.rig.radius);
      if (t !== null && t < wallT) {
        damage(r, p.damage, "Nailer rivet");
        spawnSparks(r, p.pos, 5, 4);
        release(r.pools.projectiles, p);
        continue;
      }
    }
    if (hitEnemy) {
      if (p.splash) {
        splashAt(r, p.pos, p.damage, p.splash);
      } else {
        const e = hitEnemy;
        e.hp = Math.max(0, e.hp - p.damage);
        spawnSparks(r, p.pos, 6, 5);
        spawnExplosion(r, p.pos, 0, 0.5);
        emit(r, "hit", undefined, { enemyId: e.id, damage: p.damage });
        if (e.hp <= 0) killEnemy(r, e);
      }
      release(r.pools.projectiles, p);
      continue;
    }
    if (wallT !== Infinity) {
      if (p.owner === "player" && p.splash) splashAt(r, p.pos, p.damage, p.splash);
      else spawnSparks(r, p.pos, 4, 4);
      release(r.pools.projectiles, p);
      continue;
    }
    p.pos = next;
    p.life -= STEP;
    if (p.life <= 0) release(r.pools.projectiles, p);
  }
}
function updateEffects(r: RunState): void {
  for (const s of r.pools.sparks.items) {
    if (!s.active) continue;
    s.pos = add(s.pos, mul(s.velocity, STEP));
    s.velocity = mul(s.velocity, 0.9);
    s.life -= STEP;
    if (s.life <= 0) release(r.pools.sparks, s);
  }
  for (const c of r.pools.casings.items) {
    if (!c.active) continue;
    c.prev = { ...c.pos };
    c.pos = add(c.pos, mul(c.velocity, STEP));
    c.velocity = mul(c.velocity, 0.86);
    c.angle += 6 * STEP;
    c.life -= STEP;
    if (c.life <= 0) release(r.pools.casings, c);
  }
  for (const x of r.pools.explosions.items) {
    if (!x.active) continue;
    x.life -= STEP;
    if (x.life <= 0) release(r.pools.explosions, x);
  }
}
function updatePickups(r: RunState): void {
  for (const p of r.pools.pickups.items) {
    if (!p.active) continue;
    p.bob += STEP * 3;
    if (dist(p.pos, r.rig.pos) <= PICKUP_RANGE) {
      if (p.kind === "scrap") {
        r.scrapCollected += p.value;
        emit(r, "pickup", `+${p.value} scrap`, { kind: "scrap" });
      } else {
        r.componentCollected += p.value;
        emit(r, "pickup", "Component secured", { kind: "component" });
      }
      spawnSparks(r, p.pos, 5, 3);
      release(r.pools.pickups, p);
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
  r.cooldowns.primary = Math.max(0, r.cooldowns.primary - STEP);
  r.cooldowns.gadget = Math.max(0, r.cooldowns.gadget - STEP);
  r.empFlash = Math.max(0, r.empFlash - STEP);
  r.barrierTime = Math.max(0, r.barrierTime - STEP);
  r.inputAssist = !!input.assist;
  r.inputAim = input.aim ? { ...input.aim } : null;
  if (input.interact) interact(r);
  if (input.gadget && r.cooldowns.gadget <= 0) useGadget(r);
  if (input.fire && r.cooldowns.primary <= 0) firePlayer(r);
  moveRig(r, input);
  updateEnemies(r);
  updateProjectiles(r);
  updateEffects(r);
  updatePickups(r);
  updateSurvival(r);
  updateObjective(r);
  if (r.objective.done && inGate(r)) r.gateSeated = true;
  if (r.phase === "charging") {
    if (
      !inGate(r) ||
      (r.mode === "survival" && !r.objective.done && r.survival !== null)
    ) {
      r.extraction.progress = 0;
      r.extraction.interrupts++;
      r.phase = r.objective.done ? "gate_ready" : "active";
      emit(r, "extraction-cancel", "Extraction cancelled — you left the ring.");
    } else {
      r.extraction.progress += STEP;
      if (r.extraction.progress >= 3 - 1e-8) {
        r.extraction.progress = 3;
        r.phase = "receiptPending";
        emit(r, "extraction-complete", "Extraction complete. Banking the haul.");
      }
    }
  }
  if (oldPhase !== r.phase && r.phase === "gate_ready")
    emit(r, "gate-state", "Gate ready.");
}
export function campaignScore(r: RunState): number {
  return (
    100 * r.machinesDisabled +
    5 * r.scrapCollected +
    30 * r.componentCollected +
    Math.floor(r.activeSeconds / 5)
  );
}
export function checkpointState(r: RunState): unknown {
  const clone = structuredClone(r);
  clone.events = [];
  clearPool(clone.pools.projectiles);
  clearPool(clone.pools.sparks);
  clearPool(clone.pools.casings);
  clearPool(clone.pools.explosions);
  clearPool(clone.pools.pickups);
  clone.rig.prev = { ...clone.rig.pos };
  clone.rig.prevAngle = clone.rig.angle;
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
    !s.rig ||
    !s.loadout ||
    !s.pools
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
    pools: base.pools,
  };
  restored.rig.prev = { ...restored.rig.pos };
  restored.rig.prevAngle = restored.rig.angle;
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
