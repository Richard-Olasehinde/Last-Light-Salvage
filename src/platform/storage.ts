import { migrate, SAVE_KEY, freshSave } from "../game/save";
import type { SaveDocument } from "../game/types";
import type { Flavor } from "./sdk";
export interface Loaded {
  save: SaveDocument;
  warning?: string;
  quarantined?: string;
  persistent: boolean;
}
export interface SaveStore {
  load(): Promise<Loaded>;
  save(doc: SaveDocument): Promise<void>;
  status: string;
}
const decode = (raw: string): SaveDocument => migrate(JSON.parse(raw));
export class LocalStore implements SaveStore {
  status = "Local save · this browser";
  constructor(flavor: Flavor) {
    this.key = flavor === "local" ? `local:${SAVE_KEY}` : `qa:${SAVE_KEY}`;
    this.backup = `${this.key}:backup`;
    this.status =
      flavor === "qa"
        ? "QA save · separate namespace"
        : "Local save · this browser";
  }
  private key: string;
  private backup: string;
  async load(): Promise<Loaded> {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(this.key);
    } catch {
      this.status = "Storage unavailable · session only";
      return {
        save: freshSave(),
        warning: "Browser storage is unavailable. This session cannot persist.",
        persistent: false,
      };
    }
    if (!raw) return { save: freshSave(), persistent: true };
    try {
      return { save: decode(raw), persistent: true };
    } catch (error) {
      let backup: string | null = null;
      try {
        backup = localStorage.getItem(this.backup);
      } catch {}
      if (backup) {
        try {
          const save = decode(backup);
          return {
            save,
            warning:
              "Latest save was invalid; recovered the last valid snapshot.",
            persistent: true,
          };
        } catch {}
      }
      return {
        save: freshSave(),
        warning: `Save could not be read: ${error instanceof Error ? error.message : "unknown error"}. Nothing was overwritten.`,
        quarantined: raw,
        persistent: false,
      };
    }
  }
  async save(doc: SaveDocument): Promise<void> {
    const encoded = JSON.stringify(doc);
    try {
      const previous = localStorage.getItem(this.key);
      if (previous && previous !== encoded) {
        try {
          decode(previous);
          localStorage.setItem(this.backup, previous);
        } catch {
          localStorage.setItem(`${this.key}:quarantine`, previous);
        }
      }
      localStorage.setItem(this.key, encoded);
    } catch {
      this.status = "Save failed · retry required";
      throw new Error(
        "Browser storage is full or unavailable. Retry to protect this result.",
      );
    }
  }
}
export class MemoryStore implements SaveStore {
  status = "SDK unavailable · session only";
  private value: string | null = null;
  async load(): Promise<Loaded> {
    return {
      save: this.value ? decode(this.value) : freshSave(),
      warning:
        "CrazyGames SDK unavailable. This session is playable but not persisted.",
      persistent: false,
    };
  }
  async save(doc: SaveDocument): Promise<void> {
    this.value = JSON.stringify(doc);
  }
}
export class PlatformStore implements SaveStore {
  status = "CrazyGames Data · loading";
  constructor(sdk: unknown) {
    this.data = (
      sdk as {
        data?: {
          getItem?: (key: string) => Promise<string | null>;
          setItem?: (key: string, value: string) => Promise<void>;
        };
      }
    )?.data;
  }
  private data?: {
    getItem?: (key: string) => Promise<string | null>;
    setItem?: (key: string, value: string) => Promise<void>;
  };
  private lastValid: string | null = null;
  async load(): Promise<Loaded> {
    if (!this.data?.getItem) throw new Error("CrazyGames Data is unavailable.");
    const raw = await this.data.getItem(SAVE_KEY);
    if (!raw) {
      this.status = "CrazyGames Data · guest or account";
      return { save: freshSave(), persistent: true };
    }
    try {
      const save = decode(raw);
      this.lastValid = raw;
      this.status = "CrazyGames Data · saved";
      return { save, persistent: true };
    } catch (error) {
      const backup =
        this.lastValid ?? (await this.data.getItem(`${SAVE_KEY}:backup`));
      if (backup) {
        try {
          return {
            save: decode(backup),
            warning:
              "Latest platform save was invalid; recovered the previous valid snapshot.",
            persistent: true,
          };
        } catch {}
      }
      return {
        save: freshSave(),
        warning: `Platform save could not be read: ${error instanceof Error ? error.message : "unknown error"}. Nothing was overwritten.`,
        quarantined: raw,
        persistent: false,
      };
    }
  }
  async save(doc: SaveDocument): Promise<void> {
    if (!this.data?.setItem) throw new Error("CrazyGames Data is unavailable.");
    const value = JSON.stringify(doc);
    const previous = await this.data.getItem?.(SAVE_KEY);
    if (previous && previous !== value) {
      try {
        decode(previous);
        await this.data.setItem(`${SAVE_KEY}:backup`, previous);
      } catch {
        await this.data.setItem(`${SAVE_KEY}:quarantine`, previous);
      }
    }
    await this.data.setItem(SAVE_KEY, value);
    this.lastValid = value;
    this.status = "CrazyGames Data · saved";
  }
}
