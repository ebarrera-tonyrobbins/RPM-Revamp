import { mend } from "./mend";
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

/** This browser doesn't let the app keep anything, for example with all cookies blocked */
export class Blocked extends Error {}

/** What was saved before something damaged was left out of it. Settings can give it as a file. */
export const BEFORE = "rpm-data-before";
const textAt = (key: string) => {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};
export const savedBefore = () => textAt(BEFORE);
/** Exactly what's saved, for when nothing else works */
export const savedRaw = () => textAt(KEY);

export const browserStorage: Storage = {
  async load() {
    let raw: string | null;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      throw new Blocked();
    }
    if (raw === null) return null;
    let found: ReturnType<typeof mend>;
    try {
      found = mend(JSON.parse(raw));
    } catch {
      throw new Unreadable(raw);
    }
    if (found.damaged)
      try {
        localStorage.setItem(BEFORE, raw);
      } catch {
        // There's no room for a second copy. What could be read is still here.
      }
    return found.data;
  },
  async save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
  async clear() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(BEFORE);
  },
  watch(changed) {
    const listen = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) changed();
    };
    window.addEventListener("storage", listen);
    return () => window.removeEventListener("storage", listen);
  },
};
