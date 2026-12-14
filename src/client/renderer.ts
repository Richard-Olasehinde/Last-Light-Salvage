import { angleDelta, clamp, lerpVec, type Vec } from "../sim/geometry";
import { inGate, type RunState } from "../sim/simulation";
import { operationById } from "../content/operations";
import { rigById } from "../content/catalog";
import {
  asset,
  crateFor,
  enemySprite,
  floorFor,
  gateFor,
  loadWorldAssets,
  rigSprite,
  wallFor,
  type DistrictId,
} from "./assets";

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
function districtOf(r: RunState): DistrictId {
  if (r.mode === "survival" && r.survival) return r.survival.district;
  return operationById[r.operationId]?.district ?? "foundry";
}
const PROP_ID = /crate|cabinet|buffer|stack|vent|plaza-crate|^ash\d/;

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
  private wallPattern: CanvasPattern | null = null;
  private wallPatternSource: HTMLImageElement | null = null;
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
    this.scale = Math.max(28, Math.min(46, this.width / 23.5, this.height / 13));
    // Velocity look-ahead, capped at 12% of the viewport (docs/04 camera rule).
    let target = {
      x: r.rig.pos.x + r.rig.velocity.x * 0.22,
      y: r.rig.pos.y + r.rig.velocity.y * 0.22,
    };
    const maxLead = (this.width * 0.12) / this.scale;
    target.x = clamp(target.x, r.rig.pos.x - maxLead, r.rig.pos.x + maxLead);
    target.y = clamp(target.y, r.rig.pos.y - maxLead, r.rig.pos.y + maxLead);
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
    this.gate(r);
    this.spawns(r);
    this.pickups(r, alpha);
    this.explosions(r);
    this.casings(r, alpha);
    this.enemies(r, alpha);
    this.projectiles(r, alpha);
    this.sparks(r);
    this.aimLine(r, alpha);
    this.rig(r, alpha);
    c.restore();
  }
  private grid(r: RunState): void {
    const c = this.ctx;
    const floor = asset(floorFor(districtOf(r)));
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
    const d = districtOf(r);
    const wallArt = asset(wallFor(d));
    if (wallArt && this.wallPatternSource !== wallArt.im) {
      this.wallPattern = c.createPattern(wallArt.im, "repeat");
      this.wallPatternSource = wallArt.im;
      this.wallPattern?.setTransform(
        new DOMMatrix().scale(wallArt.w / wallArt.im.naturalWidth),
      );
    }
    for (const w of r.arena.walls) {
      const prop = PROP_ID.test(w.id ?? "");
      if (prop) {
        const cs = asset(crateFor(d));
        if (cs) {
          const wu = Math.max(w.w, w.h) * 1.28,
            hu = (wu * cs.im.naturalHeight) / cs.im.naturalWidth;
          const cx = w.x + w.w / 2,
            cy = w.y + w.h / 2;
          c.fillStyle = "rgba(0,0,0,0.55)";
          c.beginPath();
          c.ellipse(cx + 0.13, cy + 0.17, wu * 0.48, hu * 0.42, 0, 0, Math.PI * 2);
          c.fill();
          c.drawImage(cs.im, cx - wu / 2, cy - hu / 2, wu, hu);
          c.strokeStyle = "rgba(8,11,13,0.92)";
          c.lineWidth = 0.09;
          c.strokeRect(cx - wu / 2, cy - hu / 2, wu, hu);
          c.fillStyle = "rgba(255,255,255,0.15)";
          c.fillRect(cx - wu / 2, cy - hu / 2, wu, 0.08);
          continue;
        }
      }
      if (this.wallPattern) {
        c.save();
        c.beginPath();
        c.rect(w.x, w.y, w.w, w.h);
        c.clip();
        c.fillStyle = this.wallPattern;
        c.fillRect(w.x, w.y, w.w, w.h);
        // North-light bevel so every wall reads with physical depth.
        c.fillStyle = "rgba(255,255,255,0.16)";
        c.fillRect(w.x, w.y, w.w, 0.1);
        c.fillStyle = "rgba(0,0,0,0.38)";
        c.fillRect(w.x, w.y + w.h - 0.13, w.w, 0.13);
        c.restore();
        c.strokeStyle = "rgba(6,9,11,0.92)";
        c.lineWidth = 0.1;
        c.strokeRect(w.x, w.y, w.w, w.h);
        c.strokeStyle = colors.wallEdge;
        c.lineWidth = 0.035;
        c.strokeRect(w.x, w.y, w.w, w.h);
        continue;
      }
      c.fillStyle = colors.wall;
      c.fillRect(w.x, w.y, w.w, w.h);
      c.strokeStyle = "rgba(6,9,11,0.92)";
      c.lineWidth = 0.1;
      c.strokeRect(w.x, w.y, w.w, w.h);
      c.strokeStyle = colors.wallEdge;
      c.lineWidth = 0.035;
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
  private gate(r: RunState): void {
    const c = this.ctx,
      g = r.arena.gate,
      ready = r.objective.done;
    const gArt = asset(gateFor(districtOf(r)));
    if (gArt) {
      const wu = gArt.w,
        hu = (wu * gArt.im.naturalHeight) / gArt.im.naturalWidth;
      c.save();
      c.globalAlpha = ready ? 1 : 0.72;
      if (ready) {
        c.shadowColor = "rgba(105,227,195,0.85)";
        c.shadowBlur = 22;
      }
      c.drawImage(gArt.im, g.pos.x - wu / 2, g.pos.y - hu / 2, wu, hu);
      c.restore();
    }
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
  private pickups(r: RunState, alpha: number): void {
    const c = this.ctx;
    for (const p of r.pools.pickups.items) {
      if (!p.active) continue;
      const bob = Math.sin(p.bob) * 0.08;
      if (p.kind === "scrap") {
        const glint = asset("fx-glint");
        if (glint) {
          const pulse = 0.55 + Math.sin(p.bob * 2) * 0.2;
          const wu = 1.25,
            hu = (wu * glint.im.naturalHeight) / glint.im.naturalWidth;
          c.save();
          c.globalAlpha = pulse;
          c.drawImage(
            glint.im,
            p.pos.x - wu / 2,
            p.pos.y + bob - hu / 2,
            wu,
            hu,
          );
          c.restore();
        }
        c.fillStyle = colors.amber;
        c.strokeStyle = "#7a5a30";
        c.lineWidth = 0.05;
        c.save();
        c.translate(p.pos.x, p.pos.y + bob);
        c.rotate(p.bob * 0.4);
        c.fillRect(-0.16, -0.16, 0.32, 0.32);
        c.strokeRect(-0.16, -0.16, 0.32, 0.32);
        c.restore();
      } else {
        const art = asset("cell");
        const glow = c.createRadialGradient(
          p.pos.x,
          p.pos.y,
          0.05,
          p.pos.x,
          p.pos.y,
          0.8,
        );
        glow.addColorStop(0, "rgba(105,227,195,0.35)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = glow;
        c.beginPath();
        c.arc(p.pos.x, p.pos.y, 0.8, 0, Math.PI * 2);
        c.fill();
        if (art) {
          const wu = art.w * 0.75,
            hu = (wu * art.im.naturalHeight) / art.im.naturalWidth;
          c.drawImage(art.im, p.pos.x - wu / 2, p.pos.y + bob - hu / 2, wu, hu);
        } else {
          c.fillStyle = colors.teal;
          c.fillRect(p.pos.x - 0.14, p.pos.y + bob - 0.2, 0.28, 0.4);
        }
      }
    }
    void alpha;
  }
  private explosions(r: RunState): void {
    const c = this.ctx;
    for (const x of r.pools.explosions.items) {
      if (!x.active) continue;
      const t = 1 - x.life / x.maxLife;
      const art = asset(x.tone === 1 ? "fx-emp-ring" : "fx-explosion");
      if (art) {
        const size = x.radius * 3.1 * (0.42 + 0.58 * t),
          hu = (size * art.im.naturalHeight) / art.im.naturalWidth;
        c.save();
        c.globalAlpha = Math.min(1, (1 - t) * 1.15);
        c.drawImage(
          art.im,
          x.pos.x - size / 2,
          x.pos.y - hu / 2,
          size,
          hu,
        );
        c.restore();
        continue;
      }
      c.strokeStyle =
        x.tone === 1
          ? `rgba(184,161,243,${(1 - t).toFixed(3)})`
          : `rgba(239,184,109,${(1 - t).toFixed(3)})`;
      c.lineWidth = x.tone === 1 ? 0.16 : 0.1;
      c.beginPath();
      c.arc(x.pos.x, x.pos.y, x.radius * (0.35 + 0.65 * t), 0, Math.PI * 2);
      c.stroke();
    }
  }
  private casings(r: RunState, alpha: number): void {
    const c = this.ctx;
    c.fillStyle = "#c9a05e";
    for (const cas of r.pools.casings.items) {
      if (!cas.active) continue;
      const p = lerpVec(cas.prev, cas.pos, alpha);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(cas.angle);
      c.fillRect(-0.07, -0.025, 0.14, 0.05);
      c.restore();
    }
  }
  private sparks(r: RunState): void {
    const c = this.ctx;
    c.lineWidth = 0.055;
    for (const s of r.pools.sparks.items) {
      if (!s.active) continue;
      const a = Math.max(0, s.life / s.maxLife);
      c.strokeStyle = `rgba(239,184,109,${a.toFixed(3)})`;
      c.beginPath();
      c.moveTo(s.pos.x, s.pos.y);
      c.lineTo(
        s.pos.x - s.velocity.x * 0.03,
        s.pos.y - s.velocity.y * 0.03,
      );
      c.stroke();
    }
  }
  private enemies(r: RunState, alpha: number): void {
    for (const e of r.enemies) {
      if (!e.spawned || e.phase === "disabled") continue;
      const p = lerpVec(e.prev, e.pos, alpha),
        c = this.ctx;
      const art = asset(enemySprite(e.type, districtOf(r), e.elite));
      if (art) {
        const wu = art.w * (e.elite ? 1.06 : 1),
          hu = (wu * art.im.naturalHeight) / art.im.naturalWidth;
        c.fillStyle = "rgba(0,0,0,0.34)";
        c.beginPath();
        c.ellipse(p.x + 0.1, p.y + 0.14, wu * 0.4, hu * 0.38, 0, 0, Math.PI * 2);
        c.fill();
        if (e.elite) {
          c.strokeStyle = "rgba(239,184,109,0.9)";
          c.lineWidth = 0.07;
          c.beginPath();
          c.ellipse(p.x, p.y + 0.05, wu * 0.52, hu * 0.5, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.save();
        c.translate(p.x, p.y);
        c.rotate(e.angle);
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
      }
      if (e.phase === "stunned") {
        c.strokeStyle = colors.violet;
        c.setLineDash([0.1, 0.08]);
        c.lineWidth = 0.08;
        c.beginPath();
        c.arc(p.x, p.y, 0.8, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        this.label("STUNNED", p.x, p.y - 1.2, colors.violet, 0.24);
      } else if (e.type === "sweeper" && e.phase === "windup") {
        c.strokeStyle = colors.amber;
        c.setLineDash([0.12, 0.1]);
        c.lineWidth = 0.08;
        c.beginPath();
        c.arc(p.x, p.y, 2.05, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        this.label("SWIPE", p.x, p.y - 1.2, colors.amber, 0.25);
      } else if (e.type === "riveter" && e.phase === "windup" && e.aimPoint) {
        // Readable telegraph: the exact line the rivet will travel.
        c.strokeStyle = colors.danger;
        c.setLineDash([0.3, 0.22]);
        c.lineWidth = 0.09;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(e.aimPoint.x, e.aimPoint.y);
        c.stroke();
        c.setLineDash([]);
        this.label(
          "AIMING",
          (p.x + e.aimPoint.x) / 2,
          (p.y + e.aimPoint.y) / 2 - 0.4,
          colors.danger,
          0.26,
        );
      }
      const barW = e.elite ? 2.1 : 1.5,
        barY = e.elite ? -1.35 : -1.1;
      c.fillStyle = "#25353c";
      c.fillRect(p.x - barW / 2, p.y + barY, barW, 0.14);
      c.fillStyle = e.elite ? colors.amber : colors.danger;
      c.fillRect(p.x - barW / 2, p.y + barY, (barW * e.hp) / e.maxHp, 0.14);
      this.label(
        e.elite
          ? "WARDEN"
          : e.type === "sweeper"
            ? "SWEEPER"
            : "NAILER",
        p.x,
        p.y + 1.3,
        e.elite ? colors.amber : colors.danger,
        e.elite ? 0.34 : 0.28,
      );
    }
  }
  private projectiles(r: RunState, alpha: number): void {
    const c = this.ctx;
    for (const p of r.pools.projectiles.items) {
      if (!p.active) continue;
      const pos = lerpVec(p.prev, p.pos, alpha);
      if (p.splash) {
        const glow = c.createRadialGradient(pos.x, pos.y, 0.04, pos.x, pos.y, 0.68);
        glow.addColorStop(0, "rgba(105,227,195,0.95)");
        glow.addColorStop(1, "rgba(105,227,195,0)");
        c.fillStyle = glow;
        c.beginPath();
        c.arc(pos.x, pos.y, 0.68, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#d9fff4";
        c.beginPath();
        c.arc(pos.x, pos.y, 0.23, 0, Math.PI * 2);
        c.fill();
        return;
      }
      c.strokeStyle = p.owner === "player" ? colors.amber : colors.danger;
      c.lineWidth = p.owner === "player" ? 0.14 : 0.12;
      c.beginPath();
      c.moveTo(pos.x - p.velocity.x * 0.02, pos.y - p.velocity.y * 0.02);
      c.lineTo(pos.x, pos.y);
      c.stroke();
    }
  }
  private aimLine(r: RunState, alpha: number): void {
    if (r.phase === "failed") return;
    const c = this.ctx,
      p = lerpVec(r.rig.prev, r.rig.pos, alpha),
      angle =
        r.rig.prevAngle + angleDelta(r.rig.angle, r.rig.prevAngle) * alpha;
    c.save();
    c.globalAlpha = 0.4;
    c.strokeStyle = colors.teal;
    c.lineWidth = 0.065;
    c.setLineDash([0.2, 0.16]);
    c.beginPath();
    c.moveTo(p.x + Math.cos(angle) * 0.8, p.y + Math.sin(angle) * 0.8);
    c.lineTo(p.x + Math.cos(angle) * 3.4, p.y + Math.sin(angle) * 3.4);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }
  private rig(r: RunState, alpha: number): void {
    const p = lerpVec(r.rig.prev, r.rig.pos, alpha),
      angle =
        r.rig.prevAngle + angleDelta(r.rig.angle, r.rig.prevAngle) * alpha,
      c = this.ctx;
    const color = r.rig.hp <= 25 ? colors.danger : colors.teal;
    const artKey = rigSprite(r.loadout.rig);
    const art = artKey ? asset(artKey) : null;
    if (art) {
      const wu = art.w,
        hu = (wu * art.im.naturalHeight) / art.im.naturalWidth;
      c.fillStyle = "rgba(0,0,0,0.34)";
      c.beginPath();
      c.ellipse(p.x + 0.1, p.y + 0.14, wu * 0.4, hu * 0.38, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(p.x, p.y);
      c.rotate(angle);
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
    }
    if (r.rig.invulnerability > 0) {
      c.strokeStyle = colors.danger;
      c.setLineDash([0.12, 0.12]);
      c.beginPath();
      c.arc(p.x, p.y, r.rig.radius + 0.2, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    if (r.barrierTime > 0) {
      const bArt = asset("fx-barrier");
      const pulse = 0.72 + Math.sin(performance.now() / 90) * 0.18;
      if (bArt) {
        const wu = bArt.w,
          hu = (wu * bArt.im.naturalHeight) / bArt.im.naturalWidth;
        c.save();
        c.globalAlpha = Math.min(1, pulse);
        c.drawImage(bArt.im, p.x - wu / 2, p.y - hu * 0.62, wu, hu);
        c.restore();
      } else {
        c.strokeStyle = `rgba(184,161,243,${pulse.toFixed(2)})`;
        c.lineWidth = 0.12;
        c.beginPath();
        c.arc(p.x, p.y, r.rig.radius + 0.5, 0, Math.PI * 2);
        c.stroke();
      }
    }
    if (r.empFlash > 0) {
      const eArt = asset("fx-emp-ring");
      const t = r.empFlash / 0.5;
      if (eArt) {
        const size = eArt.w * (1.5 - 0.5 * t),
          hu = (size * eArt.im.naturalHeight) / eArt.im.naturalWidth;
        c.save();
        c.globalAlpha = Math.max(0, t * 0.9);
        c.drawImage(eArt.im, p.x - size / 2, p.y - hu / 2, size, hu);
        c.restore();
      }
    }
    const rigName = (rigById[r.loadout.rig]?.name ?? "WREN").toUpperCase();
    this.label(rigName, p.x, p.y - 1.35, color, 0.33);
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
