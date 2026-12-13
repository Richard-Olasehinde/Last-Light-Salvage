import type { Rect, Vec } from "./geometry";
export interface BatterySeed {
  id: string;
  pos: Vec;
  optional: boolean;
  available: boolean;
}
export interface SpawnSeed {
  id: string;
  pos: Vec;
  at: number;
  type: "sweeper";
}
export interface SocketSeed {
  id: string;
  pos: Vec;
  label: string;
}
export interface Arena {
  width: number;
  height: number;
  walls: Rect[];
  start: Vec;
  gate: { id: string; label: string; pos: Vec; radius: number };
  batteries: BatterySeed[];
  spawns: SpawnSeed[];
  sockets: SocketSeed[];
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
export const arenas: Record<string, Arena> = {
  LL01: {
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
    ],
    batteries: [
      {
        id: "LL01-B01",
        pos: { x: 13, y: 15 },
        optional: false,
        available: false,
      },
      {
        id: "LL01-B02",
        pos: { x: 13, y: 8 },
        optional: true,
        available: false,
      },
    ],
    spawns: [
      { id: "LL01-M01", pos: { x: 16, y: 19 }, at: 0.6, type: "sweeper" },
    ],
    sockets: [],
    routes: [
      {
        id: "wide",
        label: "WIDE BYPASS",
        kind: "wide",
        points: [
          { x: 15, y: 15 },
          { x: 18, y: 15 },
          { x: 18, y: 2.5 },
          { x: 29, y: 2.5 },
          { x: 29, y: 11.5 },
          { x: 34, y: 11.5 },
        ],
      },
      {
        id: "short",
        label: "SERVICE GAP",
        kind: "short",
        points: [
          { x: 15, y: 15 },
          { x: 20, y: 15 },
          { x: 20, y: 13.2 },
          { x: 24, y: 13.2 },
          { x: 25, y: 11.4 },
          { x: 29, y: 11.4 },
          { x: 34, y: 11.5 },
        ],
      },
    ],
  },
  LL02: {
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
    ],
    batteries: [
      {
        id: "LL02-B01",
        pos: { x: 10, y: 15 },
        optional: false,
        available: true,
      },
      {
        id: "LL02-B02",
        pos: { x: 30, y: 9 },
        optional: false,
        available: true,
      },
      { id: "LL02-B03", pos: { x: 13, y: 7 }, optional: true, available: true },
    ],
    spawns: [
      { id: "LL02-M01", pos: { x: 13, y: 20 }, at: 0.6, type: "sweeper" },
      { id: "LL02-M02", pos: { x: 30, y: 13 }, at: 2, type: "sweeper" },
    ],
    sockets: [
      { id: "socket-north", pos: { x: 13, y: 10 }, label: "SOCKET 01" },
      { id: "socket-south", pos: { x: 30, y: 17 }, label: "SOCKET 02" },
    ],
    routes: [
      {
        id: "wide",
        label: "WIDE BYPASS",
        kind: "wide",
        points: [
          { x: 10, y: 15 },
          { x: 16, y: 15 },
          { x: 16, y: 2.5 },
          { x: 29, y: 2.5 },
          { x: 35, y: 6 },
        ],
      },
      {
        id: "short",
        label: "SERVICE GAP",
        kind: "short",
        points: [
          { x: 10, y: 15 },
          { x: 17, y: 15 },
          { x: 17, y: 12.2 },
          { x: 22, y: 12.2 },
          { x: 22, y: 9.3 },
          { x: 29, y: 9.3 },
          { x: 35, y: 6 },
        ],
      },
    ],
  },
};
export function arenaFor(id: string): Arena {
  const arena = arenas[id];
  if (!arena) throw new Error(`No implemented arena for ${id}`);
  return structuredClone(arena);
}
