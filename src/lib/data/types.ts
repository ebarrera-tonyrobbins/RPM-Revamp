/*
 * The shape of everything RPM saves. A real database should be able to use these shapes as they are.
 * Days are plain "2027-01-01" strings in the person's own time zone. Times are minutes after midnight.
 */

export type Day = string;
export type Item = { id: string; text: string };

/** The course's end-of-day marks: done, in progress, leveraged, not needed, carried over. Or still open. */
export type Status = "open" | "done" | "progress" | "leveraged" | "notNeeded" | "carried";
export type Action = { id: string; text: string; must: boolean; minutes: number; status: Status; doneOn: Day | null };

/** One RPM block: a Result, its Purpose and a Massive Action Plan (a menu of actions, not a to-do list) */
export type Block = {
  id: string;
  categoryId: string;
  projectId: string | null;
  result: string;
  purpose: string;
  /** Who I'm being while I do this */
  role: string;
  actions: Action[];
  by: Day | null;
  /** Inside a project: one of the Results it can't do without */
  must: boolean;
  achievedOn: Day | null;
  /** Block Time that became free when it was reached. It comes back if the Result is opened again. */
  freed: Slot[];
  /** Set aside. Kept, but out of every plan until it's brought back. */
  resting: boolean;
  createdOn: Day;
  /** What it was before it started becoming a Result, until it joins a plan. So it can go back to exactly that. */
  before?: Before;
  importId?: string;
};
/** Thoughts on their way to becoming a Result. whole means it was a group, and not one thought out of it. */
export type Before = { group: Group | null; whole: boolean; at: number; thoughts: Thought[]; /** A part of life that came along with it */ category?: string };
/** What someone already wrote for a Result before they chose another one first. It waits with the group or the thought. */
export type Written = Pick<Block, "categoryId" | "result" | "purpose" | "role" | "actions">;

export const LIFE_COLORS = ["coral", "teal", "rose", "gold", "blue", "violet", "sky"] as const;
export type LifeColor = (typeof LIFE_COLORS)[number];

/** Something they want in a year, or in 90 days. The extra fields aren't there in older data. */
export type Outcome = Item & {
  /** The day its year or its 90 days began: when it was written, or when they last said they still want it */
  from?: Day;
  /** What it turned into, whatever its words are by now */
  became?: { kind: "project" | "result"; id: string };
  gotOn?: Day;
};

/** A lasting part of life. The seven parts below come from the course's Magnificent 7. */
export type Category = {
  id: string;
  name: string;
  area: "Personal" | "Professional";
  color: LifeColor;
  vision: string;
  purpose: string;
  roles: Item[];
  /** The three things to focus on here for the biggest difference */
  thrive: Item[];
  resources: Item[];
  oneYear: Outcome[];
  ninetyDays: Outcome[];
  archived: boolean;
  importId?: string;
};

/** A Result big enough to need several smaller Results */
export type Project = {
  id: string;
  categoryId: string;
  result: string;
  purpose: string;
  by: Day | null;
  achievedOn: Day | null;
  /** What came out of their head for it and has no place yet. It becomes part of its smaller Results. */
  ideas: Action[];
  /** Set aside, out of the way without being reached */
  resting?: boolean;
  importId?: string;
};

/**
 * Time on the calendar.
 * "block" is Block Time. It always belongs to a Result. It can move, and it never just disappears:
 *   day null means it's waiting for a new day, start null means the day is chosen but the hour isn't.
 * "appointment" has a fixed time. It can link to a Result.
 */
export type Slot = {
  id: string;
  kind: "block" | "appointment";
  blockId: string | null;
  title: string;
  day: Day | null;
  start: number | null;
  length: number;
  importId?: string;
};

/** A captured thought. It waits for the week, unless the person picked a day. categoryId is only there when it was captured for a category. */
export type Thought = { id: string; text: string; day: Day | null; groupId: string | null; categoryId: string; resting: boolean; createdOn: Day; written?: Written; importId?: string };
/** A temporary cluster of captured thoughts. It goes away when it becomes a Result. */
export type Group = {
  id: string;
  name: string;
  categoryId: string;
  written?: Written;
  /** Claude made it, and not the simple rules */
  ai?: boolean;
  /** A common part of life it sounds like, when they have no category for it yet */
  area?: string;
};

