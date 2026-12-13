import { clamp, length, normalize, type Vec } from "../sim/geometry";
import type { Input } from "../sim/simulation";

export class InputAdapter {
  private keys = new Set<string>();
  private vector: Vec = { x: 0, y: 0 };
  private dash = false;
  private interact = false;
  private drop = false;
  private cancel = false;
  private target: string | null | undefined;
  private active = false;
  private pointer: number | null = null;
  private origin: Vec = { x: 0, y: 0 };
  private mouse = false;
  private dropTimer: ReturnType<typeof setTimeout> | undefined;
  private stick: HTMLElement | null;
  private knob: HTMLElement | null;
  constructor(
    private canvas: HTMLCanvasElement,
    private getRig: () => Vec,
    private getTarget: (world: Vec) => string | null,
    private toWorld: (x: number, y: number) => Vec,
    private onPause: () => void,
  ) {
    this.stick = document.querySelector("#stick");
    this.knob = document.querySelector("#stick-knob");
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("blur", this.clear);
    canvas.addEventListener("pointerdown", this.pointerDown);
    canvas.addEventListener("pointermove", this.pointerMove);
    canvas.addEventListener("pointerup", this.pointerUp);
    canvas.addEventListener("pointercancel", this.pointerCancel);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  setActive(active: boolean): void {
    this.active = active;
    if (!active) this.clear();
  }
  private keyDown = (e: KeyboardEvent): void => {
    if (
      !this.active ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    )
      return;
    const key = e.key.toLowerCase();
    if (
      [
        "w",
        "a",
        "s",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " ",
        "e",
        "q",
        "p",
        "escape",
        "c",
      ].includes(key)
    ) {
      if (e.target instanceof HTMLButtonElement && key === " ") return;
      e.preventDefault();
    }
    if (key === "p" || key === "escape") {
      if (!e.repeat) this.onPause();
      return;
    }
    if (key === "c") {
      this.cancel = true;
      return;
    }
    if (key === "e" && !e.repeat) this.interact = true;
    if (key === "q" && !e.repeat) this.drop = true;
    if (key === " " && !e.repeat) this.dash = true;
    this.keys.add(key);
  };
  private keyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key.toLowerCase());
  };
  private pointerDown = (e: PointerEvent): void => {
    if (!this.active) return;
    this.canvas.focus({ preventScroll: true });
    const rect = this.canvas.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    this.pointer = e.pointerId;
    this.canvas.setPointerCapture(e.pointerId);
    if (e.pointerType === "mouse") {
      this.mouse = true;
      if (e.button === 2) {
        this.target = this.getTarget(this.toWorld(x, y));
        return;
      }
      this.updateMouse(x, y);
      return;
    }
    if (x < rect.width * 0.5) {
      this.origin = { x, y };
      if (this.stick) {
        this.stick.hidden = false;
        this.stick.style.left = `${x}px`;
        this.stick.style.top = `${y}px`;
      }
      this.updateStick(x, y);
    } else {
      this.target = this.getTarget(this.toWorld(x, y));
    }
  };
  private pointerMove = (e: PointerEvent): void => {
    if (!this.active || this.pointer !== e.pointerId) return;
    const rect = this.canvas.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    if (this.mouse && e.buttons === 1) this.updateMouse(x, y);
    else if (!this.mouse && this.stick && !this.stick.hidden)
      this.updateStick(x, y);
  };
  private pointerUp = (e: PointerEvent): void => {
    if (this.pointer !== e.pointerId) return;
    this.pointer = null;
    this.mouse = false;
    this.vector = { x: 0, y: 0 };
    if (this.stick) this.stick.hidden = true;
    if (this.knob) this.knob.style.transform = "translate(-50%,-50%)";
  };
  private pointerCancel = (): void => {
    this.clear();
  };
  private updateMouse(x: number, y: number): void {
    const world = this.toWorld(x, y),
      delta = { x: world.x - this.getRig().x, y: world.y - this.getRig().y };
    this.vector = length(delta) > 0.15 ? normalize(delta) : { x: 0, y: 0 };
  }
  private updateStick(x: number, y: number): void {
    const dx = x - this.origin.x,
      dy = y - this.origin.y,
      d = Math.hypot(dx, dy);
    const magnitude = d < 48 * 0.12 ? 0 : clamp(d / 48, 0, 1);
    this.vector =
      d > 0
        ? { x: (dx / d) * magnitude, y: (dy / d) * magnitude }
        : { x: 0, y: 0 };
    if (this.knob)
      this.knob.style.transform = `translate(-50%,-50%) translate(${(dx / d) * 48 * magnitude || 0}px,${(dy / d) * 48 * magnitude || 0}px)`;
  }
  take(): Input {
    let x = 0,
      y = 0;
    if (this.keys.has("w") || this.keys.has("arrowup")) y -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) y += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft")) x -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) x += 1;
    if (x || y) {
      const n = normalize({ x, y });
      this.vector = n;
    }
    const input: Input = {
      x: this.vector.x,
      y: this.vector.y,
      dash: this.dash,
      interact: this.interact,
      drop: this.drop,
      cancel: this.cancel,
      target: this.target,
    };
    this.dash = false;
    this.interact = false;
    this.drop = false;
    this.cancel = false;
    this.target = undefined;
    const driving = [
      "w",
      "a",
      "s",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
    ].some((key) => this.keys.has(key));
    if (!driving && !this.mouse && this.pointer === null)
      this.vector = { x: 0, y: 0 };
    return input;
  }
  action(action: "dash" | "interact" | "drop" | "cancel"): void {
    if (!this.active) return;
    if (action === "dash") this.dash = true;
    if (action === "interact") this.interact = true;
    if (action === "drop") this.drop = true;
    if (action === "cancel") this.cancel = true;
  }
  holdDrop(start: boolean): void {
    if (!this.active || !start) {
      if (this.dropTimer) clearTimeout(this.dropTimer);
      this.dropTimer = undefined;
      return;
    }
    if (this.dropTimer) clearTimeout(this.dropTimer);
    this.dropTimer = setTimeout(() => {
      this.drop = true;
      this.dropTimer = undefined;
    }, 180);
  }
  clear = (): void => {
    this.keys.clear();
    this.vector = { x: 0, y: 0 };
    this.dash = false;
    this.interact = false;
    this.drop = false;
    this.cancel = false;
    this.target = undefined;
    this.pointer = null;
    this.mouse = false;
    if (this.dropTimer) clearTimeout(this.dropTimer);
    this.dropTimer = undefined;
    if (this.stick) this.stick.hidden = true;
    if (this.knob) this.knob.style.transform = "translate(-50%,-50%)";
  };
  destroy(): void {
    this.clear();
    window.removeEventListener("keydown", this.keyDown);
    window.removeEventListener("keyup", this.keyUp);
    window.removeEventListener("blur", this.clear);
    this.canvas.removeEventListener("pointerdown", this.pointerDown);
    this.canvas.removeEventListener("pointermove", this.pointerMove);
    this.canvas.removeEventListener("pointerup", this.pointerUp);
    this.canvas.removeEventListener("pointercancel", this.pointerCancel);
  }
}
