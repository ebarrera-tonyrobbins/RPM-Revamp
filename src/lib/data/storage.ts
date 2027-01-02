import { emptyData } from "./make";
import type { Data } from "./types";

/*
 * Where data is kept. Today that's this browser. To move to a real database, write another object with
 * these four functions and use it in store.ts. Nothing else in the app touches storage.
 */
export type Storage = {
  /** null when nothing has been saved yet. Throws Unreadable when something is there but can't be read. */
  load: () => Promise<Data | null>;
  /** Throws when it can't be saved, so the app can say so */
  save: (data: Data) => Promise<void>;
  clear: () => Promise<void>;
  /** Tells when another tab or device changed the data */
  watch: (changed: () => void) => () => void;
};

export const KEY = "rpm-data";

export class Unreadable extends Error {
  constructor(public raw: string) {
    super("What was saved can't be read");
  }
}

/** Fills in anything an older save doesn't have yet */
export function upgrade(saved: unknown): Data {
  const blank = emptyData();
  if (!saved || typeof saved !== "object" || !Array.isArray((saved as Data).blocks)) throw new Error("Not RPM data");
  const data = { ...blank, ...(saved as Data) };
  data.settings = { ...blank.settings, ...data.settings, reminders: { ...blank.settings.reminders, ...data.settings?.reminders } };
  return data;
}

export const browserStorage: Storage = {
  async load() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return null;
    try {
      return upgrade(JSON.parse(raw));
    } catch {
      throw new Unreadable(raw);
    }
  },
  async save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
  async clear() {
    localStorage.removeItem(KEY);
  },
  watch(changed) {
    const listen = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) changed();
    };
    window.addEventListener("storage", listen);
    return () => window.removeEventListener("storage", listen);
  },
};
