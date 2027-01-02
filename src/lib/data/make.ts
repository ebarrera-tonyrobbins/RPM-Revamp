import { today } from "../dates";
import type { Action, Block, Category, Data, DayPlan, Item, Project, Thought, WeekPlan } from "./types";

/* Blank versions of everything, so no screen has to know every field. */

export const newId = () => crypto.randomUUID?.().slice(0, 13) ?? Math.random().toString(36).slice(2, 12);

export const item = (text: string): Item => ({ id: newId(), text });

export const newAction = (text: string, extra: Partial<Action> = {}): Action => ({ id: newId(), text, must: false, minutes: 30, status: "open", doneOn: null, ...extra });

export const newBlock = (extra: Partial<Block> = {}): Block => ({
  id: newId(),
  categoryId: "",
  projectId: null,
  result: "",
  purpose: "",
  role: "",
  actions: [],
  by: null,
  must: false,
  achievedOn: null,
  freed: [],
  resting: false,
  createdOn: today(),
  ...extra,
});

export const newThought = (text: string, extra: Partial<Thought> = {}): Thought => ({
  id: newId(),
  text,
  day: null,
  groupId: null,
  categoryId: "",
  resting: false,
  createdOn: today(),
  ...extra,
});

export const newCategory = (extra: Partial<Category> = {}): Category => ({
  id: newId(),
  name: "",
  area: "Personal",
  color: "coral",
  vision: "",
  purpose: "",
  roles: [],
  thrive: [],
  resources: [],
  oneYear: [],
  ninetyDays: [],
  archived: false,
  ...extra,
});

export const newProject = (extra: Partial<Project> = {}): Project => ({ id: newId(), categoryId: "", result: "", purpose: "", by: null, achievedOn: null, ideas: [], ...extra });

export const newWeek = (): WeekPlan => ({ blockIds: [], thrive: [], ahead: [], missed: "", step: null, plannedOn: null });
export const newDay = (): DayPlan => ({ blockIds: [], plannedOn: null, rough: false, closedOn: null, learned: "", who: "", before: null, closing: null });

export const emptyData = (): Data => ({
  version: 3,
  welcomed: false,
  knowsRpm: false,
  sample: false,
  lastSeen: today(),
  settings: {
    name: "",
    email: "",
    photo: "",
    planningDay: 0,
    planningTime: 17 * 60,
    morningTime: 7 * 60,
    eveningTime: 20 * 60 + 30,
    coaching: "full",
    reminders: { week: false, morning: false, evening: false, checkIns: false },
    ai: false,
    motion: "system",
    theme: "system",
  },
  words: "",
  vision: "",
  purpose: "",
  categories: [],
  projects: [],
  blocks: [],
  groups: [],
  thoughts: [],
  slots: [],
  weeks: {},
  days: {},
  wins: [],
  people: [],
  handoffs: [],
  plans: [],
  imports: [],
  seen: [],
});
