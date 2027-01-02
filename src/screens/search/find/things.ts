import { blocksInWeek, colorOf, findBlock, findCategory, findPerson, nameOfBlock, settled } from "@/lib/data/select";
import type { Block, Data, Day, Slot } from "@/lib/data/types";
import { clock, daysBetween, format, fromDay, inSentence, nameOf } from "@/lib/dates";
import type { IconName } from "@/components/shared/icon";
import type { Entry } from "./match";

/* Everything someone can find, out of their data. Each one knows its name, its why, and how to open it in its place. */

export type Act =
  | { do: "result"; id: string }
  /** words: what to look for on that page, so the eye lands on it. under: the closed line it's in. */
  | { do: "go"; path: string; words?: string; under?: string }
  /** Without an id it starts a new one */
  | { do: "handoff"; id?: string; blockId: string; actionId: string | null }
  | { do: "capture"; text?: string }
  | { do: "close" }
  | { do: "theme"; to: "light" | "dark" };
export type Thing = Entry & {
  kind: string;
  icon: IconName;
  /** The life color class, when it belongs to a part of life */
  color?: string;
  /** The quiet line under the name. A Result says its why here. */
  line?: string;
  act: Act;
};

/** "Saturday, January 9", with the year when it's another one */
export const dayWords = (day: Day, now: Day) =>
  format(day, { weekday: "long", month: "long", day: "numeric", ...(fromDay(day).getFullYear() !== fromDay(now).getFullYear() && { year: "numeric" }) });
