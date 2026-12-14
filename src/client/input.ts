import { clamp, normalize, type Vec } from "../sim/geometry";
import type { Input } from "../sim/simulation";

/**
 * Twin-stick style input: WASD/arrows move, the pointer aims, left click
 * fires, Space dashes, Q/F fires the gadget, E interacts, P pauses.
 * Touch is a true twin-stick: the left half of the canvas drives a
 * floating movement stick while the right half aims and fires — the two
 * pointers track independently, so pulling the trigger never cancels the
 * joystick (and vice versa). Escape is deliberately NEVER bound — the
 * browser keeps it for fullscreen exit (docs/06 pre-submission gate).
 * All pointer holds clear on pointercancel / lostpointercapture / blur.
 */
export class InputAdapter {
  private keys = new Set<string>();
  private vector: Vec = { x: 0, y: 0 };
  private dash = false;
  private interact = false;
  private gadget = false;
  private fire = false;
  private aimWorld: Vec | null = null;
  private active = false;
  private movePointer: number | null = null;
  private aimPointer: number | null = null;
  private origin: Vec = { x: 0, y: 0 };
  private stick: HTMLElement | null;
  private knob: HTMLElement | null;
  constructor(
    private canvas: HTMLCanvasElement,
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
    canvas.addEventListener("pointercancel", this.pointerUp);
    canvas.addEventListener("lostpointercapture", this.pointerUp);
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
        "f",
        "p",
      ].includes(key)
    ) {
      if (e.target instanceof HTMLButtonElement && key === " ") return;
      e.preventDefault();
    }
    if (key === "p") {
      if (!e.repeat) this.onPause();
      return;
    }
    if (key === "e" && !e.repeat) this.interact = true;
    if ((key === "q" || key === "f") && !e.repeat) this.gadget = true;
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
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic test pointers have no capture target */
    }
    if (e.pointerType === "mouse") {
      if (e.button === 0) {
        this.aimPointer = e.pointerId;
        this.aimWorld = this.toWorld(x, y);
        this.fire = true;
      }
      return;
    }
    if (x < rect.width * 0.5) {
      // Movement finger: floating stick wherever it lands.
      if (this.movePointer !== null && this.movePointer !== e.pointerId)
        this.hideStick();
      this.movePointer = e.pointerId;
      this.origin = { x, y };
      if (this.stick) {
        this.stick.hidden = false;
        this.stick.style.left = `${x}px`;
        this.stick.style.top = `${y}px`;
      }
      this.updateStick(x, y);
    } else {
      // Fire finger: aim where it touches, shoot while it is held.
      this.aimPointer = e.pointerId;
      this.aimWorld = this.toWorld(x, y);
      this.fire = true;
    }
  };
  private pointerMove = (e: PointerEvent): void => {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    if (e.pointerType === "mouse") {
      this.aimWorld = this.toWorld(x, y);
      return;
    }
    if (this.movePointer === e.pointerId) this.updateStick(x, y);
    else if (this.aimPointer === e.pointerId) this.aimWorld = this.toWorld(x, y);
  };
  private pointerUp = (e: PointerEvent): void => {
    if (this.movePointer === e.pointerId) {
      this.movePointer = null;
      this.vector = { x: 0, y: 0 };
      this.hideStick();
    }
    if (this.aimPointer === e.pointerId) {
      this.aimPointer = null;
      this.fire = false;
    }
  };
  private hideStick(): void {
    if (this.stick) this.stick.hidden = true;
    if (this.knob) this.knob.style.transform = "translate(-50%,-50%)";
  }
  private updateStick(x: number, y: number): void {
    const dx = x - this.origin.x,
      dy = y - this.origin.y;
    const d = Math.hypot(dx, dy);
    const magnitude = d < 48 * 0.12 ? 0 : clamp(d / 48, 0, 1);
    this.vector =
      d > 0
        ? { x: (dx / d) * magnitude, y: (dy / d) * magnitude }
        : { x: 0, y: 0 };
    if (this.knob)
      this.knob.style.transform = `translate(-50%,-50%) translate(${(dx / d) * 48 * magnitude || 0}px, ${(dy / d) * 48 * magnitude || 0}px)`;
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
      aim: this.aimWorld ?? undefined,
      fire: this.fire,
      dash: this.dash,
      interact: this.interact,
      gadget: this.gadget,
    };
    this.dash = false;
    this.interact = false;
    this.gadget = false;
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
    if (!driving && this.movePointer === null) this.vector = { x: 0, y: 0 };
    return input;
  }
  action(action: "dash" | "interact" | "gadget"): void {
    if (!this.active) return;
    if (action === "dash") this.dash = true;
    else if (action === "interact") this.interact = true;
    else this.gadget = true;
  }
  clear = (): void => {
    this.keys.clear();
    this.vector = { x: 0, y: 0 };
    this.dash = false;
    this.interact = false;
    this.gadget = false;
    this.fire = false;
    this.movePointer = null;
    this.aimPointer = null;
    this.hideStick();
  };
  destroy(): void {
    this.clear();
    window.removeEventListener("keydown", this.keyDown);
    window.removeEventListener("keyup", this.keyUp);
    window.removeEventListener("blur", this.clear);
    this.canvas.removeEventListener("pointerdown", this.pointerDown);
    this.canvas.removeEventListener("pointermove", this.pointerMove);
    this.canvas.removeEventListener("pointerup", this.pointerUp);
    this.canvas.removeEventListener("pointercancel", this.pointerUp);
    this.canvas.removeEventListener("lostpointercapture", this.pointerUp);
  }
}
