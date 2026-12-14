import { audio } from "../audio/buses";
import {
  bindAudioGestures,
  playSfx,
  setMusicWanted,
  syncAudio,
} from "../audio/synth";
import { gadgetById, itemById } from "../content/catalog";
import type { GadgetId, ModuleId, RigId, ToolId } from "../content/catalog";
import {
  finaleOf,
  nextOperation,
  operationById,
  type DistrictId,
} from "../content/operations";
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
  settleSurvival,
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
  createRun,
  createSurvivalRun,
  dashCooldown,
  gateEligible,
  restoreRun,
  STEP,
  step,
  type GameEvent,
  type RunState,
} from "../sim/simulation";
import { FixedClock } from "../sim/clock";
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
  private preview = createRun("LB01", defaultLoadout(), 73129, "preview");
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
    bindAudioGestures();
    this.root.addEventListener("click", this.click);
    this.root.addEventListener("change", this.change);
    this.root.addEventListener("keydown", this.modalKey);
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
    for (const e of this.preview.enemies.slice(0, 2)) {
      e.spawned = true;
      e.phase = "approach";
    }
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
    this.start("LB01");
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
        ? ui.failure(
            this.failureReason,
            this.run?.scrapCollected ?? 0,
            this.save,
            this.canRevive(),
            this.run?.mode === "survival",
          )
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
    setMusicWanted(
      this.screen !== "LOADING" && this.screen !== "AD_PENDING",
    );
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
    syncAudio();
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
      : operationById.LB01;
    const operation = id ?? next?.id ?? "LB01";
    if (!operationById[operation]?.implemented) {
      this.toast("That breach point is not open yet.");
      return;
    }
    if (!this.save.unlocks.includes(operation) && operation !== "LB01") {
      this.toast(
        `Clear ${operationById[operation]?.name ?? "the preceding operation"} first.`,
      );
      return;
    }
    if (this.save.checkpoint && id && this.save.checkpoint.operationId !== id) {
      this.toast("Continue or abandon the parked run before starting another.");
      return;
    }
    this.run = createRun(
      operation,
      this.save.equipped,
      operation === "LB01" ? 73129 : 83129,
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
  private startSurvival(district: DistrictId): void {
    if (this.orientationBlocked) {
      this.toast("Rotate to landscape before starting.");
      return;
    }
    const finale = finaleOf(district);
    if (!this.save.firstClearKeys.includes(finale)) {
      this.toast("Clear this district's finale to open Survival.");
      return;
    }
    if (this.save.checkpoint) {
      this.toast("Park or abandon the parked run before starting Survival.");
      return;
    }
    this.run = createSurvivalRun(
      district,
      this.save.equipped,
      91731,
      `surv-${district}-${Date.now().toString(36)}`,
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
    const result =
      this.run.mode === "survival"
        ? settleSurvival(this.save, this.run)
        : settleExtraction(this.save, this.run);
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
    if (this.receipt.mode !== "survival") {
      if (
        this.receipt.operationId === "LB01" &&
        !this.save.preferences.hintsDismissed.includes("tutorial-complete")
      ) {
        this.save.preferences.hintsDismissed.push("tutorial-complete");
        void this.persist(revision(this.save));
      }
      this.evaluateAds();
    }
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
  private requestAd(type: "rewarded" | "midgame" | "revive"): void {
    if (this.adRequest && !this.adRequest.settled) return;
    if (type === "rewarded" && this.adStatus !== "shown") return;
    const reward = this.reward;
    if (type === "rewarded" && !reward) return;
    if (type === "revive" && (!this.run || this.run.reviveUsed)) return;
    const id =
      type === "rewarded"
        ? reward!.id
        : type === "revive"
          ? `revive:${this.run!.runId}`
          : `midgame:${this.receipt!.id}`;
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
        if (type === "revive") {
          this.reviveGrant();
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
        if (type === "revive") {
          this.adStatus = "none";
          this.screen = "RESULTS";
          this.render();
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
    // Escape is intentionally NOT bound anywhere (docs/06: the browser
    // keeps it for fullscreen exit). Modals close through their buttons.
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
    playSfx("ui");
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
    } else if (action.startsWith("survival:")) {
      if (this.screen === "ACTIVE" || this.screen === "PAUSE") this.park();
      this.startSurvival(action.split(":")[1] as DistrictId);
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
    else if (action === "retry" && this.run) {
      if (this.run.mode === "survival" && this.run.survival)
        this.startSurvival(this.run.survival.district);
      else this.start(this.run.operationId);
    }
    else if (action === "retry-save") this.retrySave();
    else if (action === "reward") this.requestAd("rewarded");
    else if (action === "dash") this.input?.action("dash");
    else if (action === "interact") this.input?.action("interact");
    else if (action === "gadget") this.input?.action("gadget");
    else if (action === "revive") this.requestAd("revive");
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
        if (kind === "gadget") change.gadget = id as GadgetId;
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
              playSfx("purchase");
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
  private hintKey(): string | null {
    if (!this.run) return null;
    if (this.run.mode === "survival") {
      if (this.run.objective.done) return "survival:bank";
      if (!this.run.gadgetUsed) return "survival:gadget";
      return "survival:hold";
    }
    if (this.run.operationId === "LB01") {
      if (this.run.machinesDisabled === 0) return "LB01:engage";
      if (this.run.objective.done) return "LB01:extract";
      if (!this.run.gadgetUsed) return "LB01:gadget";
      return null;
    }
    return "LB02:push";
  }
  private canRevive(): boolean {
    return (
      flags.flavor === "crazygames-full" &&
      flags.adsEnabled &&
      this.hostAds &&
      !!this.run &&
      !this.run.reviveUsed
    );
  }
  private reviveGrant(): void {
    const r = this.run;
    if (!r || !this.failure) return;
    r.rig.hp = Math.max(1, Math.ceil(r.rig.maxHp * 0.5));
    r.rig.invulnerability = 1.5;
    r.reviveUsed = true;
    r.phase = r.objective.done ? "gate_ready" : "active";
    r.failureReason = null;
    this.failure = false;
    this.failureReason = "";
    this.screen = "ACTIVE";
    this.modal = null;
    this.clock.reset();
    this.render();
    platform.start();
    void this.persist(setCheckpoint(this.save, r));
    this.root
      .querySelector<HTMLCanvasElement>("#arena-canvas")
      ?.focus({ preventScroll: true });
    this.toast("Field repair complete — 50% hull restored.");
  }
  private updateHud(): void {
    if (!this.run || !this.root.querySelector("#arena-canvas")) return;
    const r = this.run;
    const canvas = this.root.querySelector<HTMLCanvasElement>("#arena-canvas");
    if (canvas && (flags.flavor === "local" || flags.flavor === "qa")) {
      canvas.dataset.rigX = r.rig.pos.x.toFixed(3);
      canvas.dataset.rigY = r.rig.pos.y.toFixed(3);
      canvas.dataset.phase = r.phase;
      canvas.dataset.kills = String(r.machinesDisabled);
      canvas.dataset.hp = String(Math.ceil(r.rig.hp));
      if (this.renderer) {
        const rs = this.renderer.screen(r.rig.pos);
        canvas.dataset.rigSX = rs.x.toFixed(1);
        canvas.dataset.rigSY = rs.y.toFixed(1);
        const a0 = this.renderer.screen({ x: 0, y: 0 });
        const a1 = this.renderer.screen({ x: r.arena.width, y: 0 });
        canvas.dataset.arenaX0 = a0.x.toFixed(1);
        canvas.dataset.arenaX1 = a1.x.toFixed(1);
      }
      let target: (typeof r.enemies)[number] | undefined;
      let bestDist = Infinity;
      for (const e of r.enemies) {
        if (!e.spawned || e.phase === "disabled") continue;
        const d = Math.hypot(e.pos.x - r.rig.pos.x, e.pos.y - r.rig.pos.y);
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }
      if (target && this.renderer) {
        const sp = this.renderer.screen(target.pos);
        canvas.dataset.enemySX = sp.x.toFixed(1);
        canvas.dataset.enemySY = sp.y.toFixed(1);
        canvas.dataset.enemyX = target.pos.x.toFixed(3);
        canvas.dataset.enemyY = target.pos.y.toFixed(3);
      } else {
        delete canvas.dataset.enemySX;
        delete canvas.dataset.enemySY;
        delete canvas.dataset.enemyX;
        delete canvas.dataset.enemyY;
      }
    }
    const set = (id: string, text: string) => {
      const el = this.root.querySelector<HTMLElement>(`#${id}`);
      if (el) el.textContent = text;
    };
    set("objective-text", r.objective.text);
    const survival = r.mode === "survival";
    const alive = r.enemies.filter(
      (e) => e.spawned && e.phase !== "disabled",
    ).length;
    set(
      "objective-progress",
      survival
        ? r.objective.done
          ? "BANK READY"
          : `WAVE ${r.survival?.wave ?? 0} · BANKED ${r.survival?.cleared ?? 0}`
        : r.objective.done
          ? "GATE READY"
          : `${r.machinesDisabled} / ${r.objective.total} DISABLED`,
    );
    set("hp-value", `${r.rig.hp} / ${r.rig.maxHp}`);
    set("scrap-value", String(r.scrapCollected));
    set(
      "hostiles-value",
      String(survival ? alive : Math.max(0, r.objective.total - r.machinesDisabled)),
    );
    set(
      "kills-value",
      survival
        ? `WAVE ${r.survival?.wave ?? 0} · BANKED ${r.survival?.cleared ?? 0}`
        : `${r.machinesDisabled} / ${r.objective.total}`,
    );
    set("field-scrap-value", String(r.scrapCollected));
    set(
      "extract-value",
      r.phase === "charging"
        ? `HOLD ${Math.max(0, 3 - r.extraction.progress).toFixed(1)}s`
        : gateEligible(r)
          ? "READY — HOLD E"
          : "LOCKED",
    );
    set(
      "gadget-value",
      r.cooldowns.gadget > 0 ? `${r.cooldowns.gadget.toFixed(1)} s` : "READY",
    );
    set("dash-value", `${dashCooldown(r).toFixed(2)} s`);
    const dash = this.root.querySelector<HTMLButtonElement>("#dash-btn");
    if (dash) {
      dash.disabled = r.rig.dashCooldown > 0;
      dash.querySelector("small")!.textContent =
        r.rig.dashCooldown > 0 ? `${r.rig.dashCooldown.toFixed(1)} s` : "SPACE";
    }
    const gadget = this.root.querySelector<HTMLButtonElement>("#gadget-btn");
    if (gadget) {
      gadget.disabled = r.cooldowns.gadget > 0;
      const gName = gadgetById[r.loadout.gadget ?? "emp-pulse"]?.name ?? "Gadget";
      gadget.querySelector("strong")!.textContent = gName;
      gadget.querySelector("small")!.textContent =
        r.cooldowns.gadget > 0 ? `${r.cooldowns.gadget.toFixed(1)} s` : "Q";
    }
    const interact = this.root.querySelector<HTMLButtonElement>("#interact-btn");
    if (interact) {
      const gate = gateEligible(r);
      interact.disabled = !gate && r.phase !== "charging";
      const verb = r.mode === "survival" ? "Banking" : "Extracting";
      const idle = r.mode === "survival" ? "Bank haul" : "Extract";
      interact.querySelector("strong")!.textContent =
        r.phase === "charging"
          ? `${verb} ${Math.max(0, 3 - r.extraction.progress).toFixed(1)}s`
          : gate
            ? idle
            : "Interact";
      interact.querySelector("small")!.textContent = gate ? "3 s HOLD" : "E";
    }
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
    if (hint) {
      hint.hidden = guideActive || !key ||
        this.save.preferences.hintsDismissed.includes(`hint:${key}`);
      const hints: Record<string, [string, string, string]> = {
        "LB01:engage": [
          "01",
          "Move and fire",
          "WASD to move, mouse to aim, hold left click to fire.",
        ],
        "LB01:gadget": [
          "02",
          "EMP Pulse",
          "Q stuns everything within 4.5 m — use it when they close in.",
        ],
        "LB01:extract": [
          "03",
          "Extract",
          "All machines down? Reach the gate and hold E for 3 seconds.",
        ],
        "LB02:push": [
          "01",
          "Clear the floor",
          "Four hostiles this time. Cover blocks their fire — flank and extract.",
        ],
        "survival:hold": [
          "01",
          "Survive the waves",
          "Machines come in waves. Bank at the gate during a supply window.",
        ],
        "survival:gadget": [
          "02",
          "Use your gadget",
          "Q fires your gadget — EMP, Frag or Barrier. It buys breathing room.",
        ],
        "survival:bank": [
          "03",
          "Bank the haul",
          "Supply window open — hold E at the gate to bank waves and scrap.",
        ],
      };
      const data = key ? hints[key] : undefined;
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
          "enemy-disabled",
          "gate-ready",
          "extraction-start",
          "extraction-cancel",
          "extraction-complete",
          "emp",
          "warning",
          "defeat",
        ].includes(event.type) &&
        event.message
      )
        this.toast(
          event.message,
          event.type === "warning" || event.type === "defeat",
        );
      const sfx: Record<string, Parameters<typeof playSfx>[0]> = {
        fire: "fire",
        "enemy-fire": "enemy-fire",
        hit: "hit",
        "enemy-disabled": "kill",
        emp: "emp",
        dash: "dash",
        "gate-ready": "ready",
        "extraction-start": "extract-start",
        "extraction-complete": "extract-complete",
        damage: "hurt",
        warning: "warning",
        defeat: "defeat",
        spawn: "spawn",
        "wave-start": "wave",
        "supply-window": "ready",
        frag: "frag",
        barrier: "barrier",
      };
      if (event.type === "pickup")
        playSfx(event.data?.kind === "component" ? "component" : "pickup");
      else if (sfx[event.type]) playSfx(sfx[event.type]);
      if (["enemy-disabled", "gate-ready"].includes(event.type))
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
        input.assist = this.save.preferences.aimAssist;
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
        this.start("LB01");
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
