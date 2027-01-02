import type { Category, Data, Slot } from "../data/types";
import { today } from "../dates";
import { FORMAT, FORMAT_VERSION, SECTIONS, THIS_APP, type Kind, type Made } from "./format";

const two = (n: number) => String(n).padStart(2, "0");
export const hour = (minutes: number) => `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;

type Row = Record<string, unknown>;
const blank = (value: unknown) => value === undefined || value === null || value === "" || value === false || (Array.isArray(value) && !value.length);
/** Only what says something. Whoever reads the file fills in the rest. */
const thin = (row: object): Row => Object.fromEntries(Object.entries(row).filter(([, value]) => !blank(value)));
const texts = (items: { text: string }[]) => items.map((item) => item.text);
const time = (slot: Slot): Row => thin({ ...slot, start: slot.start === null ? null : hour(slot.start) });

/** What only this app knows about what they want in a year or in 90 days: since when, what it became, and when they got it */
const outcomes = (one: Category) => [...one.oneYear, ...one.ninetyDays].filter((item) => item.from || item.gotOn || item.became).map(({ text, from, gotOn, became }) => thin({ text, from, gotOn, became }));

/** The few fields a file writes in its own way */
const WRITE: { [K in Kind]?: (one: Data[K][number]) => object } = {
  categories: (one) => ({ ...one, roles: texts(one.roles), thrive: texts(one.thrive), resources: texts(one.resources), oneYear: texts(one.oneYear), ninetyDays: texts(one.ninetyDays), outcomes: outcomes(one) }),
  projects: (one) => ({ ...one, ideas: one.ideas.map(thin) }),
  blocks: ({ resting, ...one }) => ({ ...one, setAside: resting, actions: one.actions.map((action) => thin({ ...action, status: action.status === "open" ? "" : action.status })), freed: one.freed.map(time) }),
  thoughts: ({ resting, ...one }) => ({ ...one, setAside: resting }),
  handoffs: (one) => ({ ...one, freed: one.freed?.map(time) }),
  slots: time,
};

/** importId is the id something had in the app it came from before this one */
const rows = <K extends Kind>(data: Data, kind: K): Row[] =>
  data[kind].map((one) => {
    const { importId, ...rest } = (WRITE[kind]?.(one as never) ?? one) as Row;
    return thin({ ...rest, oldId: importId });
  });

/** Everything, in one file that can be brought back in without losing anything */
export function exportAll(data: Data): Made {
  const file = {
    format: FORMAT,
    version: FORMAT_VERSION,
    app: THIS_APP,
    madeOn: today(),
    ...thin({ vision: data.vision, purpose: data.purpose }),
    ...Object.fromEntries((Object.keys(SECTIONS) as Kind[]).map((kind) => [SECTIONS[kind], rows(data, kind)])),
    weeks: data.weeks,
    days: data.days,
    ...thin({ words: data.words, knowsRpm: data.knowsRpm, seen: data.seen, imports: data.imports }),
    settings: data.settings,
  };
  return { name: `rpm-plans-${today()}.json`, type: "application/json", text: JSON.stringify(file, null, 1) };
}
