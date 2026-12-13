import { describe, expect, it } from "vitest";
import { AudioBuses } from "../../src/audio/buses";

describe("mute reasons", () => {
  it("ad and platform mute never overwrite player mute", () => {
    const audio = new AudioBuses();
    audio.setPlayer({ music: false, sound: false, master: true });
    audio.set("ad", true);
    audio.set("ad", false);
    expect(audio.muted()).toBe(true);
    audio.setPlayer({ music: false, sound: false, master: false });
    audio.set("platform", true);
    expect(audio.muted()).toBe(true);
    audio.set("platform", false);
    expect(audio.muted()).toBe(false);
  });
});
