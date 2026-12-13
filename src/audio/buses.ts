export type MuteReason = "player" | "platform" | "ad" | "visibility";
export class AudioBuses {
  private reasons = new Set<MuteReason>();
  private settings = { music: false, sound: false, master: false };
  set(reason: MuteReason, muted: boolean): void {
    if (muted) this.reasons.add(reason);
    else this.reasons.delete(reason);
  }
  setPlayer(settings: {
    music: boolean;
    sound: boolean;
    master: boolean;
  }): void {
    this.settings = settings;
    this.set("player", settings.master);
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
// No synthesized or substitute audio: approved Flow cues will be registered here.
export const audio = new AudioBuses();
