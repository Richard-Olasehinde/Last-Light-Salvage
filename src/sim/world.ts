import type { Rect, Vec } from "./geometry";

export type EnemyType = "sweeper" | "riveter";
export interface SpawnSeed {
  id: string;
  pos: Vec;
  at: number;
  type: EnemyType;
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
      {
        id: "wide",
        label: "WIDE FLANK",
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
        label: "BREACH LANE",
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
      {
        id: "wide",
        label: "WIDE FLANK",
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
        label: "BREACH LANE",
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