export type Win = { id: string; day: Day; kind: "win" | "moment"; text: string; categoryId: string; blockId: string | null; importId?: string };

export type Person = { id: string; name: string; importId?: string };
/** An action, or a whole Result, handed to someone with its why. The person who hands it off stays responsible. */
export type Handoff = {
  id: string;
  personId: string;
  blockId: string;
  /** null hands off the whole Result */
  actionId: string | null;
  why: string;
  due: Day | null;
  checkIns: { id: string; day: Day; done: boolean }[];
  /** asked until they say yes. Asking someone isn't the same as them having it. */
  status: "asked" | "agreed" | "done";
  createdOn: Day;
  /** The message and the thank-you in the person's own words, if they changed ours */
  message?: string;
  thanks?: string;
  /** Block Time that became free when a whole Result was handed over. It comes back with the Result. */
  freed?: Slot[];
  /** They were asked about that time, and kept it */
  keepsTime?: boolean;
  importId?: string;
};

/** One planned week. The key is its Monday. */
export type WeekPlan = {
  blockIds: string[];
  /** 3 to Thrive: the top Results, in order. Three by default, five at most. */
  thrive: string[];
  /** What might get in the way, and the backup plan */
  ahead: { blockId: string; challenge: string; backup: string }[];
  /** Looking back at the week before: what didn't happen, and why */
  missed: string;
  /** How far the guided plan got, so it can be picked up again. null before it starts. */
  step: string | null;
  plannedOn: Day | null;
};
export type DayPlan = {
  blockIds: string[];
  plannedOn: Day | null;
  /** A rough day is cut to its musts */
  rough: boolean;
  closedOn: Day | null;
  learned: string;
  /** Who I was today, in the person's words. The course asks this at the end of the day. */
  who: string;
  /** The day's Block Time as it was before a rough day, so the full day can come back */
  before: Slot[] | null;
  /** What closing the day changed, so opening it again can bring it back */
  closing: Closing | null;
};
export type Closing = Pick<DayPlan, "blockIds" | "before"> & {
  /** Block Time of the day's Results as it was, and the ids of what closing added */
  slots: Slot[];
  added: string[];
  /** Ids of leftovers that became "not needed", and of thoughts that went back to the week */
  actions: string[];
  thoughts: string[];
};

/** A plan worth using again. The course calls it a Pathway to Power. */
export type SavedPlan = {
  id: string;
  name: string;
  purpose: string;
  categoryId: string;
  results: { result: string; purpose: string; must: boolean; actions: { text: string; must: boolean; minutes: number }[] }[];
  createdOn: Day;
};

export type Settings = {
  name: string;
  email: string;
  /** Small and kept right here, as a data: address. Empty without one. */
  photo: string;
  /** 0 is Sunday */
  planningDay: number;
  planningTime: number;
  morningTime: number;
  eveningTime: number;
  coaching: "full" | "light" | "off";
  reminders: { week: boolean; morning: boolean; evening: boolean; checkIns: boolean };
  /** false until they say yes, because their words go to Claude when it helps */
  ai: boolean;
  motion: "system" | "still";
  theme: "system" | "light" | "dark";
};

export type Data = {
  version: 3;
  /** false until the first visit is finished or skipped */
  welcomed: boolean;
  /** Came in through the path for people who already know RPM */
  knowsRpm: boolean;
  /** true while it shows the invented person, so the app can say so */
  sample: boolean;
  lastSeen: Day;
  settings: Settings;
  /** What's being written on the first visit, before it becomes thoughts */
  words: string;
  vision: string;
  purpose: string;
  categories: Category[];
  projects: Project[];
  blocks: Block[];
  groups: Group[];
  thoughts: Thought[];
  slots: Slot[];
  weeks: Record<Day, WeekPlan>;
  days: Record<Day, DayPlan>;
  wins: Win[];
  people: Person[];
  handoffs: Handoff[];
  plans: SavedPlan[];
  imports: {
    id: string;
    on: Day;
    source: string;
    count: number;
    /** By kind and the file's id: how it was here when it came in, and what the file said. With one value, both are the same. */
    marks?: Record<string, string>;
    /** Categories and people from the file that became part of one that was already here */
    joined?: Record<string, string>;
    /** Blank places it filled in categories that were already here, and what it wrote there */
    filled?: Record<string, Record<string, string>>;
  }[];
  /** Tips and tours already seen */
  seen: string[];
};
