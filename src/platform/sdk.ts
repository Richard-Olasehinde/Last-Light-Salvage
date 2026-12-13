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
    const global = window as unknown as { CrazyGames?: { SDK?: SDK } };
    if (!global.CrazyGames?.SDK) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 8000);
        const script = document.createElement("script");
        script.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
        script.async = true;
        script.onload = () => {
          clearTimeout(timer);
          resolve();
        };
        script.onerror = () => {
          clearTimeout(timer);
          resolve();
        };
        document.head.append(script);
      });
    }
    this.sdk = (
      window as unknown as { CrazyGames?: { SDK?: SDK } }
    ).CrazyGames?.SDK;
    if (!this.sdk?.init) return;
    try {
      await Promise.race([
        this.sdk.init(),
        new Promise<void>((_, reject) =>
          setTimeout(() => reject(new Error("SDK init timed out")), 8000),
        ),
      ]);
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
