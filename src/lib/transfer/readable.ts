import { categoriesOf, colorOf, findPerson, nameOfBlock, settled } from "../data/select";
import type { Action, Block, Category, Data, Item, Project } from "../data/types";
import { clock, duration, format, today } from "../dates";
import type { Made } from "./format";

/* A page anyone can open, read and print, now or in twenty years. It needs nothing from the internet and can't be brought back in. */

const safe = (text: string) => text.replace(/[&<>"]/g, (letter) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[letter]!);
const day = (at: string) => format(at, { month: "long", day: "numeric", year: "numeric" });
const tag = (name: string, text: string, kind = "") => (text.trim() ? `<${name}${kind && ` class="${kind}"`}>${safe(text.trim())}</${name}>` : "");
const list = (title: string, items: Item[]) => {
  const all = items.filter((item) => item.text.trim());
  return all.length ? `<h4>${title}</h4><ul>${all.map((item) => tag("li", item.text)).join("")}</ul>` : "";
};
const ul = (items: string[]) => (items.length ? `<ul>${items.join("")}</ul>` : "");
const section = (title: string, inside: string) => (inside ? `<section><h2>${title}</h2>${inside}</section>` : "");

function action(one: Action) {
  const said = { open: "", done: "done", progress: "in progress", leveraged: "handed off", notNeeded: "not needed", carried: "carried over" }[one.status];
  const more = [one.must ? "a must" : "", duration(one.minutes), said].filter(Boolean).join(", ");
  return `<li${settled(one) ? ' class="over"' : ""}>${one.must ? "★ " : ""}${safe(one.text)} <small>${more}</small></li>`;
}
function result(block: Block) {
  const about = [block.role && `As ${block.role}`, block.by && `By ${day(block.by)}`, block.achievedOn && `Reached on ${day(block.achievedOn)}`, block.resting && "Set aside"].filter(Boolean).join(" · ");
  return `<article>${tag("h4", nameOfBlock(block))}${tag("p", block.purpose, "why")}${tag("p", about, "small")}${block.actions.length ? `<ul>${block.actions.map(action).join("")}</ul>` : ""}</article>`;
}
function project(data: Data, one: Project) {
  const about = [one.by && `By ${day(one.by)}`, one.achievedOn && `Reached on ${day(one.achievedOn)}`].filter(Boolean).join(" · ");
  const inside = data.blocks.filter((block) => block.projectId === one.id);
  return `<div class="project"><h3>${safe(one.result || "A project without a name")}</h3>${tag("p", one.purpose, "why")}${tag("p", about, "small")}${inside.map(result).join("")}${list("Ideas", one.ideas)}</div>`;
}

function category(data: Data, one: Pick<Category, "id" | "name"> & Partial<Category>) {
  const known = (id: string | null) => data.projects.some((other) => other.id === id);
  const loose = data.blocks.filter((block) => block.categoryId === one.id && !known(block.projectId));
  const open = loose.filter((block) => !block.achievedOn);
  const reached = loose.filter((block) => block.achievedOn).sort((a, b) => b.achievedOn!.localeCompare(a.achievedOn!));
  const inside = [
    tag("p", one.vision ?? "", "big"),
    tag("p", one.purpose ?? "", "why"),
    list("Roles", one.roles ?? []),
    list("3 to Thrive", one.thrive ?? []),
    list("In one year", one.oneYear ?? []),
    list("In 90 days", one.ninetyDays ?? []),
    list("Resources", one.resources ?? []),
    data.projects.filter((other) => other.categoryId === one.id).map((other) => project(data, other)).join(""),
    open.length ? `<h3>Results</h3>${open.map(result).join("")}` : "",
    reached.length ? `<h3>Results you reached</h3>${reached.map(result).join("")}` : "",
  ].join("");
  if (!inside && !one.name) return "";
  return `<section class="${colorOf(data, one.id)}"><h2>${safe(one.name || "Without a category")}</h2>${inside}</section>`;
}

function journal(data: Data) {
  const told = new Set(data.blocks.filter((block) => block.achievedOn).map((block) => block.id));
  const lines = new Map<string, string[]>();
  const add = (at: string, text: string) => void (text && lines.set(at, [...(lines.get(at) ?? []), text]));
  for (const win of data.wins) if (!(win.kind === "win" && win.blockId && told.has(win.blockId))) add(win.day, tag("li", win.text));
  for (const block of data.blocks) if (block.achievedOn) add(block.achievedOn, tag("li", nameOfBlock(block)));
  for (const [at, plan] of Object.entries(data.days)) {
    add(at, tag("li", plan.learned && `Learned: ${plan.learned}`));
    add(at, tag("li", plan.who && `Who I was: ${plan.who}`));
  }
  return [...lines].sort(([a], [b]) => b.localeCompare(a)).map(([at, all]) => `<h4>${day(at)}</h4><ul>${all.join("")}</ul>`).join("");
}

const STYLE = `:root{color-scheme:light dark;--ink:#1b1a18;--soft:#6a655d;--line:#dedad3;--page:#f6f5f2;--life:#3d4763}
.life-coral{--life:#a33f28}.life-teal{--life:#22685f}.life-rose{--life:#9a3a61}.life-gold{--life:#85590f}.life-blue{--life:#2c5596}.life-violet{--life:#5d4b9e}.life-sky{--life:#256683}
@media (prefers-color-scheme:dark){:root{--ink:#f3f1ed;--soft:#aaa59d;--line:#35322e;--page:#131211}section{--life:#f3f1ed!important}}
body{max-width:42rem;margin:0 auto;padding:3rem 1.25rem 6rem;background:var(--page);color:var(--ink);font:1rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere}
h1{font-size:2.5rem;line-height:1.1;letter-spacing:-.03em;font-weight:500}h2{margin:0 0 .75rem;color:var(--life);font-size:1.6rem;line-height:1.2;letter-spacing:-.02em;font-weight:500}h3{margin:2rem 0 .5rem;font-size:1.2rem;font-weight:500}h4{margin:1.25rem 0 .25rem;font-size:1rem;font-weight:600}
section{margin-top:3.5rem;padding-top:1.75rem;border-top:1px solid var(--line)}p{margin:.25rem 0}ul{margin:.25rem 0;padding-left:1.1rem}article{break-inside:avoid}.big{font-size:1.25rem}.why,.small,small{color:var(--soft)}.small{font-size:.85rem}.over{color:var(--soft)}`;

/** Everything someone wrote, as a page to read or print */
export function exportReadable(data: Data): Made {
  const now = today();
  const known = new Set(data.categories.map((one) => one.id));
  const told = new Set(data.projects.filter((one) => known.has(one.categoryId)).map((one) => one.id));
  // What belongs to no category still has its place at the end
  const loose: Data = {
    ...data,
    blocks: data.blocks.filter((one) => !known.has(one.categoryId) && !told.has(one.projectId ?? "")).map((one) => ({ ...one, categoryId: "" })),
    projects: data.projects.filter((one) => !known.has(one.categoryId)).map((one) => ({ ...one, categoryId: "" })),
  };
  const ahead = data.slots.filter((slot) => slot.day && slot.day >= now).sort((a, b) => a.day!.localeCompare(b.day!) || (a.start ?? 0) - (b.start ?? 0));
  const calendar = ahead.map((slot) => {
    const name = slot.title || nameOfBlock(data.blocks.find((block) => block.id === slot.blockId));
    return `<li>${safe(name)} <small>${day(slot.day!)}${slot.start === null ? "" : ` at ${clock(slot.start)}`}, ${duration(slot.length)}</small></li>`;
  });
  const handed = data.handoffs.map((one) => {
    const block = data.blocks.find((other) => other.id === one.blockId);
    const what = block?.actions.find((other) => other.id === one.actionId)?.text ?? nameOfBlock(block);
    return `<li>${safe(findPerson(data, one.personId)?.name || "Someone")}: ${safe(what)} <small>${safe(one.why)}</small></li>`;
  });
  const saved = data.plans.map((plan) => {
    const results = plan.results.map((one) => `${tag("h4", one.result)}${tag("p", one.purpose, "why")}${ul(one.actions.map((other) => `<li>${other.must ? "★ " : ""}${safe(other.text)} <small>${duration(other.minutes)}</small></li>`))}`);
    return `${tag("h3", plan.name)}${tag("p", plan.purpose, "why")}${results.join("")}`;
  });
  const inside = [
    tag("p", data.vision, "big"),
    tag("p", data.purpose, "why"),
    ...[...categoriesOf(data), ...data.categories.filter((one) => one.archived)].map((one) => category(data, one)),
    category(loose, { id: "", name: "" }),
    section("On your mind", ul(data.thoughts.map((one) => tag("li", one.text)))),
    section("On your calendar", ul(calendar)),
    section("With others", ul(handed)),
    section("Plans to use again", saved.join("")),
    section("Journal", journal(data)),
  ].join("\n");
  const title = data.settings.name.trim() ? `${data.settings.name.trim()}'s plans` : "My plans";
  const text = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${safe(title)}</title><style>${STYLE}</style></head><body><h1>${safe(title)}</h1><p class="small">Saved from RPM on ${day(now)}</p>${inside}</body></html>`;
  return { name: `rpm-plans-${now}.html`, type: "text/html", text };
}
