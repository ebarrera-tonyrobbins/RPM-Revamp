import type { Data } from "../data/types";

/*
 * The file format, in code. In plain words it's in docs/import-format.md, and the two have to stay the same.
 * The sections carry the names people know. Inside them, the fields are the app's own, and anything blank is left out.
 */
export const FORMAT = "rpm-plans";
export const FORMAT_VERSION = 1;
/** Files this app made say so, and come back exactly as they were */
export const THIS_APP = "rpm";

/** What the app calls a list, and what the file calls it */
export const SECTIONS = {
  categories: "categories",
  projects: "projects",
  people: "people",
  blocks: "blocks",
  slots: "time",
  thoughts: "captured",
  wins: "wins",
  groups: "groups",
  handoffs: "handoffs",
  plans: "savedPlans",
} as const satisfies { [K in Kind]: string };

/** The lists of things that can come in, each with its own id */
export type Kind = "categories" | "projects" | "people" | "blocks" | "slots" | "thoughts" | "wins" | "groups" | "handoffs" | "plans";
export type Of<K extends Kind> = Data[K][number];

/** A file for the person, ready to download */
export type Made = { name: string; type: string; text: string };
