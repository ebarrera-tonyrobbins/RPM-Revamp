import { blocksOn, slotsOn } from "@/lib/data/select";
import type { Block, Data, Day, Slot } from "@/lib/data/types";

/** Something wanted by this day: a Result or a project */
export type By = { id: string; kind: "result" | "project"; name: string; purpose: string; categoryId: string };
export type DayFacts = { results: Block[]; appointments: Slot[]; by: By[] };

/** What a month needs to know about one day */
export const dayFacts = (data: Data, day: Day): DayFacts => ({
  results: blocksOn(data, day),
  appointments: slotsOn(data, day).filter((slot) => slot.kind === "appointment"),
  by: [
    ...data.projects.filter((one) => one.by === day && !one.achievedOn).map((one) => ({ id: one.id, kind: "project" as const, name: one.result.trim() || "A project without a name yet", purpose: one.purpose, categoryId: one.categoryId })),
    ...data.blocks.filter((one) => one.by === day && !one.achievedOn && !one.resting).map((one) => ({ id: one.id, kind: "result" as const, name: one.result.trim() || "A Result without a name yet", purpose: one.purpose, categoryId: one.categoryId })),
  ],
});
