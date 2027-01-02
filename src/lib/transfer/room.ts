import type { Data } from "../data/types";
import { bringIn, type Choices } from "./bring";
import type { Sorted } from "./sort";

/* How much fits. A browser keeps about 5 MB for an app, and some less, so a lifetime of history may not fit until there are accounts. */

const TRY = "rpm-room";
/** Some space to keep writing in */
const SPARE = 250_000;
/** Below this there's always room, so there's no need to try */
const SMALL = 1_000_000;

/** Really tries, because every browser counts in its own way */
export function fits(next: Data, now: Data | null): boolean {
  const size = JSON.stringify(next).length;
  if (size < SMALL) return true;
  const more = size + SPARE - (now ? JSON.stringify(now).length : 0);
  if (more <= 0) return true;
  try {
    localStorage.setItem(TRY, "x".repeat(more));
    return true;
  } catch {
    return false;
  } finally {
    localStorage.removeItem(TRY);
  }
}

/** What to leave in the file, a little more each time, until it fits. The newest always comes first. */
const LESS: Partial<Choices>[] = [{ history: "wins" }, { history: "year" }, { older: "year" }, { history: "none" }, { older: "none" }];

/** The usual choices, or as much of them as the browser has room for */
export function whatFits(sorted: Sorted, usual: Choices, now: Data | null): { choices: Choices; less: boolean } {
  let choices = usual;
  for (const step of [{}, ...LESS]) {
    choices = { ...choices, ...step };
    if (fits(bringIn(sorted, choices, "").data, now)) return { choices, less: choices.history !== usual.history || choices.older !== usual.older };
  }
  return { choices, less: true };
}

