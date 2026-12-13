import { STEP } from "./simulation";

export class FixedClock {
  accumulator = 0;
  advance(
    elapsed: number,
    callback: () => boolean | void,
  ): { ticks: number; alpha: number } {
    this.accumulator += Math.min(0.25, Math.max(0, elapsed));
    let ticks = 0;
    while (this.accumulator >= STEP - 1e-10 && ticks < 4) {
      this.accumulator = Math.max(0, this.accumulator - STEP);
      ticks++;
      if (callback() === false) break;
    }
    if (ticks === 4) this.accumulator = Math.min(this.accumulator, STEP);
    return { ticks, alpha: this.accumulator / STEP };
  }
  reset(): void {
    this.accumulator = 0;
  }
}
