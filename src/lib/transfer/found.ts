import { emptyData } from "../data/make";
import type { Data, Day, Settings } from "../data/types";
import { today } from "../dates";
import type { Kind } from "./format";

/** Something the person has to know: where it was, and what about it */
export type Remark = { where: string; text: string };

/** What only the old app knows about something, and ours has no field for */
export type Fact = {
  /** Finished, also when nobody knows on which day */
  done?: boolean;
  /** Canceled or not needed there */
  dropped?: boolean;
  /** It was archived there */
  archived?: boolean;
  /** Its color came with it */
  color?: boolean;
  /** The last day anything happened to it */
  last?: Day | null;
};

/**
 * Everything a file holds, in the app's own shapes. Ids are still the file's.
 * own means this app made it, so it comes back exactly as it was. Anything else starts fresh: see sort.ts.
 */
export type Found = Pick<Data, Kind | "vision" | "purpose" | "weeks" | "days" | "words" | "seen" | "imports" | "knowsRpm"> & {
  own: boolean;
  madeOn: Day;
  name: string;
  settings: Partial<Settings> | null;
  facts: Map<string, Fact>;
  /** What couldn't be read at all */
  unread: Remark[];
  /** What came along with something missing */
  notes: Remark[];
};

export const factKey = (kind: Kind, id: string) => `${kind}:${id}`;
export const factOf = (found: Found, kind: Kind, id: string): Fact => found.facts.get(factKey(kind, id)) ?? {};

export const nothing = (): Found => {
  const { categories, projects, people, blocks, slots, thoughts, wins, groups, handoffs, plans, vision, purpose, weeks, days, words, seen, imports, knowsRpm } = emptyData();
  return { categories, projects, people, blocks, slots, thoughts, wins, groups, handoffs, plans, vision, purpose, weeks, days, words, seen, imports, knowsRpm, own: false, madeOn: today(), name: "", settings: null, facts: new Map(), unread: [], notes: [] };
};
