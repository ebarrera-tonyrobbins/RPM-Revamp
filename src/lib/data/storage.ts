import { emptyData, newAction, newBlock, newCategory, newDay, newProject, newThought, newWeek } from "./make";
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
  // Things saved by an earlier version get whatever was added since
  const fill = <T extends object>(list: T[] | undefined, make: () => T) => (list ?? []).map((one) => ({ ...make(), ...one }));
  const fillAll = <T extends object>(all: Record<string, T> | undefined, make: () => T) => Object.fromEntries(Object.entries(all ?? {}).map(([key, one]) => [key, { ...make(), ...one }]));
  data.blocks = fill(data.blocks, newBlock).map((block) => ({ ...block, actions: fill(block.actions, () => newAction("")) }));
  data.categories = fill(data.categories, newCategory);
  data.projects = fill(data.projects, newProject);
  data.thoughts = fill(data.thoughts, () => newThought(""));
  data.weeks = fillAll(data.weeks, newWeek);
  data.days = fillAll(data.days, newDay);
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
