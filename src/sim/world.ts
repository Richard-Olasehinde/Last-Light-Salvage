import type { Rect, Vec } from "./geometry";

export type EnemyType = "sweeper" | "riveter";
export interface SpawnSeed {
  id: string;
  pos: Vec;
  at: number;
  type: EnemyType;
  /** Elite / warden override. */
  hp?: number;
  elite?: boolean;
}
export interface Arena {
  width: number;
  height: number;
  walls: Rect[];
  start: Vec;
  gate: { id: string; label: string; pos: Vec; radius: number };
  spawns: SpawnSeed[];
  routes: {
    id: string;
    label: string;
    points: Vec[];
    kind: "wide" | "short";
  }[];
}
const wall = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
): Rect => ({ id, x, y, w, h });
const route = (
  id: string,
  label: string,
  kind: "wide" | "short",
  points: Vec[],
): Arena["routes"][number] => ({ id, label, kind, points });

export const arenas: Record<string, Arena> = {
  LB01: {
    width: 42,
    height: 28,
    start: { x: 8, y: 19 },
    gate: {
      id: "gate-a",
      label: "GATE A",
      pos: { x: 34, y: 11.5 },
      radius: 2.25,
    },
    walls: [
      wall("partition-left-top", 22, 4, 1.1, 8),
      wall("partition-left-bottom", 22, 14.4, 1.1, 9.6),
      wall("partition-right-top", 26, 4, 1.1, 6.2),
      wall("partition-right-bottom", 26, 12.6, 1.1, 11.4),
      wall("dogleg", 24, 14.4, 0.8, 2.2),
      wall("pocket-divider", 9, 5, 1, 3),
      wall("cover-west", 13.6, 11.4, 2.6, 1.1),
      wall("crate-north", 15, 6.2, 1.6, 1.6),
      wall("crate-east", 28.4, 9.4, 1.5, 1.5),
      wall("cover-south", 30.6, 17.2, 2.4, 1.2),
    ],
    spawns: [
      { id: "LB01-M01", pos: { x: 16.5, y: 19 }, at: 0.6, type: "sweeper" },
      { id: "LB01-M02", pos: { x: 30, y: 13.4 }, at: 2, type: "sweeper" },
      { id: "LB01-M03", pos: { x: 30.5, y: 6.6 }, at: 3.4, type: "riveter" },
    ],
    routes: [
      route("wide", "WIDE FLANK", "wide", [
        { x: 15, y: 15 },
        { x: 18, y: 15 },
        { x: 18, y: 2.5 },
        { x: 29, y: 2.5 },
        { x: 29, y: 11.5 },
        { x: 34, y: 11.5 },
      ]),
      route("short", "BREACH LANE", "short", [
        { x: 15, y: 15 },
        { x: 20, y: 15 },
        { x: 20, y: 13.2 },
        { x: 24, y: 13.2 },
        { x: 25, y: 11.4 },
        { x: 29, y: 11.4 },
        { x: 34, y: 11.5 },
      ]),
    ],
  },
  LB02: {
    width: 42,
    height: 28,
    start: { x: 7, y: 21 },
    gate: {
      id: "gate-b",
      label: "SIDE GATE B",
      pos: { x: 35, y: 6 },
      radius: 2.25,
    },
    walls: [
      wall("lock-left-top", 19, 4, 1.1, 7),
      wall("lock-left-bottom", 19, 13.5, 1.1, 10.5),
      wall("lock-right-top", 24, 4, 1.1, 4),
      wall("lock-right-bottom", 24, 10.5, 1.1, 13.5),
      wall("pocket-divider", 9, 5, 1, 3),
      wall("cover-west", 14.4, 13.2, 2.4, 1.1),
      wall("crate-north", 27.6, 6.8, 1.6, 1.6),
      wall("cover-south", 30.4, 16.6, 2.2, 1.2),
    ],
    spawns: [
      { id: "LB02-M01", pos: { x: 13, y: 20 }, at: 0.6, type: "sweeper" },
      { id: "LB02-M02", pos: { x: 30, y: 13 }, at: 1.8, type: "sweeper" },
      { id: "LB02-M03", pos: { x: 22.5, y: 6.4 }, at: 3, type: "riveter" },
      { id: "LB02-M04", pos: { x: 33, y: 19.4 }, at: 4.2, type: "riveter" },
    ],
    routes: [
      route("wide", "WIDE FLANK", "wide", [
        { x: 10, y: 15 },
        { x: 16, y: 15 },
        { x: 16, y: 2.5 },
        { x: 29, y: 2.5 },
        { x: 35, y: 6 },
      ]),
      route("short", "BREACH LANE", "short", [
        { x: 10, y: 15 },
        { x: 17, y: 15 },
        { x: 17, y: 12.2 },
        { x: 22, y: 12.2 },
        { x: 22, y: 9.3 },
        { x: 29, y: 9.3 },
        { x: 35, y: 6 },
      ]),
    ],
  },
  LB03: {
    width: 42,
    height: 28,
    start: { x: 6, y: 21 },
    gate: { id: "gate-a", label: "GATE A", pos: { x: 35, y: 14 }, radius: 2.25 },
    walls: [
      wall("press-center", 18.5, 9.5, 5, 8),
      wall("rail-left", 10, 4, 1.1, 9),
      wall("rail-right", 31, 15.5, 1.1, 9),
      wall("crate-a", 13, 17, 1.6, 1.6),
      wall("crate-b", 28, 6.5, 1.6, 1.6),
      wall("dogleg", 23, 4, 0.9, 3),
      wall("cover-south", 24, 21.5, 2.6, 1.2),
    ],
    spawns: [
      { id: "LB03-M01", pos: { x: 13, y: 8 }, at: 0.6, type: "sweeper" },
      { id: "LB03-M02", pos: { x: 27, y: 20 }, at: 1.8, type: "sweeper" },
      { id: "LB03-M03", pos: { x: 34, y: 6 }, at: 3, type: "riveter" },
      {
        id: "LB03-W",
        pos: { x: 24, y: 20.5 },
        at: 4.6,
        type: "sweeper",
        hp: 110,
        elite: true,
      },
    ],
    routes: [],
  },
  LB04: {
    width: 42,
    height: 28,
    start: { x: 5, y: 23 },
    gate: { id: "gate-u", label: "UPPER GATE", pos: { x: 37, y: 4 }, radius: 2.25 },
    walls: [
      wall("channel-a1", 7, 9.5, 12, 1.2),
      wall("channel-a2", 24.5, 9.5, 11, 1.2),
      wall("channel-b1", 11, 18, 13, 1.2),
      wall("channel-b2", 30, 18, 7, 1.2),
      wall("pillar", 17, 4.5, 1.6, 1.6),
      wall("crate", 27, 13.4, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB04-M01", pos: { x: 13, y: 14 }, at: 0.6, type: "sweeper" },
      { id: "LB04-M02", pos: { x: 27, y: 6 }, at: 1.6, type: "sweeper" },
      { id: "LB04-M03", pos: { x: 33, y: 13.5 }, at: 2.8, type: "riveter" },
      { id: "LB04-M04", pos: { x: 15.5, y: 4 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB05: {
    width: 42,
    height: 28,
    start: { x: 5, y: 24 },
    gate: { id: "gate-n", label: "NORTH GATE", pos: { x: 37, y: 4.5 }, radius: 2.25 },
    walls: [
      wall("lock1-t", 11, 5, 8, 1.1),
      wall("lock1-b", 11, 12.5, 8, 1.1),
      wall("lock1-l", 11, 5, 1.1, 8.6),
      wall("lock2-t", 23, 14.5, 8, 1.1),
      wall("lock2-b", 23, 22, 8, 1.1),
      wall("lock2-r", 30.9, 14.5, 1.1, 8.6),
      wall("post", 21, 9, 1.4, 1.4),
      wall("crate", 33, 19, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB05-M01", pos: { x: 15, y: 9 }, at: 0.6, type: "sweeper" },
      { id: "LB05-M02", pos: { x: 27, y: 18.5 }, at: 1.8, type: "sweeper" },
      { id: "LB05-M03", pos: { x: 34.5, y: 9 }, at: 3, type: "riveter" },
      { id: "LB05-M04", pos: { x: 8, y: 14.5 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB06: {
    width: 42,
    height: 28,
    start: { x: 5, y: 23 },
    gate: { id: "gate-d", label: "UPPER DOCK", pos: { x: 37, y: 4 }, radius: 2.25 },
    walls: [
      wall("flood-step1", 13, 14, 1.3, 12),
      wall("flood-step2", 19, 9, 1.3, 13),
      wall("flood-step3", 25, 4, 1.3, 12),
      wall("crate", 9, 6, 1.6, 1.6),
      wall("perch", 31, 7.5, 2, 1.2),
      wall("cover", 30, 21, 2.4, 1.2),
    ],
    spawns: [
      { id: "LB06-M01", pos: { x: 11, y: 18 }, at: 0.6, type: "sweeper" },
      { id: "LB06-M02", pos: { x: 22, y: 16 }, at: 1.8, type: "sweeper" },
      { id: "LB06-M03", pos: { x: 29, y: 19 }, at: 3, type: "riveter" },
      { id: "LB06-M04", pos: { x: 34, y: 6 }, at: 4, type: "riveter" },
      {
        id: "LB06-W",
        pos: { x: 17, y: 7 },
        at: 5.4,
        type: "sweeper",
        hp: 115,
        elite: true,
      },
    ],
    routes: [],
  },
  LB07: {
    width: 42,
    height: 28,
    start: { x: 5, y: 21 },
    gate: { id: "gate-r", label: "RELAY GATE", pos: { x: 37, y: 13 }, radius: 2.25 },
    walls: [
      wall("antenna1", 11, 7, 2.2, 2.2),
      wall("antenna2", 19.5, 13, 2.2, 2.2),
      wall("antenna3", 28, 7, 2.2, 2.2),
      wall("low1", 9, 17, 4, 1.1),
      wall("low2", 30, 18, 4, 1.1),
      wall("cabinet", 24, 21, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB07-M01", pos: { x: 14.5, y: 11 }, at: 0.6, type: "sweeper" },
      { id: "LB07-M02", pos: { x: 25, y: 16.5 }, at: 1.8, type: "sweeper" },
      { id: "LB07-M03", pos: { x: 33, y: 5 }, at: 3, type: "riveter" },
      { id: "LB07-M04", pos: { x: 16, y: 4 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB08: {
    width: 42,
    height: 28,
    start: { x: 5, y: 24 },
    gate: { id: "gate-e", label: "EAST GATE", pos: { x: 37, y: 4 }, radius: 2.25 },
    walls: [
      wall("div-t", 20, 3, 1.2, 8),
      wall("div-b", 20, 14.5, 1.2, 10.5),
      wall("post-left", 8, 6, 1.2, 7),
      wall("post-right", 31, 16, 1.2, 7),
      wall("crate-l", 13, 19, 1.6, 1.6),
      wall("crate-r", 28, 8, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB08-M01", pos: { x: 12, y: 10 }, at: 0.6, type: "sweeper" },
      { id: "LB08-M02", pos: { x: 14, y: 19.5 }, at: 1.8, type: "riveter" },
      { id: "LB08-M03", pos: { x: 28, y: 8 }, at: 3, type: "sweeper" },
      { id: "LB08-M04", pos: { x: 30, y: 21 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB09: {
    width: 42,
    height: 28,
    start: { x: 4, y: 24 },
    gate: { id: "gate-a", label: "GATE A", pos: { x: 38, y: 4 }, radius: 2.25 },
    walls: [
      wall("ring-tl", 16, 9, 2.4, 2.4),
      wall("ring-tr", 24.6, 9, 2.4, 2.4),
      wall("ring-bl", 16, 17.5, 2.4, 2.4),
      wall("ring-br", 24.6, 17.5, 2.4, 2.4),
      wall("core", 20.4, 13.2, 2.2, 2.2),
      wall("outer-l", 9, 14, 1.2, 5),
      wall("outer-r", 32, 6, 1.2, 5),
    ],
    spawns: [
      { id: "LB09-M01", pos: { x: 12, y: 7 }, at: 0.6, type: "sweeper" },
      { id: "LB09-M02", pos: { x: 29, y: 20 }, at: 1.8, type: "sweeper" },
      { id: "LB09-M03", pos: { x: 35, y: 10 }, at: 3, type: "riveter" },
      { id: "LB09-M04", pos: { x: 10, y: 20 }, at: 4, type: "riveter" },
      {
        id: "LB09-W",
        pos: { x: 21, y: 7.5 },
        at: 5.2,
        type: "sweeper",
        hp: 115,
        elite: true,
      },
    ],
    routes: [],
  },
  LB10: {
    width: 42,
    height: 28,
    start: { x: 5, y: 14 },
    gate: { id: "gate-y", label: "YARD GATE", pos: { x: 37, y: 14 }, radius: 2.25 },
    walls: [
      wall("fence-a", 18, 3, 1.1, 6.5),
      wall("fence-b", 18, 12, 1.1, 5.5),
      wall("fence-c", 18, 20.5, 1.1, 4.5),
      wall("ash1", 10, 7, 2, 2),
      wall("ash2", 27, 19, 2.4, 1.4),
      wall("ash3", 31, 6, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB10-M01", pos: { x: 12, y: 18 }, at: 0.6, type: "sweeper" },
      { id: "LB10-M02", pos: { x: 25, y: 10 }, at: 1.6, type: "sweeper" },
      { id: "LB10-M03", pos: { x: 34, y: 17 }, at: 2.8, type: "riveter" },
      { id: "LB10-M04", pos: { x: 24, y: 4 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB11: {
    width: 42,
    height: 28,
    start: { x: 4, y: 24 },
    gate: { id: "gate-e", label: "EAST GATE", pos: { x: 38, y: 4 }, radius: 2.25 },
    walls: [
      wall("rail-1", 6, 7, 24, 1),
      wall("rail-2", 12, 13.5, 24, 1),
      wall("rail-3", 6, 20, 22, 1),
      wall("buffer", 33, 19, 1.6, 1.6),
      wall("cabinet", 28, 3.5, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB11-M01", pos: { x: 16, y: 10 }, at: 0.6, type: "sweeper" },
      { id: "LB11-M02", pos: { x: 26, y: 17 }, at: 1.8, type: "sweeper" },
      { id: "LB11-M03", pos: { x: 34, y: 9 }, at: 3, type: "riveter" },
      { id: "LB11-M04", pos: { x: 9, y: 4 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB12: {
    width: 42,
    height: 28,
    start: { x: 5, y: 23 },
    gate: { id: "gate-a", label: "GATE A", pos: { x: 37, y: 5 }, radius: 2.25 },
    walls: [
      wall("boiler", 18.5, 10.5, 5.5, 7),
      wall("pipe-t", 12, 4, 1.2, 6),
      wall("pipe-b", 12, 18, 1.2, 6),
      wall("stack", 29, 15, 2, 2),
      wall("vent", 30, 7, 1.6, 1.6),
      wall("crate", 24, 21.5, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB12-M01", pos: { x: 15, y: 12 }, at: 0.6, type: "sweeper" },
      { id: "LB12-M02", pos: { x: 27, y: 20 }, at: 1.8, type: "sweeper" },
      { id: "LB12-M03", pos: { x: 34.5, y: 11 }, at: 3, type: "riveter" },
      { id: "LB12-M04", pos: { x: 24, y: 5 }, at: 4, type: "riveter" },
      {
        id: "LB12-W",
        pos: { x: 16, y: 20 },
        at: 5.4,
        type: "sweeper",
        hp: 115,
        elite: true,
      },
    ],
    routes: [],
  },
  LB13: {
    width: 42,
    height: 28,
    start: { x: 4, y: 14 },
    gate: { id: "gate-w", label: "WEST GATE", pos: { x: 38, y: 14 }, radius: 2.25 },
    walls: [
      wall("block1", 9, 5.5, 3.2, 3.2),
      wall("block2", 29.5, 5.5, 3.2, 3.2),
      wall("block3", 9, 19, 3.2, 3.2),
      wall("block4", 29.5, 19, 3.2, 3.2),
      wall("switch", 19.8, 12.4, 2.4, 3.2),
      wall("curb", 20, 4, 4, 1.1),
    ],
    spawns: [
      { id: "LB13-M01", pos: { x: 15, y: 8 }, at: 0.6, type: "sweeper" },
      { id: "LB13-M02", pos: { x: 27, y: 20 }, at: 1.8, type: "sweeper" },
      { id: "LB13-M03", pos: { x: 25, y: 5.5 }, at: 3, type: "riveter" },
      { id: "LB13-M04", pos: { x: 17, y: 21 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB14: {
    width: 42,
    height: 28,
    start: { x: 5, y: 23 },
    gate: { id: "gate-n", label: "NORTH GATE", pos: { x: 37, y: 4 }, radius: 2.25 },
    walls: [
      wall("tower1", 13, 7, 3.6, 5.4),
      wall("tower2", 24.5, 15, 3.6, 5.4),
      wall("link", 18.5, 11.5, 4, 1.1),
      wall("crate", 31, 20, 1.6, 1.6),
      wall("cabinet", 9, 17, 1.6, 1.6),
    ],
    spawns: [
      { id: "LB14-M01", pos: { x: 19, y: 6 }, at: 0.6, type: "sweeper" },
      { id: "LB14-M02", pos: { x: 30, y: 10 }, at: 1.8, type: "sweeper" },
      { id: "LB14-M03", pos: { x: 10, y: 17.5 }, at: 3, type: "riveter" },
      { id: "LB14-M04", pos: { x: 28, y: 23 }, at: 4, type: "riveter" },
    ],
    routes: [],
  },
  LB15: {
    width: 42,
    height: 28,
    start: { x: 4, y: 24 },
    gate: { id: "gate-net", label: "NETWORK RELIGHT", pos: { x: 38, y: 5 }, radius: 2.4 },
    walls: [
      wall("stair1", 8, 16, 1.2, 9),
      wall("stair2", 14, 11, 1.2, 10),
      wall("stair3", 20, 6, 1.2, 10),
      wall("pillar-a", 27, 14, 2.6, 2.6),
      wall("pillar-b", 33, 17, 2, 2),
      wall("top-block", 28, 4, 4, 1.2),
      wall("plaza-crate", 11, 5, 1.8, 1.8),
    ],
    spawns: [
      { id: "LB15-M01", pos: { x: 11, y: 7.5 }, at: 0.6, type: "sweeper" },
      { id: "LB15-M02", pos: { x: 17, y: 22 }, at: 1.6, type: "sweeper" },
      { id: "LB15-M03", pos: { x: 25.5, y: 9 }, at: 2.6, type: "sweeper" },
      { id: "LB15-M04", pos: { x: 34, y: 12 }, at: 3.6, type: "riveter" },
      { id: "LB15-M05", pos: { x: 30, y: 22.5 }, at: 4.6, type: "riveter" },
      {
        id: "LB15-W",
        pos: { x: 24, y: 18 },
        at: 5.8,
        type: "sweeper",
        hp: 130,
        elite: true,
      },
    ],
    routes: [],
  },
};
export function arenaFor(id: string): Arena {
  const arena = arenas[id];
  if (!arena) throw new Error(`No implemented arena for ${id}`);
  return structuredClone(arena);
}
