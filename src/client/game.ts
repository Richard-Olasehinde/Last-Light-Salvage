import { audio } from "../audio/buses";
import { deviceById, itemById, rigById } from "../content/catalog";
import type { DeviceId, ModuleId, RigId, ToolId } from "../content/catalog";
import { nextOperation, operationById } from "../content/operations";
import {
  abandon,
  advanceCampaignTime,
  defaultLoadout,
  equip,
  freshSave,
  markFailure,
  purchase,
  revision,
  setCheckpoint,
  settleExtraction,
  touchSession,
} from "../game/save";
import type { Loadout, Receipt, SaveDocument } from "../game/types";
import {
  AdRequest,
  attemptMidgame,
  grantReward,
  markRewardShown,
  reserveMidgame,
  rewardFor,
  type Reward,
} from "../platform/ads";
import { flags, platform } from "../platform/sdk";
import {
  LocalStore,
  MemoryStore,
  PlatformStore,
  type SaveStore,
} from "../platform/storage";
import {
  clearTarget,
  createRun,
  dashCooldown,
  gateEligible,
  nearestBattery,
  restoreRun,
  speedFor,
  STEP,
  step,
  turnResponse,
  type GameEvent,
  type RunState,
} from "../sim/simulation";
import { FixedClock } from "../sim/clock";
import { dist } from "../sim/geometry";
import { InputAdapter } from "./input";
import { Renderer } from "./renderer";
import * as ui from "./ui";

type Screen =
  | "LOADING"
  | "HOME"
  | "MAP"
  | "EQUIPMENT"
  | "ACTIVE"
  | "PAUSE"
  | "RESULTS"
  | "DIALOG"
  | "ORIENTATION_WAIT"
  | "AD_PENDING";
type Modal =
  | "pause"
  | "settings"
  | "help"
  | "abandon"
  | "recovery"
  | "save-pending"
  | null;