const near = (day: Day, now: Day) => (Math.abs(daysBetween(now, day)) < 2 ? nameOf(day) : dayWords(day, now));
const join = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export function thingsIn(data: Data, now: Day): Thing[] {
  const category = (id: string) => findCategory(data, id)?.name.trim() ?? "";
  const color = (id: string) => (findCategory(data, id) ? colorOf(data, id) : undefined);
  const blocks = new Map(data.blocks.map((block) => [block.id, block]));
  const thisWeek = new Set(blocksInWeek(data, now).map((block) => block.id));
  const pull = (block: Block) => (block.achievedOn ? 0 : block.resting ? 0.1 : thisWeek.has(block.id) ? 0.8 : 0.5);
  const list: (Thing | null)[] = [];
  const add = (thing: Thing) => void (thing.title.trim() && list.push(thing));

  for (const block of data.blocks) {
    const name = nameOfBlock(block);
    const state = block.achievedOn ? `Reached ${near(block.achievedOn, now)}.` : block.resting ? "Set aside." : "";
    if (block.result.trim() || block.purpose.trim() || block.actions.length)
      add({ id: `result-${block.id}`, kind: "Result", icon: "target", color: color(block.categoryId), title: name, why: block.purpose, also: join(category(block.categoryId), block.role), line: join(state, block.purpose.trim()) || category(block.categoryId), pull: pull(block) + 0.2, act: { do: "result", id: block.id } });
    for (const action of block.actions)
      add({ id: `action-${action.id}`, kind: "Action", icon: settled(action) ? "check" : "right", color: color(block.categoryId), title: action.text, also: join(block.result, category(block.categoryId)), line: `For: ${name}`, pull: settled(action) ? 0 : pull(block), act: { do: "result", id: block.id } });
  }

  for (const project of data.projects) {
    const path = `/projects/${project.id}`;
    add({ id: `project-${project.id}`, kind: "Project", icon: "projects", color: color(project.categoryId), title: project.result, why: project.purpose, also: join("project", category(project.categoryId)), line: join(project.achievedOn && `Reached ${near(project.achievedOn, now)}.`, project.purpose.trim()) || "A project", pull: project.achievedOn ? 0 : 0.7, act: { do: "go", path } });
    for (const idea of project.ideas) add({ id: `idea-${idea.id}`, kind: "Idea", icon: "projects", color: color(project.categoryId), title: idea.text, line: `For: ${project.result.trim() || "a project"}`, pull: 0.2, act: { do: "go", path, words: idea.text } });
  }

  for (const one of data.categories) {
    const path = `/life/${one.id}`;
    const look = { icon: "life", color: `life-${one.color}` } as const;
    const inside = one.name.trim() || "A part of life without a name";
    add({ ...look, id: `part-${one.id}`, kind: "Part of life", title: inside, why: one.vision, also: join(one.purpose, "category"), line: one.vision.trim() || one.purpose.trim() || one.area, pull: one.archived ? 0 : 0.8, act: { do: "go", path } });
    const parts = { Role: one.roles, Focus: one.thrive, Resource: one.resources, "In a year": one.oneYear, "In 90 days": one.ninetyDays };
    for (const [kind, items] of Object.entries(parts)) for (const item of items) add({ ...look, id: `item-${item.id}`, kind, title: item.text, also: one.name, line: `In ${inside}`, pull: one.archived ? 0 : 0.3, act: { do: "go", path, words: item.text } });
  }
  if (data.vision.trim() || data.purpose.trim()) add({ id: "vision", kind: "Vision", icon: "life", title: data.vision.trim() || data.purpose, why: data.vision.trim() ? data.purpose : "", also: "my vision and purpose driving force", line: data.vision.trim() ? data.purpose.trim() || "My vision" : "My purpose", pull: 0.5, act: { do: "go", path: "/life" } });

  for (const thought of data.thoughts) {
    const group = data.groups.find((one) => one.id === thought.groupId)?.name;
    const later = thought.day && thought.day >= now ? thought.day : null;
    const at: Act = later && !thought.resting ? { do: "go", path: `/today?day=${later}`, words: thought.text } : { do: "go", path: "/week", words: thought.text, under: thought.resting ? "Set aside" : undefined };
    add({ id: `thought-${thought.id}`, kind: "Thought", icon: "spark", color: color(thought.categoryId), title: thought.text, also: group, line: thought.resting ? "Set aside" : later ? `For ${inSentence(later)}` : join("On your mind", group && `in ${group}`), pull: thought.resting ? 0 : 0.5, act: at });
  }

  for (const win of data.wins) {
    // A Result someone reached is found as that Result
    const block = win.kind === "win" ? findBlock(data, win.blockId) : undefined;
    if (block?.achievedOn && block.result.trim()) continue;
    add({ id: `win-${win.id}`, kind: win.kind === "win" ? "Win" : "Moment", icon: "journal", color: color(win.categoryId), title: win.text, also: join(win.kind === "win" ? "win" : "magic moment", category(win.categoryId)), line: near(win.day, now), act: { do: "go", path: `/journal?day=${win.day}`, words: win.text } });
  }
  for (const [day, plan] of Object.entries(data.days)) if (plan.learned.trim()) add({ id: `learned-${day}`, kind: "Learned", icon: "journal", title: plan.learned, line: near(day, now), act: { do: "go", path: `/journal?day=${day}`, words: plan.learned } });

  for (const person of data.people) {
    const has = data.handoffs.filter((one) => one.personId === person.id && one.status !== "done").map((one) => nameOfBlock(findBlock(data, one.blockId)));
    add({ id: `person-${person.id}`, kind: "Person", icon: "person", title: person.name, line: has.length ? `Helping with: ${has.join(", ")}` : "Nothing with them right now", pull: 0.8, act: { do: "go", path: "/leverage", words: person.name } });
  }
  for (const handoff of data.handoffs) {
    const block = blocks.get(handoff.blockId);
    if (!block) continue;
    const action = block.actions.find((one) => one.id === handoff.actionId)?.text;
    const who = findPerson(data, handoff.personId)?.name.trim() || "Someone";
    add({ id: `handoff-${handoff.id}`, kind: "With others", icon: "person", color: color(block.categoryId), title: `${who}: ${action?.trim() || nameOfBlock(block)}`, why: handoff.why, also: join(block.result, "hand off"), line: join(handoff.status === "done" && "It came back.", handoff.why.trim()) || `For: ${nameOfBlock(block)}`, pull: handoff.status === "done" ? 0 : 0.5, act: { do: "handoff", id: handoff.id, blockId: handoff.blockId, actionId: handoff.actionId } });
  }

  for (const plan of data.plans)
    add({ id: `plan-${plan.id}`, kind: "Plan that worked", icon: "projects", color: color(plan.categoryId), title: plan.name, why: plan.purpose, also: plan.results.map((one) => one.result).join(" "), line: plan.purpose.trim() || "Ready to use again", pull: 0.3, act: { do: "go", path: "/projects", words: plan.name } });

  for (const slot of data.slots)
    if (slot.kind === "appointment" && slot.day) add({ id: `time-${slot.id}`, kind: "Appointment", icon: "week", color: color(blocks.get(slot.blockId ?? "")?.categoryId ?? ""), title: slot.title, line: timeOf(slot, now), pull: slot.day >= now ? 0.6 : 0, act: { do: "go", path: `/week/calendar?view=day&day=${slot.day}`, words: slot.title } });

  return list.filter((one) => one !== null);
}

const timeOf = (slot: Slot, now: Day) => `${near(slot.day!, now)}${slot.start === null ? "" : ` at ${clock(slot.start)}`}`;
