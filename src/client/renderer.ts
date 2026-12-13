import { angleDelta, clamp, dist, lerpVec, type Vec } from "../sim/geometry";
import {
  REST_SLACK,
  cargoCount,
  inGate,
  type RunState,
} from "../sim/simulation";
import { asset, loadWorldAssets } from "./assets";

const colors = {
  bg: "#0b1218",
  grid: "#17242b",
  wall: "#18242b",
  wallEdge: "#40535b",
  muted: "#60757e",
  text: "#dce8e8",
  teal: "#69e3c3",
  amber: "#efb86d",
  danger: "#ff7b77",
  violet: "#b8a1f3",
};
export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private scale = 1;
  private camera: Vec = { x: 21, y: 14 };
  private observer: ResizeObserver;
  private floorPattern: CanvasPattern | null = null;
  private floorPatternSource: HTMLImageElement | null = null;
  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    loadWorldAssets();
  }
  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }
  focus(p: Vec): void {
    this.camera = { ...p };
  }
  destroy(): void {
    this.observer.disconnect();
  }
  world(x: number, y: number): Vec {
    return {
      x: (x - this.width / 2) / this.scale + this.camera.x,
      y: (y - this.height / 2) / this.scale + this.camera.y,
    };
  }
  screen(p: Vec): Vec {
    return {
      x: (p.x - this.camera.x) * this.scale + this.width / 2,
      y: (p.y - this.camera.y) * this.scale + this.height / 2,
    };
  }
  private updateCamera(r: RunState, dt: number, preview: boolean): void {
    if (preview) {
      this.scale =
        Math.min(this.width / r.arena.width, this.height / r.arena.height) *
        0.94;
      this.camera = { x: r.arena.width / 2, y: r.arena.height / 2 };
      return;
    }
    this.scale = Math.max(19, Math.min(31, this.width / 35, this.height / 19));
    let target = {
      x: r.rig.pos.x + r.rig.velocity.x * 0.22,
      y: r.rig.pos.y + r.rig.velocity.y * 0.22,
    };
    const maxLead = (this.width * 0.12) / this.scale;
    target.x = clamp(target.x, r.rig.pos.x - maxLead, r.rig.pos.x + maxLead);
    target.y = clamp(target.y, r.rig.pos.y - maxLead, r.rig.pos.y + maxLead);
    const tail = r.chain.at(-1);
    if (tail) {
      const b = r.batteries.find((x) => x.id === tail)!;
      const delta = { x: b.pos.x - r.rig.pos.x, y: b.pos.y - r.rig.pos.y };
      if (
        Math.abs(delta.x) > (this.width / this.scale) * 0.32 ||
        Math.abs(delta.y) > (this.height / this.scale) * 0.32
      )
        target = {
          x: r.rig.pos.x + delta.x * 0.25,
          y: r.rig.pos.y + delta.y * 0.25,
        };
    }
    target.x = clamp(
      target.x,
      this.width / this.scale / 2,
      r.arena.width - this.width / this.scale / 2,
    );
    target.y = clamp(
      target.y,
      this.height / this.scale / 2,
      r.arena.height - this.height / this.scale / 2,
    );
    if (this.width / this.scale > r.arena.width) target.x = r.arena.width / 2;
    if (this.height / this.scale > r.arena.height)
      target.y = r.arena.height / 2;
    const t = document.documentElement.classList.contains("reduced-motion")
      ? 1
      : 1 - Math.exp(-dt / 0.11);
    this.camera = lerpVec(this.camera, target, t);
  }
  draw(r: RunState, alpha: number, dt: number, preview = false): void {
    this.updateCamera(r, dt, preview);
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.width, this.height);
    c.fillStyle = colors.bg;
    c.fillRect(0, 0, this.width, this.height);
    c.save();
    c.translate(this.width / 2, this.height / 2);
    c.scale(this.scale, this.scale);
    c.translate(-this.camera.x, -this.camera.y);
    this.grid(r);
    this.routes(r);
    this.walls(r);
    this.sockets(r);
    this.gate(r);
    this.spawns(r);
    this.tethers(r, alpha);
    this.batteries(r, alpha);
    this.enemies(r, alpha);
    this.projectiles(r, alpha);
    this.rig(r, alpha);
    c.restore();
  }
  private grid(r: RunState): void {
    const c = this.ctx;
    const floor = asset("floor");
    if (floor) {
      if (this.floorPatternSource !== floor.im) {
        this.floorPattern = c.createPattern(floor.im, "repeat");
        this.floorPatternSource = floor.im;
        this.floorPattern?.setTransform(
          new DOMMatrix().scale(floor.w / floor.im.naturalWidth),
        );
      }
      if (this.floorPattern) {
        c.fillStyle = this.floorPattern;
        c.fillRect(0, 0, r.arena.width, r.arena.height);
      }
    } else {
      c.lineWidth = 0.025;
      c.strokeStyle = colors.grid;
      c.beginPath();
      for (let x = 0; x <= r.arena.width; x++) {
        c.moveTo(x, 0);
        c.lineTo(x, r.arena.height);
      }
      for (let y = 0; y <= r.arena.height; y++) {
        c.moveTo(0, y);
        c.lineTo(r.arena.width, y);
      }
      c.stroke();
      c.fillStyle = "#40565f";
      for (let x = 2; x < r.arena.width; x += 4)
        for (let y = 2; y < r.arena.height; y += 4)
          c.fillRect(x - 0.04, y - 0.04, 0.08, 0.08);
    }
    c.strokeStyle = "#34444b";
    c.lineWidth = 0.08;
    c.strokeRect(0.6, 0.6, r.arena.width - 1.2, r.arena.height - 1.2);
  }
  private routes(r: RunState): void {
    const c = this.ctx;
    for (const route of r.arena.routes) {
      c.strokeStyle = route.kind === "wide" ? "#2e6c62" : "#6e5738";
      c.lineWidth = 0.055;
      c.setLineDash([0.22, 0.22]);
      c.beginPath();
      route.points.forEach((p, i) =>
        i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y),
      );
      c.stroke();
      c.setLineDash([]);
      const p = route.points[Math.floor(route.points.length / 2)];
      this.label(
        route.label,
        p.x,
        p.y - 0.45,
        route.kind === "wide" ? colors.teal : colors.amber,
        0.28,
      );
    }
  }
  private walls(r: RunState): void {
    const c = this.ctx;
    const wallArt = asset("wall");
    for (const w of r.arena.walls) {
      if (wallArt) {
        c.save();
        c.beginPath();
        c.rect(w.x, w.y, w.w, w.h);
        c.clip();
        c.drawImage(wallArt.im, w.x, w.y, w.w, w.h);
        c.restore();
        c.strokeStyle = colors.wallEdge;
        c.lineWidth = 0.06;
        c.strokeRect(w.x, w.y, w.w, w.h);
        continue;
      }
      c.fillStyle = colors.wall;
      c.fillRect(w.x, w.y, w.w, w.h);
      c.strokeStyle = colors.wallEdge;
      c.lineWidth = 0.07;
      c.strokeRect(w.x, w.y, w.w, w.h);
      c.save();
      c.beginPath();
      c.rect(w.x, w.y, w.w, w.h);
      c.clip();
      c.strokeStyle = "#263840";
      c.lineWidth = 0.04;
      for (let x = w.x - w.h; x < w.x + w.w; x += 0.45) {
        c.beginPath();
        c.moveTo(x, w.y);
        c.lineTo(x + w.h, w.y + w.h);
        c.stroke();
      }
      c.restore();
    }
  }
  private sockets(r: RunState): void {
    for (const s of r.sockets) {
      const c = this.ctx;
      c.strokeStyle = s.batteryId ? colors.teal : colors.violet;
      c.lineWidth = 0.08;
      c.setLineDash(s.batteryId ? [] : [0.18, 0.12]);
      c.beginPath();
      c.arc(s.pos.x, s.pos.y, 1.35, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      this.label(
        s.label,
        s.pos.x,
        s.pos.y - 1.75,
        s.batteryId ? colors.teal : colors.violet,
        0.28,
      );
    }
  }
  private gate(r: RunState): void {
    const c = this.ctx,
      g = r.arena.gate,
      ready = r.objective.done;
    c.strokeStyle = ready ? colors.teal : "#53666e";
    c.lineWidth = 0.09;
    c.setLineDash(ready ? [] : [0.18, 0.18]);
    c.beginPath();
    c.arc(g.pos.x, g.pos.y, g.radius, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    if (r.phase === "charging") {
      c.strokeStyle = colors.teal;
      c.lineWidth = 0.17;
      c.beginPath();
      c.arc(
        g.pos.x,
        g.pos.y,
        g.radius,
        -Math.PI / 2,
        -Math.PI / 2 + (Math.PI * 2 * r.extraction.progress) / 3,
      );
      c.stroke();
    }
    c.strokeStyle = ready ? colors.teal : "#53666e";
    c.lineWidth = 0.08;
    c.beginPath();
    c.moveTo(g.pos.x - 1.1, g.pos.y);
    c.lineTo(g.pos.x + 1.1, g.pos.y);
    c.moveTo(g.pos.x, g.pos.y - 1.1);
    c.lineTo(g.pos.x, g.pos.y + 1.1);
    c.stroke();
    this.label(
      g.label,
      g.pos.x,
      g.pos.y - 2.75,
      ready ? colors.teal : colors.muted,
      0.34,
    );
    this.label(
      ready ? (inGate(r) ? "E · EXTRACT" : "READY") : "OBJECTIVE LOCK",
      g.pos.x,
      g.pos.y + 2.8,
      ready ? colors.teal : colors.muted,
      0.25,
    );
  }
  private spawns(r: RunState): void {
    for (const e of r.enemies) {
      if (e.spawned) continue;
      const c = this.ctx;
      c.strokeStyle = colors.amber;
      c.lineWidth = 0.07;
      c.strokeRect(e.gate.x - 0.85, e.gate.y - 0.85, 1.7, 1.7);
      this.label(
        `ENTRY ${e.id.slice(-2)}`,
        e.gate.x,
        e.gate.y - 1.2,
        colors.amber,
        0.26,
      );
    }
  }
  private tethers(r: RunState, alpha: number): void {
    const c = this.ctx;
    for (let i = 0; i < r.chain.length; i++) {
      const b = r.batteries.find((x) => x.id === r.chain[i])!;
      const parent =
        i === 0 ? null : r.batteries.find((x) => x.id === r.chain[i - 1])!;
      const parentPos = parent
        ? lerpVec(parent.prev, parent.pos, alpha)
        : lerpVec(r.rig.prev, r.rig.pos, alpha);
      const parentAngle = parent
        ? parent.prevAngle + angleDelta(parent.angle, parent.prevAngle) * alpha
        : r.rig.prevAngle + angleDelta(r.rig.angle, r.rig.prevAngle) * alpha;
      const prev = {
        x: parentPos.x - Math.cos(parentAngle) * (parent ? 0.48 : 0.72),
        y: parentPos.y - Math.sin(parentAngle) * (parent ? 0.48 : 0.72),
      };
      const pos = lerpVec(b.prev, b.pos, alpha);
      const batteryAngle =
        b.prevAngle + angleDelta(b.angle, b.prevAngle) * alpha;
      const end = {
        x: pos.x + Math.cos(batteryAngle) * 0.42,
        y: pos.y + Math.sin(batteryAngle) * 0.42,
      };
      const d = dist(prev, end);
      c.strokeStyle = b.warning
        ? colors.danger
        : d / REST_SLACK >= 0.85
          ? colors.teal
          : "#6b8587";
      c.lineWidth = b.warning ? 0.11 : 0.065;
      c.setLineDash(
        b.warning ? [0.12, 0.1] : d / REST_SLACK < 0.85 ? [0.16, 0.14] : [],
      );
      c.beginPath();
      c.moveTo(prev.x, prev.y);
      c.lineTo(end.x, end.y);
      c.stroke();
      c.setLineDash([]);
    }
  }
  private batteries(r: RunState, alpha: number): void {
    for (const b of r.batteries) {
      if (b.state === "installed") continue;
      const p = lerpVec(b.prev, b.pos, alpha),
        c = this.ctx,
        active = b.state === "attached",
        color = active
          ? colors.teal
          : b.available
            ? b.optional
              ? colors.amber
              : colors.teal
            : "#52656d";
      const art = asset(b.optional ? "cellSpare" : "cell");
      if (art) {
        if (active || b.available) {
          const glow = c.createRadialGradient(p.x, p.y, 0.08, p.x, p.y, 1.15);
          glow.addColorStop(
            0,
            b.optional
              ? "rgba(239,184,109,0.30)"
              : "rgba(105,227,195,0.34)",
          );
          glow.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = glow;
          c.beginPath();
          c.arc(p.x, p.y, 1.15, 0, Math.PI * 2);
          c.fill();
        }
        const batteryAngle =
          b.prevAngle + angleDelta(b.angle, b.prevAngle) * alpha;
        const wu = art.w,
          hu = (wu * art.im.naturalHeight) / art.im.naturalWidth;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(batteryAngle + Math.PI / 2);
        c.drawImage(art.im, -wu / 2, -hu / 2, wu, hu);
        c.restore();
        if (!b.available && !active) {
          c.fillStyle = "rgba(11,18,24,0.45)";
          c.beginPath();
          c.arc(p.x, p.y, 0.75, 0, Math.PI * 2);
          c.fill();
        }
      } else {
        c.fillStyle = active ? "#16342f" : "#101a20";
        c.strokeStyle = color;
        c.lineWidth = 0.08;
        c.beginPath();
        c.arc(p.x, p.y, 0.46, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.lineWidth = 0.06;
        c.beginPath();
        c.moveTo(p.x - 0.18, p.y);
        c.lineTo(p.x + 0.18, p.y);
        c.moveTo(p.x, p.y - 0.18);
        c.lineTo(p.x, p.y + 0.18);
        c.stroke();
      }
      this.label(b.id.slice(-3), p.x, p.y - 1.0, color, 0.29);
      this.label(
        b.optional ? "SPARE · +70" : b.available ? "CELL · 2 POWER" : "LOCKED",
        p.x,
        p.y + 1.0,
        color,
        0.22,
      );
      if (b.lockout > 0)
        this.label("RELOCK", p.x, p.y + 1.35, colors.amber, 0.21);
    }
  }
  private enemies(r: RunState, alpha: number): void {
    for (const e of r.enemies) {
      if (!e.spawned || e.phase === "disabled") continue;
      const p = lerpVec(e.prev, e.pos, alpha),
        c = this.ctx;
      const art = asset("sweeper");
      if (art) {
        const wu = art.w,
          hu = (wu * art.im.naturalHeight) / art.im.naturalWidth;
        c.fillStyle = "rgba(0,0,0,0.34)";
        c.beginPath();
        c.ellipse(p.x + 0.1, p.y + 0.14, wu * 0.4, hu * 0.38, 0, 0, Math.PI * 2);
        c.fill();
        c.save();
        c.translate(p.x, p.y);
        c.rotate(e.angle + Math.PI / 2);
        c.drawImage(art.im, -wu / 2, -hu / 2, wu, hu);
        c.restore();
      } else {
        c.strokeStyle = e.phase === "windup" ? colors.amber : colors.danger;
        c.fillStyle = "#211a1d";
        c.lineWidth = 0.09;
        c.beginPath();
        c.arc(p.x, p.y, 0.55, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.lineWidth = 0.06;
        c.beginPath();
        c.moveTo(p.x - 0.2, p.y);
        c.lineTo(p.x + 0.2, p.y);
        c.moveTo(p.x, p.y - 0.2);
        c.lineTo(p.x, p.y + 0.2);
        c.stroke();
      }
      if (e.phase === "windup") {
        c.strokeStyle = colors.amber;
        c.setLineDash([0.12, 0.1]);
        c.lineWidth = 0.08;
        c.beginPath();
        c.arc(p.x, p.y, 2.05, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        this.label("SWIPE", p.x, p.y - 1.2, colors.amber, 0.25);
      }
      c.fillStyle = "#25353c";
      c.fillRect(p.x - 0.6, p.y - 0.85, 1.2, 0.1);
      c.fillStyle = colors.danger;
      c.fillRect(p.x - 0.6, p.y - 0.85, (1.2 * e.hp) / e.maxHp, 0.1);
      this.label("SWEEPER", p.x, p.y + 1.05, colors.danger, 0.24);
    }
  }
  private projectiles(r: RunState, alpha: number): void {
    const c = this.ctx;
    for (const p of r.projectiles) {
      const pos = lerpVec(p.prev, p.pos, alpha);
      c.strokeStyle = p.owner === "primary" ? colors.amber : colors.teal;
      c.lineWidth = 0.08;
      c.beginPath();
      c.moveTo(pos.x - p.velocity.x * 0.015, pos.y - p.velocity.y * 0.015);
      c.lineTo(pos.x, pos.y);
      c.stroke();
    }
  }
  private rig(r: RunState, alpha: number): void {
    const p = lerpVec(r.rig.prev, r.rig.pos, alpha),
      angle =
        r.rig.prevAngle + angleDelta(r.rig.angle, r.rig.prevAngle) * alpha,
      c = this.ctx;
    const color = r.rig.hp <= 25 ? colors.danger : colors.teal;
    const art = asset("rig");
    if (art) {
      const wu = art.w,
        hu = (wu * art.im.naturalHeight) / art.im.naturalWidth;
      c.fillStyle = "rgba(0,0,0,0.34)";
      c.beginPath();
      c.ellipse(p.x + 0.1, p.y + 0.14, wu * 0.4, hu * 0.38, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(p.x, p.y);
      c.rotate(angle + Math.PI / 2);
      c.drawImage(art.im, -wu / 2, -hu / 2, wu, hu);
      c.restore();
    } else {
      c.fillStyle = "#112b2a";
      c.strokeStyle = color;
      c.lineWidth = 0.1;
      c.beginPath();
      c.arc(p.x, p.y, r.rig.radius, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.lineWidth = 0.09;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x + Math.cos(angle) * 0.82, p.y + Math.sin(angle) * 0.82);
      c.stroke();
      c.fillStyle = color;
      c.beginPath();
      c.arc(
        p.x + Math.cos(angle) * 0.82,
        p.y + Math.sin(angle) * 0.82,
        0.1,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    if (r.rig.invulnerability > 0) {
      c.strokeStyle = colors.danger;
      c.setLineDash([0.12, 0.12]);
      c.beginPath();
      c.arc(p.x, p.y, r.rig.radius + 0.2, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    this.label("WREN", p.x, p.y - 1.05, color, 0.29);
    if (cargoCount(r))
      this.label(
        `${cargoCount(r)} / ${r.loadout.rig === "atlas" ? 3 : 2} CARGO`,
        p.x,
        p.y + 1.05,
        color,
        0.23,
      );
  }
  private label(
    text: string,
    x: number,
    y: number,
    color: string,
    size: number,
  ): void {
    const c = this.ctx;
    c.font = `600 ${Math.max(size, 8 / this.scale)}px ui-monospace, SFMono-Regular, Consolas, monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 0.045;
    c.strokeStyle = "#0b1218";
    c.strokeText(text, x, y);
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
}
