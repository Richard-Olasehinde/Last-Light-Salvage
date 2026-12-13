import { describe, expect, it } from "vitest";
import { FixedClock } from "../../src/sim/clock";
import { createRun, step } from "../../src/sim/simulation";
import { defaultLoadout } from "../../src/game/save";

describe("fixed clock", () => {
  it("produces equal simulation ticks at 30, 60, 120, 144 and 165 render Hz", () => {
    const results = [];
    for (const fps of [30, 60, 120, 144, 165]) {
      const clock = new FixedClock(),
        run = createRun("LL01", defaultLoadout(), 73129, "clock");
      let ticks = 0;
      for (let i = 0; i < fps * 3; i++) {
        const out = clock.advance(1 / fps, () => {
          step(run, { x: 1, y: 0 });
          ticks++;
        });
        expect(out.ticks).toBeLessThanOrEqual(4);
      }
      results.push({ ticks, pos: run.rig.pos });
    }
    expect(results.every((r) => r.ticks === 180)).toBe(true);
    for (const r of results) expect(r.pos).toEqual(results[0].pos);
  });
  it("caps catch-up at four ticks and never adds hidden elapsed time", () => {
    const clock = new FixedClock();
    let ticks = 0;
    expect(
      clock.advance(10, () => {
        ticks++;
      }).ticks,
    ).toBe(4);
    expect(ticks).toBe(4);
    expect(clock.accumulator).toBeLessThanOrEqual(1 / 60);
  });
});