export class Game {
  private save: SaveDocument = freshSave();
  private store: SaveStore = new LocalStore(flags.flavor);
  private persistence = "Local save · this browser";
  private screen: Screen = "LOADING";
  private modal: Modal = null;
  private modalStack: Modal[] = [];
  private modalOpener: string | null = null;
  private restoreFocus: string | null = null;
  private run: RunState | null = null;
  private preview = createRun("LL01", defaultLoadout(), 73129, "preview");
  private renderer: Renderer | null = null;
  private input: InputAdapter | null = null;
  private last = performance.now();
  private clock = new FixedClock();
  private hudAt = 0;
  private settling = false;
  private failure = false;
  private receipt: Receipt | null = null;
  private failureReason = "";
  private mapDistrict = "foundry";
  private workshopReturn: "HOME" | "RESULTS" = "HOME";
  private orientationBlocked = false;
  private saveQueue: Promise<void> = Promise.resolve();
  private pendingSave: SaveDocument | null = null;
  private pendingSettlement = false;
  private reward: Reward | null = null;
  private evaluatedReceipt: string | null = null;
  private adStatus = "none";
  private adRequest: AdRequest | null = null;
  private pendingGrant: Reward | null = null;
  private hostAds = false;
  private lastCheckpoint = 0;
  private resetConfirmed = false;
  private pendingFirstStart = false;
  constructor(private root: HTMLElement) {
    this.root.addEventListener("click", this.click);
    this.root.addEventListener("change", this.change);
    this.root.addEventListener("keydown", this.modalKey);
    this.root.addEventListener("pointerdown", this.pointerDown);
    this.root.addEventListener("pointerup", this.pointerUp);
    this.root.addEventListener("pointercancel", this.pointerUp);
    window.addEventListener("resize", this.orientation);
    document.addEventListener("visibilitychange", this.visibility);
    window.addEventListener("pagehide", this.pagehide);
    this.boot();
    requestAnimationFrame(this.frame);
  }
  private async boot(): Promise<void> {
    this.render();
    await platform.init();
    platform.loading(true);
    if (flags.flavor === "local" || flags.flavor === "qa")
      this.store = new LocalStore(flags.flavor);
    else
      this.store = platform.available
        ? new PlatformStore(platform.sdk)
        : new MemoryStore();
    this.persistence = this.store.status;
    platform.onSettings = (muted) => audio.set("platform", muted);
    platform.onProfileChange = () => {
      this.pause();
      void this.reloadProfile();
    };
    let canAutoStart = false;
    try {
      const loaded = await this.store.load();
      this.save = touchSession(loaded.save);
      this.persistence = this.store.status;
      if (loaded.warning) this.toast(loaded.warning, true);
      if (loaded.quarantined) {
        this.modal = "recovery";
        this.screen = "DIALOG";
      } else {
        this.screen = "HOME";
        this.modal = null;
        canAutoStart = true;
      }
    } catch (error) {
      this.save = freshSave();
      this.persistence = "Save unavailable · session only";
      this.toast(
        error instanceof Error ? error.message : "Save unavailable.",
        true,
      );
      this.screen = "HOME";
    }
    if (platform.sdk?.ad?.hasAdblock) {
      try {
        this.hostAds = !(await platform.sdk.ad.hasAdblock());
      } catch {
        this.hostAds = false;
      }
    } else this.hostAds = !!platform.sdk?.ad?.requestAd;
    this.preview.batteries.forEach((b) => (b.available = true));
    this.preview.enemies[0].spawned = true;
    this.preview.enemies[0].phase = "approach";
    this.applyPreferences();
    platform.loading(false);
    if (canAutoStart && this.freshProfile) this.autoStartFirstRun();
    else this.render();
    this.orientation();
  }
  private get freshProfile(): boolean {
    return (
      !this.save.lastSettledGate &&
      !this.save.checkpoint &&
      this.save.firstClearKeys.length === 0 &&
      !this.save.preferences.hintsDismissed.includes("tour:hud")
    );
  }
  private autoStartFirstRun(): void {
    const blocked =
      window.matchMedia("(pointer: coarse)").matches &&
      window.innerHeight > window.innerWidth;
    if (blocked) {
      this.orientationBlocked = true;
      this.pendingFirstStart = true;
      this.screen = "HOME";
      this.render();
      return;
    }
    this.start("LL01");
  }
  private async reloadProfile(): Promise<void> {
    this.screen = "LOADING";
    this.render();
    try {
      const loaded = await this.store.load();
      this.save = touchSession(loaded.save);
      this.run = null;
      this.screen = "HOME";
      this.toast("Profile changed. Progress was reloaded.");
    } catch {
      this.toast(
        "Profile could not be loaded. No progress was overwritten.",
        true,
      );
    }
    this.render();
  }
  private render(): void {
    this.input?.destroy();
    this.input = null;
    this.renderer?.destroy();
    this.renderer = null;
    let content = "";
    if (this.screen === "LOADING")
      content =
        '<section class="loading"><div><span class="eyebrow">LAST LIGHT SALVAGE</span><h1>Reading the grid…</h1><p>Loading the save and recovery controls.</p></div></section>';
    else if (this.screen === "HOME") content = ui.home(this.save);
    else if (this.screen === "MAP")
      content = ui.map(this.save, this.mapDistrict);
    else if (this.screen === "EQUIPMENT")
      content = ui.workshop(
        this.save,
        this.workshopReturn === "RESULTS" ? "Results" : "Home",
      );
    else if (this.screen === "RESULTS" || this.screen === "AD_PENDING")
      content = this.failure
        ? ui.failure(this.failureReason, this.run?.chain.length ?? 0, this.save)
        : this.receipt
          ? ui.results(this.save, this.receipt, this.reward, this.adStatus)
          : ui.home(this.save);
    else if (this.run) content = ui.active(this.run, this.save);
    else content = ui.home(this.save);
    this.root.innerHTML = ui.shell(
      content,
      this.save,
      this.persistence,
      this.screen,
    );
    const main = this.root.querySelector("#main")!;
    if (this.modal === "pause")
      main.insertAdjacentHTML("beforeend", ui.pause());
    if (this.modal === "settings")
      main.insertAdjacentHTML(
        "beforeend",
        ui.settings(this.save, this.persistence),
      );
    if (this.modal === "help") main.insertAdjacentHTML("beforeend", ui.help());
    if (this.modal === "abandon")
      main.insertAdjacentHTML("beforeend", ui.confirmAbandon());
    if (this.modal === "recovery")
      main.insertAdjacentHTML("beforeend", ui.recovery());
    if (this.screen === "AD_PENDING")
      main.insertAdjacentHTML(
        "beforeend",
        '<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" tabindex="-1"><span class="eyebrow">AD PENDING</span><h2>Waiting for the host.</h2><p>The saved result is protected. Controls stay blocked until the host finishes or reports an error.</p></section></div>',
      );
    if (this.modal === "save-pending")
      main.insertAdjacentHTML(
        "beforeend",
        '<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true"><span class="eyebrow danger">SAVE PENDING</span><h2>Protecting your haul.</h2><p>The result is held in memory. Retry the save; the same receipt is used, so rewards cannot duplicate.</p><div class="modal-actions"><button class="button primary" data-action="retry-save">Retry save</button></div></section></div>',
      );
    this.attachCanvas();
    this.applyPreferences();
    this.updateHud();
    if (this.modal || this.screen === "AD_PENDING")
      queueMicrotask(() =>
        this.root
          .querySelector<HTMLElement>(
            ".modal button, .modal input, .modal select, .modal textarea, .modal a[href], .modal[tabindex]",
          )
          ?.focus({ preventScroll: true }),
      );
    else if (this.restoreFocus) {
      const action = this.restoreFocus;
      this.restoreFocus = null;
      queueMicrotask(() =>
        this.root
          .querySelector<HTMLElement>(`[data-action="${action}"]`)
          ?.focus({ preventScroll: true }),
      );
    } else if (this.screen === "ACTIVE")
      queueMicrotask(() =>
        this.root
          .querySelector<HTMLCanvasElement>("#arena-canvas")
          ?.focus({ preventScroll: true }),
      );
    else if (this.screen === "RESULTS")
      queueMicrotask(() =>
        this.root
          .querySelector<HTMLElement>('[data-action="continue"]')
          ?.focus({ preventScroll: true }),
      );
  }
  private attachCanvas(): void {
    this.renderer = null;
    const preview =
      this.root.querySelector<HTMLCanvasElement>("#preview-canvas");
    const canvas = this.root.querySelector<HTMLCanvasElement>("#arena-canvas");
    if (preview) {
      this.renderer = new Renderer(preview);
      return;
    }
    if (canvas && this.run) {
      this.renderer = new Renderer(canvas);
      this.renderer.focus(this.run.rig.pos);
      this.input = new InputAdapter(
        canvas,
        () => this.run!.rig.pos,
        (world) => {
          const e = this.run?.enemies.find(
            (e) =>
              e.spawned && e.phase !== "disabled" && dist(e.pos, world) < 0.9,
          );
          return e?.id ?? null;
        },
        (x, y) => this.renderer?.world(x, y) ?? { x, y },
        () => this.pause(),
      );
      this.input.setActive(
        this.screen === "ACTIVE" &&
          !this.modal &&
          !this.orientationBlocked &&
          !document.hidden,
      );
    }
  }
  private applyPreferences(): void {
    document.documentElement.classList.toggle(
      "left-handed",
      this.save.preferences.leftHanded,
    );
    document.documentElement.classList.toggle(
      "reduced-motion",
      this.save.preferences.reducedMotion ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    audio.setPlayer({
      music: this.save.preferences.musicMuted,
      sound: this.save.preferences.soundMuted,
      master: this.save.preferences.masterMuted,
    });
  }
  private async persist(doc: SaveDocument): Promise<boolean> {
    const task = this.saveQueue
      .catch(() => {})
      .then(async () => {
        try {
          await this.store.save(doc);
          this.save = doc;
          this.persistence = this.store.status;
          this.pendingSave = null;
          return true;
        } catch (error) {
          this.pendingSave = doc;
          this.persistence = this.store.status;
          this.toast(
            error instanceof Error
              ? error.message
              : "Save failed. Retry to protect progress.",
            true,
          );
          return false;
        }
      });
    this.saveQueue = task.then(() => {});
    return task;
  }
  private checkpoint(force = false): void {
    if (
      !this.run ||
      this.run.phase === "failed" ||
      this.run.phase === "receiptPending" ||
      this.run.phase === "committed" ||
      this.run.phase === "results"
    )
      return;
    const now = performance.now();
    if (!force && now - this.lastCheckpoint < 150) return;
    this.lastCheckpoint = now;
    void this.persist(setCheckpoint(this.save, this.run));
  }
  private start(id?: string): void {
    this.pendingFirstStart = false;
    if (this.orientationBlocked) {
      this.toast("Rotate to landscape before starting.");
      return;
    }
    if (this.save.checkpoint && !id) {
      const restored = restoreRun(this.save.checkpoint.state);
      if (restored) {
        this.run = restored;
        this.screen = "ACTIVE";
        this.modal = null;
        this.failure = false;
        this.render();
        platform.start();
        this.root
          .querySelector<HTMLCanvasElement>("#arena-canvas")
          ?.focus({ preventScroll: true });
        return;
      }
    }
    const next = this.save.lastSettledGate
      ? nextOperation(this.save.lastSettledGate.operationId)
      : operationById.LL01;
    const operation = id ?? (next?.implemented ? next.id : "LL01");
    if (!operationById[operation]?.implemented) {
      this.toast(
        "This operation is authored but not implemented in milestone 01.",
      );
      return;
    }
    if (!this.save.unlocks.includes(operation) && operation !== "LL01") {
      this.toast(`Clear the preceding operation to unlock ${operation}.`);
      return;
    }
    if (this.save.checkpoint && id && this.save.checkpoint.operationId !== id) {
      this.toast("Continue or abandon the parked run before starting another.");
      return;
    }
    this.run = createRun(
      operation,
      this.save.equipped,
      operation === "LL01" ? 73129 : 83129,
      `${operation}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    );
    this.failure = false;
    this.receipt = null;
    this.reward = null;
    this.evaluatedReceipt = null;
    this.screen = "ACTIVE";
    this.modal = null;
    this.clock.reset();
    this.lastCheckpoint = 0;
    this.render();
    platform.start();
    void this.persist(setCheckpoint(this.save, this.run));
    this.root
      .querySelector<HTMLCanvasElement>("#arena-canvas")
      ?.focus({ preventScroll: true });
  }
  private pause(): void {
    if (this.screen !== "ACTIVE" || !this.run) return;
    this.input?.clear();
    clearTarget(this.run);
    this.checkpoint(true);
    this.screen = "PAUSE";
    this.modal = "pause";
    platform.stop();
    this.render();
  }
  private resume(): void {
    if (!this.run) return;
    this.screen = "ACTIVE";
    this.modal = null;
    this.modalStack = [];
    this.clock.reset();
    this.render();
    platform.start();
    this.root
      .querySelector<HTMLCanvasElement>("#arena-canvas")
      ?.focus({ preventScroll: true });
  }
  private park(): void {
    if (this.run) this.checkpoint(true);
    this.run = null;
    this.screen = "HOME";
    this.modal = null;
    platform.stop();
    this.render();
  }
  private openModal(modal: Modal): void {
    if (this.modal) this.modalStack.push(this.modal);
    else
      this.modalOpener =
        (document.activeElement as HTMLElement | null)?.closest<HTMLElement>(
          "[data-action]",
        )?.dataset.action ?? null;
    this.modal = modal;
    this.input?.clear();
    if (this.screen === "ACTIVE") {
      this.screen = "PAUSE";
      platform.stop();
    }
    this.render();
  }
  private closeModal(): void {
    this.modal = this.modalStack.pop() ?? null;
    if (!this.modal && this.screen === "PAUSE" && this.run)
      this.modal = "pause";
    if (!this.modal) {
      this.restoreFocus = this.modalOpener;
      this.modalOpener = null;
    }
    this.render();
  }
  private async settle(): Promise<void> {
    if (!this.run || this.settling) return;
    this.settling = true;
    const result = settleExtraction(this.save, this.run);
    this.receipt = result.receipt;
    this.pendingSettlement = true;
    const saved = await this.persist(result.save);
    if (saved) this.finishSettlement();
    else {
      this.modal = "save-pending";
      this.screen = "DIALOG";
      this.render();
    }
    this.settling = false;
  }
  private finishSettlement(): void {
    if (!this.run || !this.receipt) return;
    this.run.phase = "results";
    this.failure = false;
    this.screen = "RESULTS";
    this.modal = null;
    this.pendingSettlement = false;
    platform.stop();
    if (
      this.receipt.operationId === "LL01" &&
      !this.save.preferences.hintsDismissed.includes("tutorial-complete")
    ) {
      this.save.preferences.hintsDismissed.push("tutorial-complete");
      void this.persist(revision(this.save));
    }
    this.evaluateAds();
    this.render();
  }
  private evaluateAds(): void {
    if (!this.receipt || this.evaluatedReceipt === this.receipt.id) return;
    this.evaluatedReceipt = this.receipt.id;
    const reserved = reserveMidgame(
      this.save,
      this.receipt,
      flags,
      this.hostAds,
    );
    if (reserved) {
      void this.persist(revision(this.save));
      return;
    }
    const reward = rewardFor(this.save, this.receipt, flags, this.hostAds);
    if (reward) {
      this.reward = reward;
      markRewardShown(this.save, this.receipt.id);
      this.adStatus = "shown";
      void this.persist(revision(this.save));
    }
  }
  private fail(): void {
    if (!this.run || this.failure) return;
    this.failure = true;
    this.failureReason = this.run.failureReason ?? "Machine damage";
    this.screen = "RESULTS";
    this.modal = null;
    platform.stop();
    void this.persist(markFailure(this.save));
    this.render();
  }
  private continue(): void {
    if (!this.receipt) return;
    const receipt = this.receipt;
    if (this.reward && this.adStatus === "shown") {
      this.save.adSession.decisions[receipt.id] = "skipped";
      void this.persist(revision(this.save));
    }
    if (this.save.adSession.decisions[receipt.id] === "midgame-reserved") {
      if (!attemptMidgame(this.save, receipt.id)) {
        this.next();
        return;
      }
      void this.persist(revision(this.save));
      if (
        this.save.adSession.cohort === "treatment" &&
        flags.midgameTest &&
        flags.adsEnabled &&
        this.hostAds
      ) {
        this.requestAd("midgame");
        return;
      }
    }
    this.next();
  }
  private next(): void {
    if (!this.receipt) return;
    const next = nextOperation(this.receipt.operationId);
    if (next?.implemented) {
      this.start(next.id);
      return;
    }
    if (next) {
      this.mapDistrict = next.district;
      this.screen = "MAP";
      this.render();
    } else {
      this.screen = "HOME";
      this.render();
    }
  }
  private requestAd(type: "rewarded" | "midgame"): void {
    if (this.adRequest && !this.adRequest.settled) return;
    if (type === "rewarded" && this.adStatus !== "shown") return;
    const reward = this.reward;
    if (type === "rewarded" && !reward) return;
    const id = type === "rewarded" ? reward!.id : `midgame:${this.receipt!.id}`;
    platform.stop();
    this.screen = "AD_PENDING";
    this.adStatus = "pending";
    this.render();
    this.adRequest = new AdRequest(
      type,
      id,
      platform.sdk,
      (state) => {
        if (state === "started") {
          audio.set("ad", true);
          if (
            this.save.adSession.lastVideoStartActive === null ||
            this.save.adSession.activeCampaignSeconds >
              this.save.adSession.lastVideoStartActive
          )
            this.save.adSession.lastVideoStartActive =
              this.save.adSession.activeCampaignSeconds;
          void this.persist(revision(this.save));
        }
        if (state === "settled" || state === "error") audio.set("ad", false);
      },
      () => {
        if (type === "midgame") {
          this.screen = "RESULTS";
          this.next();
          return;
        }
        if (!reward) return;
        this.pendingGrant = reward;
        void this.grant(reward);
      },
      () => {
        if (type === "midgame") {
          this.screen = "RESULTS";
          this.next();
          return;
        }
        this.adStatus = "unavailable";
        if (this.receipt)
          this.save.adSession.decisions[this.receipt.id] = "unavailable";
        void this.persist(revision(this.save));
        this.screen = "RESULTS";
        this.render();
      },
    );
    this.adRequest.request();
  }
  private async grant(reward: Reward): Promise<void> {
    const result = grantReward(this.save, reward);
    const saved = await this.persist(result.save);
    if (saved) {
      this.pendingGrant = null;
      this.adStatus = "granted";
      this.screen = "RESULTS";
      this.render();
      this.toast(`Saved +${reward.scrap} scrap and 1 ${reward.component}.`);
    } else {
      this.modal = "save-pending";
      this.screen = "DIALOG";
      this.render();
    }
  }
  private retrySave(): void {
    if (this.pendingGrant) {
      void this.grant(this.pendingGrant);
      return;
    }
    if (this.pendingSave) {
      void this.persist(this.pendingSave).then((ok) => {
        if (ok && this.pendingSettlement) this.finishSettlement();
        else if (ok) {
          this.modal = null;
          this.screen = this.run ? "PAUSE" : "HOME";
          this.render();
        }
      });
    }
  }
  private modalKey = (e: KeyboardEvent): void => {
    if (!this.modal && this.screen !== "AD_PENDING") return;
    if (e.key === "Escape" && this.modal) {
      e.preventDefault();
      if (this.modal === "pause") this.resume();
      else if (this.modal !== "save-pending" && this.modal !== "recovery")
        this.closeModal();
      return;
    }
    if (e.key !== "Tab") return;
    const modal = this.root.querySelector<HTMLElement>(".modal");
    if (!modal) return;
    const items = [
      ...modal.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex='0']",
      ),
    ];
    if (!items.length) {
      e.preventDefault();
      modal.focus();
      return;
    }
    const first = items[0],
      last = items[items.length - 1],
      current = document.activeElement;
    if (e.shiftKey && (current === first || !modal.contains(current))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !modal.contains(current))) {
      e.preventDefault();
      first.focus();
    }
  };
  private click = (e: MouseEvent): void => {
    touchSession(this.save);
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-action]",
    );
    if (!target) return;
    const action = target.dataset.action!;
    if (action === "home") {
      if (this.screen === "ACTIVE" || this.screen === "PAUSE") this.park();
      else {
        this.screen = "HOME";
        this.modal = null;
        this.render();
      }
    } else if (action === "start") this.start();
    else if (action === "map") {
      if (this.screen === "ACTIVE") this.park();
      this.screen = "MAP";
      this.modal = null;
      this.render();
    } else if (action.startsWith("district:")) {
      this.mapDistrict = action.split(":")[1];
      this.render();
    } else if (action.startsWith("operation:"))
      this.start(action.split(":")[1]);
    else if (action === "workshop") {
      if (this.screen === "ACTIVE" || this.screen === "PAUSE") {
        this.toast("Finish or park this run before changing equipment.");
        return;
      }
      this.workshopReturn = this.screen === "RESULTS" ? "RESULTS" : "HOME";
      this.screen = "EQUIPMENT";
      this.modal = null;
      this.render();
    } else if (action === "back") {
      this.screen = this.workshopReturn;
      this.render();
    } else if (action === "pause") this.pause();
    else if (action === "resume") this.resume();
    else if (action === "park") this.park();
    else if (action === "abandon") this.openModal("abandon");
    else if (action === "confirm-abandon") {
      void this.persist(abandon(this.save));
      this.run = null;
      this.screen = "HOME";
      this.modal = null;
      this.modalStack = [];
      platform.stop();
      this.render();
    } else if (action === "settings") this.openModal("settings");
    else if (action === "help") this.openModal("help");
    else if (action === "close-modal") this.closeModal();
    else if (action === "continue") this.continue();
    else if (action === "retry" && this.run) this.start(this.run.operationId);
    else if (action === "retry-save") this.retrySave();
    else if (action === "reward") this.requestAd("rewarded");
    else if (action === "dash") this.input?.action("dash");
    else if (action === "interact") {
      if (this.run?.phase === "charging") this.input?.action("cancel");
      else this.input?.action("interact");
    } else if (action === "drop" && e.detail === 0) this.input?.action("drop");
    else if (action === "dismiss-hint") {
      const key = this.hintKey();
      if (key && !this.save.preferences.hintsDismissed.includes(key)) {
        this.save.preferences.hintsDismissed.push(key);
        void this.persist(revision(this.save));
        this.updateHud();
      }
    } else if (action === "dismiss-tour") {
      const key = (target.closest("[data-tour]") as HTMLElement | null)?.dataset
        .tour;
      if (
        key &&
        !this.save.preferences.hintsDismissed.includes(`tour:${key}`)
      ) {
        this.save.preferences.hintsDismissed.push(`tour:${key}`);
        void this.persist(revision(this.save));
      }
      if (this.screen === "ACTIVE") {
        this.updateHud();
        this.root
          .querySelector<HTMLCanvasElement>("#arena-canvas")
          ?.focus({ preventScroll: true });
      } else this.render();
    } else if (action === "replay-hints") {
      this.save.preferences.hintsDismissed = [];
      void this.persist(revision(this.save));
      this.toast("Tutorial hints reset.");
    } else if (action.startsWith("priority:")) {
      const priority = action.split(":")[1] as Loadout["priority"];
      void this.persist(equip(this.save, { priority })).then((ok) => {
        if (ok) this.render();
      });
    } else if (action.startsWith("equip:")) {
      const [, kind, id] = action.split(":");
      try {
        const change: Partial<Loadout> = {};
        if (kind === "rig") change.rig = id as RigId;
        if (kind === "tool") change.tool = id as ToolId;
        if (kind === "device") {
          const d = deviceById[id as DeviceId];
          if (d.slot === "A") change.deviceA = d.id;
          else change.deviceB = d.id;
        }
        if (kind === "module") change.module = id as ModuleId;
        void this.persist(equip(this.save, change)).then((ok) => {
          if (ok) {
            this.render();
            this.toast(`${itemById[id].name} equipped.`);
          }
        });
      } catch (error) {
        this.toast(
          error instanceof Error ? error.message : "Cannot equip.",
          true,
        );
      }
    } else if (action.startsWith("buy:")) {
      try {
        void this.persist(purchase(this.save, action.split(":")[1])).then(
          (ok) => {
            if (ok) {
              this.render();
              this.toast("Purchase saved.");
            }
          },
        );
      } catch (error) {
        this.toast(
          error instanceof Error ? error.message : "Cannot purchase.",
          true,
        );
      }
    } else if (action.startsWith("preset-save:")) {
      const index = Number(action.split(":")[1]);
      const next = revision(this.save);
      next.loadouts[index] = structuredClone(next.equipped);
      void this.persist(next).then((ok) => {
        if (ok) this.toast(`Preset 0${index + 1} saved.`);
      });
    } else if (action.startsWith("preset-load:")) {
      const index = Number(action.split(":")[1]);
      try {
        void this.persist(equip(this.save, this.save.loadouts[index])).then(
          (ok) => {
            if (ok) {
              this.render();
              this.toast(`Preset 0${index + 1} loaded.`);
            }
          },
        );
      } catch (error) {
        this.toast(
          error instanceof Error ? error.message : "Preset unavailable.",
          true,
        );
      }
    } else if (action === "retry-load") {
      void this.boot();
    } else if (action === "confirm-reset") {
      if (!this.resetConfirmed) {
        this.resetConfirmed = true;
        this.toast("Confirm once more to start a new profile.", true);
        return;
      }
      this.save = freshSave();
      this.modal = null;
      this.modalStack = [];
      void this.persist(this.save);
      this.autoStartFirstRun();
    }
  };
  private change = (e: Event): void => {
    const input = e.target as HTMLInputElement;
    if (!input.dataset.setting) return;
    const key = input.dataset.setting as keyof SaveDocument["preferences"];
    if (typeof this.save.preferences[key] === "boolean") {
      (this.save.preferences as unknown as Record<string, boolean>)[key] =
        input.checked;
      this.applyPreferences();
      void this.persist(revision(this.save));
    }
  };
  private pointerDown = (e: PointerEvent): void => {
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-action="drop"]',
    );
    if (!target || !this.input) return;
    target.setPointerCapture(e.pointerId);
    target.classList.add("holding");
    this.input.holdDrop(true);
  };
  private pointerUp = (e: PointerEvent): void => {
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-action="drop"]',
    );
    if (!target) return;
    target.classList.remove("holding");
    this.input?.holdDrop(false);
  };
  private hintKey(): string | null {
    if (!this.run) return null;
    if (this.run.operationId === "LL01") {
      if (this.run.enemies.some((e) => e.phase !== "disabled"))
        return "LL01:drive";
      if (!this.run.chain.includes("LL01-B01")) return "LL01:hook";
      if (this.run.chain.length === 1) return "LL01:optional";
      return "LL01:extract";
    }
    return "LL02:sockets";
  }
  private updateHud(): void {
    if (!this.run || !this.root.querySelector("#arena-canvas")) return;
    const r = this.run;
    const canvas = this.root.querySelector<HTMLCanvasElement>("#arena-canvas");
    if (canvas && (flags.flavor === "local" || flags.flavor === "qa")) {
      canvas.dataset.rigX = r.rig.pos.x.toFixed(3);
      canvas.dataset.rigY = r.rig.pos.y.toFixed(3);
      canvas.dataset.phase = r.phase;
      canvas.dataset.cargo = String(r.chain.length);
    }
    const set = (id: string, text: string) => {
      const el = this.root.querySelector<HTMLElement>(`#${id}`);
      if (el) el.textContent = text;
    };
    set("objective-text", r.objective.text);
    set(
      "objective-progress",
      r.operationId === "LL02"
        ? `${r.objective.progress} / 2 SOCKETS`
        : r.objective.done
          ? "GATE A READY"
          : "B01 REQUIRED",
    );
    set("hp-value", `${r.rig.hp} / ${r.rig.maxHp}`);
    set(
      "cargo-value",
      `${r.chain.length} / ${rigById[r.loadout.rig].capacity}`,
    );
    set("power-value", `${r.power.total} / 5`);
    set("speed-value", `${speedFor(r).toFixed(2)} m/s`);
    set("turn-value", `${Math.round(turnResponse(r) * 1000)} ms`);
    set("dash-value", `${dashCooldown(r).toFixed(2)} s`);
    for (const slot of ["A", "B"] as const) {
      const el = this.root.querySelector<HTMLElement>(
        `#device-${slot.toLowerCase()}`,
      );
      if (el) {
        el.textContent = r.power[slot] ? "ONLINE" : "OFFLINE";
        el.classList.toggle("online", r.power[slot]);
      }
    }
    const dash = this.root.querySelector<HTMLButtonElement>("#dash-btn");
    if (dash) {
      dash.disabled = r.rig.dashCooldown > 0;
      dash.querySelector("small")!.textContent =
        r.rig.dashCooldown > 0 ? `${r.rig.dashCooldown.toFixed(1)} s` : "SPACE";
    }
    const hook = this.root.querySelector<HTMLButtonElement>("#hook-btn");
    if (hook) {
      const gate = gateEligible(r);
      hook.disabled = !gate && !nearestBattery(r);
      hook.querySelector("strong")!.textContent =
        r.phase === "charging"
          ? `Cancel ${Math.max(0, 3 - r.extraction.progress).toFixed(1)}s`
          : gate
            ? "Extract"
            : "Hook";
      hook.querySelector("small")!.textContent = gate ? "3 s HOLD" : "E";
    }
    const drop = this.root.querySelector<HTMLButtonElement>("#drop-btn");
    if (drop) drop.disabled = r.chain.length === 0;
    const key = this.hintKey(),
      hint = this.root.querySelector<HTMLElement>("#hint"),
      tour = this.root.querySelector<HTMLElement>("#tour-card"),
      premise = this.root.querySelector<HTMLElement>("#premise-card");
    if (premise)
      premise.hidden = this.save.preferences.hintsDismissed.includes(
        "tour:premise",
      );
    const premiseActive = !!premise && !premise.hidden;
    const tourActive =
      !premiseActive &&
      !!tour &&
      !this.save.preferences.hintsDismissed.includes("tour:hud");
    const guideActive = premiseActive || tourActive;
    if (tour) tour.hidden = !tourActive;
    if (hint && key) {
      hint.hidden =
        guideActive || this.save.preferences.hintsDismissed.includes(key);
      const hints: Record<string, [string, string, string]> = {
        "LL01:drive": [
          "01",
          "Drive the rig",
          "WASD or arrows. The tool fires automatically.",
        ],
        "LL01:hook": [
          "02",
          "Hook B01",
          "Drive within 2.2 m, then press E. The first cell powers device A.",
        ],
        "LL01:optional": [
          "03",
          "Optional B02",
          "A second cell powers device B. The wide bypass gives you room.",
        ],
        "LL01:extract": [
          "04",
          "Extract at Gate A",
          "Enter the ring and press E. Hold position for 3 seconds.",
        ],
        "LL02:sockets": [
          "01",
          "Restore two sockets",
          "Hook a cell and drive it into each ring; installation is automatic.",
        ],
      };
      const data = hints[key];
      if (data) {
        set("hint-index", data[0]);
        set("hint-title", data[1]);
        set("hint-text", data[2]);
      }
    }
  }
  private events(events: GameEvent[]): void {
    for (const event of events) {
      if (
        [
          "hook",
          "drop",
          "release",
          "strain-warning",
          "invalid-hook",
          "invalid-drop",
          "enemy-disabled",
          "gate-ready",
          "extraction-start",
          "extraction-cancel",
          "socket",
          "defeat",
        ].includes(event.type) &&
        event.message
      )
        this.toast(
          event.message,
          event.type === "strain-warning" || event.type === "defeat",
        );
      if (["hook", "release", "socket", "enemy-disabled"].includes(event.type))
        this.checkpoint();
    }
  }
  private frame = (now: number): void => {
    const dt = Math.min(0.25, (now - this.last) / 1000);
    this.last = now;
    const active =
      this.screen === "ACTIVE" &&
      !this.modal &&
      !this.orientationBlocked &&
      !document.hidden;
    if (active && this.run) {
      this.clock.advance(dt, () => {
        const input = this.input?.take() ?? { x: 0, y: 0 };
        const counted = ["active", "gate_ready", "charging"].includes(
          this.run!.phase,
        );
        step(this.run!, input);
        if (counted) advanceCampaignTime(this.save, STEP);
        this.events(this.run!.events.splice(0));
        if (this.run!.phase === "receiptPending") {
          void this.settle();
          return false;
        }
        if (this.run!.phase === "failed") {
          this.fail();
          return false;
        }
      });
    } else this.clock.reset();
    if (now - this.hudAt > 100) {
      this.updateHud();
      this.hudAt = now;
    }
    if (this.renderer) {
      if (this.screen === "HOME" || this.screen === "LOADING")
        this.renderer.draw(this.preview, 1, dt, true);
      else if (this.run)
        this.renderer.draw(
          this.run,
          active ? this.clock.accumulator / STEP : 1,
          dt,
          false,
        );
    }
    requestAnimationFrame(this.frame);
  };
  private orientation = (): void => {
    const blocked =
      window.matchMedia("(pointer: coarse)").matches &&
      window.innerHeight > window.innerWidth;
    if (blocked && !this.orientationBlocked) {
      this.orientationBlocked = true;
      if (this.screen === "ACTIVE") this.pause();
      this.input?.clear();
    } else if (!blocked) {
      const resumeFirst = this.orientationBlocked && this.pendingFirstStart;
      this.orientationBlocked = false;
      if (resumeFirst) {
        this.pendingFirstStart = false;
        this.start("LL01");
      }
    }
    const gate = this.root.querySelector<HTMLElement>("#orientation");
    if (gate) gate.hidden = !blocked;
    this.input?.setActive(
      this.screen === "ACTIVE" &&
        !this.modal &&
        !this.orientationBlocked &&
        !document.hidden,
    );
  };
  private visibility = (): void => {
    if (document.hidden) {
      audio.set("visibility", true);
      if (this.screen === "ACTIVE") this.pause();
      this.checkpoint(true);
    } else audio.set("visibility", false);
  };
  private pagehide = (): void => {
    this.checkpoint(true);
  };
  private toast(message: string, danger = false): void {
    const host = this.root.querySelector("#toasts");
    if (!host) return;
    while (host.children.length >= 3) host.firstElementChild?.remove();
    const el = document.createElement("div");
    el.className = `toast${danger ? " danger" : ""}`;
    el.textContent = message;
    host.append(el);
    setTimeout(() => el.remove(), 2400);
  }
}
