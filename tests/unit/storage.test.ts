import { afterEach, describe, expect, it, vi } from "vitest";
import { freshSave, SAVE_KEY } from "../../src/game/save";
import { LocalStore, PlatformStore } from "../../src/platform/storage";

const data = new Map<string, string>();
const storage = {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => {
    data.set(key, value);
  },
  removeItem: (key: string) => {
    data.delete(key);
  },
  clear: () => data.clear(),
};
vi.stubGlobal("localStorage", storage);
afterEach(() => data.clear());

describe("save fallback", () => {
  it("recovers the last valid snapshot when latest is corrupt", async () => {
    const store = new LocalStore("local");
    const save = freshSave("storage-test");
    await store.save(save);
    save.wallet.scrap = 95;
    await store.save(save);
    data.set("local:last-light-salvage:save:v1", "{bad");
    const loaded = await store.load();
    expect(loaded.save.wallet.scrap).toBe(0);
    expect(loaded.warning).toContain("recovered");
  });
  it("recovers the platform backup under the same public key", async () => {
    const platform = new Map<string, string>();
    const sdk = {
      data: {
        getItem: async (key: string) => platform.get(key) ?? null,
        setItem: async (key: string, value: string) => {
          platform.set(key, value);
        },
      },
    };
    const first = new PlatformStore(sdk);
    const save = freshSave("platform-test");
    await first.save(save);
    save.wallet.scrap = 95;
    await first.save(save);
    expect(platform.has(`${SAVE_KEY}:backup`)).toBe(true);
    platform.set(SAVE_KEY, "{bad");
    const recovered = await new PlatformStore(sdk).load();
    expect(recovered.save.wallet.scrap).toBe(0);
    expect(recovered.warning).toContain("recovered");
    expect(platform.get(SAVE_KEY)).toBe("{bad");
  });
  it("quarantines invalid data without silently overwriting it", async () => {
    const store = new LocalStore("local");
    data.set("local:last-light-salvage:save:v1", "{bad");
    const loaded = await store.load();
    expect(loaded.quarantined).toBe("{bad");
    expect(data.get("local:last-light-salvage:save:v1")).toBe("{bad");
  });
});
