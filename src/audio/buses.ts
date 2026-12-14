export type MuteReason = "player" | "platform" | "ad" | "visibility";
export class AudioBuses {
  private reasons = new Set<MuteReason>();
  private settings = { music: false, sound: false, master: false };
  /** Registered by the synth layer; fires whenever mute state changes. */
  onChange?: () => void;
  set(reason: MuteReason, muted: boolean): void {
    if (muted) this.reasons.add(reason);
    else this.reasons.delete(reason);
    this.onChange?.();
  }
  setPlayer(settings: {
    music: boolean;
    sound: boolean;
    master: boolean;
  }): void {
    this.settings = settings;
    this.set("player", settings.master);
    this.onChange?.();
  }
  muted(): boolean {
    return this.reasons.size > 0;
  }
  musicMuted(): boolean {
    return this.muted() || this.settings.music;
  }
  soundMuted(): boolean {
    return this.muted() || this.settings.sound;
  }
}
// No synthesized or substitute audio here: bus state only. WebAudio cues
// live in ./synth and register through onChange; Flow audio files later
// connect to the same buses.
export const audio = new AudioBuses();
