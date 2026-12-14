export type Flavor = "local" | "qa" | "crazygames-basic" | "crazygames-full";
export interface BuildFlags {
  flavor: Flavor;
  adsEnabled: boolean;
  baselineRewarded: boolean;
  targetedWorkshopReward: boolean;
  midgameTest: boolean;
  buildId: string;
}
const bool = (value: string | undefined, fallback: boolean) =>
  value === undefined ? fallback : value === "true";
export const flags: BuildFlags = {
  flavor: (import.meta.env.VITE_BUILD_FLAVOR as Flavor) || "local",
  adsEnabled: bool(import.meta.env.VITE_ADS_ENABLED, false),
  baselineRewarded: bool(import.meta.env.VITE_REWARDED_BASELINE, true),
  targetedWorkshopReward: bool(
    import.meta.env.VITE_TARGETED_WORKSHOP_REWARD,
    false,
  ),
  midgameTest: bool(import.meta.env.VITE_MIDGAME_TEST, false),
  buildId: __BUILD_ID__,
};
export interface AdCallbacks {
  adStarted?: () => void;
  adFinished?: () => void;
  adError?: (error: unknown) => void;
}
export interface SDK {
  init?: () => Promise<void>;
  game?: {
    gameplayStart?: () => void;
    gameplayStop?: () => void;
    loadingStart?: () => void;
    loadingStop?: () => void;
    settings?: { muteAudio?: boolean };
    addSettingsListener?: (
      fn: (settings: { muteAudio?: boolean }) => void,
    ) => () => void;
  };
  ad?: {
    requestAd?: (type: "rewarded" | "midgame", callbacks: AdCallbacks) => void;
    hasAdblock?: () => Promise<boolean>;
  };
  user?: {
    addAuthListener?: (fn: (user: unknown) => void) => () => void;
    systemInfo?: { device?: { type?: string }; locale?: string };
  };
  data?: {
    init?: () => Promise<void>;
    getItem?: (key: string) => Promise<string | null>;
    setItem?: (key: string, value: string) => Promise<void>;
  };
}
export class Platform {
  sdk: SDK | undefined;
  available = false;
  private playing = false;
  private listener?: () => void;
  private initialized = false;
  onSettings?: (muted: boolean) => void;
  onProfileChange?: () => void;
  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    if (flags.flavor === "local" || flags.flavor === "qa") return;
    // Packaged CrazyGames builds ship the official SDK as a static
    // <script> tag in index.html (see scripts/package-launch.mjs); here we
    // only wait passively for it and never inject — keeps the bundle free
    // of dynamic script creation and lets the SDK init before first paint.
    const global = () =>
      (window as unknown as { CrazyGames?: { SDK?: SDK } }).CrazyGames?.SDK;
    if (!global()) {
      await new Promise<void>((resolve) => {
        const started = Date.now();
        const poll = (): void => {
          if (global() || Date.now() - started > 8000) resolve();
          else setTimeout(poll, 100);
        };
        poll();
      });
    }
    this.sdk = global();
    if (!this.sdk?.init) return;
    try {
      await Promise.race([
        this.sdk.init(),
        new Promise<void>((_, reject) =>
          setTimeout(() => reject(new Error("SDK init timed out")), 8000),
        ),
      ]);
      // CrazyGames Data API requires an explicit init before get/set — the
      // PlatformStore save path depends on it (Phase: Data Module = Yes).
      try {
        await Promise.race([
          this.sdk.data?.init?.() ?? Promise.resolve(),
          new Promise<void>((_, reject) =>
            setTimeout(() => reject(new Error("data init timed out")), 4000),
          ),
        ]);
      } catch {}
      this.available = true;
      this.listener = this.sdk.game?.addSettingsListener?.((settings) =>
        this.onSettings?.(!!settings.muteAudio),
      );
      this.onSettings?.(!!this.sdk.game?.settings?.muteAudio);
      this.sdk.user?.addAuthListener?.(() => this.onProfileChange?.());
    } catch {
      this.available = false;
    }
  }
  start(): void {
    if (this.playing) return;
    this.playing = true;
    try {
      this.sdk?.game?.gameplayStart?.();
    } catch {}
  }
  stop(): void {
    if (!this.playing) return;
    this.playing = false;
    try {
      this.sdk?.game?.gameplayStop?.();
    } catch {}
  }
  loading(start: boolean): void {
    try {
      if (start) this.sdk?.game?.loadingStart?.();
      else this.sdk?.game?.loadingStop?.();
    } catch {}
  }
  destroy(): void {
    this.listener?.();
    this.stop();
  }
}
export const platform = new Platform();
