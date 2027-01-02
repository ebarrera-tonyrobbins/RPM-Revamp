import { blocksOn, categoriesOf, colorOf, findBlock, findPerson, minutesOf, mustsOf, nameOfBlock, openBlocks, projectBlocks, settled, slotsOf, weekPlan, weekThoughts } from "@/lib/data/select";
import type { Block, Category, Data, Day } from "@/lib/data/types";
import { clock, duration, inSentence, nameOf } from "@/lib/dates";
import type { Act } from "@/screens/search/find";

/* The example on a page of Learn RPM: the person's own words wherever they have any, and an invented one where they don't. */

export type Line = { text: string; /** Its why, or where it belongs */ sub?: string; star?: boolean };
export type Example = {
  /** What this is, in a few words */
  says: string;
  color: string;
  words: string;
  why?: string;
  lines?: Line[];
  /** The why, or the vision, can be written right here */
  write?: { block: string } | { life: true };
  todo: { label: string; act: Act };
  invented?: boolean;
};

const go = (path: string): Act => ({ do: "go", path });
const tour = (id: string) => go(`/week?tour=${id}`);
const open = (block: Block): Example["todo"] => ({ label: "Open this Result", act: { do: "result", id: block.id } });
const INVENTED = "An invented example";

/** The Results that matter most to them right now, the top ones first */
function mine(data: Data, now: Day): Block[] {
  const top = weekPlan(data, now).thrive.flatMap((id) => findBlock(data, id) ?? []);
  const live = openBlocks(data).filter((block) => block.result.trim());
  return [...new Set([...top.filter((block) => live.includes(block)), ...live])];
}
/** Something on their mind that isn't a Result yet. The tour takes the same one. */
export const thoughtToTurn = (data: Data, now: Day) => weekThoughts(data, now).find((thought) => !thought.groupId) ?? weekThoughts(data, now)[0];

const start = (data: Data, now: Day): Example["todo"] => (thoughtToTurn(data, now) ? { label: "Turn a thought into a Result", act: tour("result") } : { label: "Write down what's on your mind", act: { do: "capture" } });

export function exampleFor(topic: string, data: Data, now: Day): Example {
  const results = mine(data, now);
  const [first] = results;
  const color = (block?: Block) => colorOf(data, block?.categoryId);
  const live = (block: Block) => block.actions.filter((action) => action.text.trim() && !settled(action));
  const invented = (words: string, rest: Partial<Example> = {}): Example => ({ says: INVENTED, color: "life-dusk", words, todo: start(data, now), invented: true, ...rest });
  const parts = categoriesOf(data).filter((category) => category.name.trim());
  const part = (category: Category, rest: Partial<Example> & Pick<Example, "words">): Example => ({ says: category.name, color: `life-${category.color}`, todo: { label: "Open this part of your life", act: go(`/life/${category.id}`) }, ...rest });
  const thoughts = weekThoughts(data, now);

  switch (topic) {
    case "three-questions": {
      const full = results.find((block) => block.purpose.trim() && live(block).length) ?? results.find((block) => block.purpose.trim());
      if (full) return { says: "Your own three answers", color: color(full), words: full.result, why: full.purpose, lines: live(full).slice(0, 3), todo: open(full) };
      return invented("Feel strong again by summer", { why: "I want to run after my kids and not be the one who stops first.", lines: [{ text: "Walk before breakfast" }, { text: "Swim with Sam on Tuesdays" }, { text: "Be in bed by ten" }] });
    }
    case "result": {
      const thought = thoughtToTurn(data, now);
      if (thought) return { says: "Something on your mind", color: colorOf(data, thought.categoryId), words: thought.text, why: "What do you want to have when this is done?", todo: { label: "Turn a thought into a Result", act: tour("result") } };
      return invented("My son feels at home in his class", { why: "It started as “call the school”." });
    }
    case "purpose": {
      const bare = results.find((block) => !block.purpose.trim());
      const block = bare ?? first;
      if (block) return { says: bare ? "This one has no why yet" : "Your why", color: color(block), words: block.result, why: block.purpose, write: { block: block.id }, todo: open(block) };
      return invented("Run five kilometers without stopping", { why: "Because I promised my daughter we'd cross that line together." });
    }
    case "plan": {
      const block = [...results].sort((a, b) => live(b).length - live(a).length)[0];
      if (block && live(block).length > 1) {
        const musts = live(block).some((action) => action.must);
        return { says: "Your ways there", color: color(block), words: block.result, lines: list(live(block).map((action) => ({ text: action.text, star: action.must })), 5), todo: musts ? open(block) : { label: "Star the few that matter most", act: tour("musts") } };
      }
      return invented("Feel strong again by summer", { lines: [{ text: "Walk before breakfast", star: true }, { text: "Be in bed by ten", star: true }, { text: "Swim with Sam on Tuesdays" }, { text: "Cook on Sundays" }, { text: "Find a running group" }] });
    }
    case "urgent": {
      const quiet = results.find((block) => !slotsOf(data, block.id).some((slot) => slot.day && slot.day >= now));
      if (quiet) return { says: "No time on your calendar yet", color: color(quiet), words: quiet.result, why: quiet.purpose, todo: { label: "Give it time", act: { do: "result", id: quiet.id } } };
      if (first) return { says: "It has its time, before anyone asks for it", color: color(first), words: first.result, why: first.purpose, todo: { label: "See your calendar", act: go("/week/calendar") } };
      return invented("An evening with my sister, just the two of us", { why: "She'd never ask. That's why I have to." });
    }
    case "categories":
      if (parts.length) return { says: "The parts of your life", color: `life-${parts[0].color}`, words: and(parts.slice(0, 7).map((one) => one.name), parts.length - 7), todo: { label: "Open My Life", act: go("/life") } };
      return invented("Family, Health, Money, Friends and the work I love", { todo: { label: "Name the parts of your life", act: go("/life") } });
    case "roles": {
      const named = parts.find((one) => one.roles.some((role) => role.text.trim()));
      if (named) return part(named, { says: `You, in ${named.name}`, words: and(named.roles.filter((role) => role.text.trim()).map((role) => role.text)) });
      if (parts[0]) return part(parts[0], { words: "Who do you want to be here?", todo: { label: "Name it", act: go(`/life/${parts[0].id}`) } });
      return invented("Keeper of the family flame", { todo: { label: "Open My Life", act: go("/life") } });
    }
    case "vision":
      return { says: data.vision.trim() ? "Your vision" : "Your vision starts here", color: "life-dusk", words: data.vision, why: data.purpose, write: { life: true }, todo: { label: "Open My Life", act: go("/life") } };
    case "year": {
      const planned = parts.find((one) => one.oneYear.some((item) => item.text.trim()));
      if (planned) {
        const soon = planned.ninetyDays.find((item) => item.text.trim());
        return part(planned, { says: `${planned.name}, a year from now`, words: planned.oneYear.find((item) => item.text.trim())!.text, why: soon && `In 90 days: ${soon.text}` });
      }
      if (parts[0]) return part(parts[0], { words: "What do you want here, a year from now?", todo: { label: "Say it", act: go(`/life/${parts[0].id}`) } });
      return invented("Six months of savings in the bank", { why: "In 90 days: the first one.", todo: { label: "Open My Life", act: go("/life") } });
    }
    case "capture":
      if (thoughts.length) return { says: "On your mind right now", color: "life-dusk", words: thoughts[0].text, lines: list(thoughts.slice(1).map((thought) => ({ text: thought.text })), 4), todo: { label: "Add what's missing", act: { do: "capture" } } };
      return invented("Call the dentist, that idea for the kitchen, Sam's birthday", { todo: { label: "Write down what's on your mind", act: { do: "capture" } } });
    case "chunking":
      if (thoughts.length > 2) return { says: "On your mind right now", color: "life-dusk", words: "Which of these belong together?", lines: list(thoughts.map((thought) => ({ text: thought.text })), 5), todo: { label: "Gather them on This Week", act: go("/week") } };
      return invented("A good day with my kids", { lines: [{ text: "Make breakfast" }, { text: "Drive them to school" }, { text: "Flute practice" }, { text: "Bedtime" }], todo: { label: "Write down what's on your mind", act: { do: "capture" } } });
    case "day": {
      const today = blocksOn(data, now).filter((block) => block.result.trim() && !block.achievedOn);
      if (today.length) return { says: "Today", color: color(today[0]), words: today[0].result, why: today[0].purpose, lines: list(today.slice(1).map((block) => ({ text: block.result, sub: block.purpose })), 2), todo: { label: "Open Today", act: go("/today") } };
      return { says: "Today", color: color(first), words: "What do you want from today?", todo: { label: "Plan today", act: go("/today") } };
    }
    case "block-time": {
      const next = results.flatMap((block) => slotsOf(data, block.id).filter((slot) => slot.day && slot.day >= now).map((slot) => ({ block, slot }))).sort((a, b) => a.slot.day!.localeCompare(b.slot.day!) || (a.slot.start ?? 0) - (b.slot.start ?? 0))[0];
      if (next) return { says: `${nameOf(next.slot.day!)}${next.slot.start === null ? "" : ` at ${clock(next.slot.start)}`}, ${duration(next.slot.length)}`, color: color(next.block), words: next.block.result, why: next.block.purpose, todo: { label: "See your calendar", act: go("/week/calendar") } };
      if (first) return { says: "It has no time yet", color: color(first), words: first.result, why: first.purpose, todo: { label: "Give it time", act: { do: "result", id: first.id } } };
      return invented("Happy clients", { says: "Invented: Tuesday, 10 to 11", why: "They trusted us first." });
    }
    case "leverage": {
      const given = new Set(data.handoffs.map((one) => one.actionId));
      const [block, action] = results.flatMap((one) => live(one).filter((act) => !act.must && !given.has(act.id)).map((act) => [one, act] as const))[0] ?? [];
      if (block && action) return { says: "Does this one need you?", color: color(block), words: action.text, why: `For: ${nameOfBlock(block)}`, todo: { label: "Hand it over", act: { do: "handoff", blockId: block.id, actionId: action.id } } };
      const out = data.handoffs.find((one) => one.status !== "done" && findBlock(data, one.blockId));
      if (out) return { says: `With ${findPerson(data, out.personId)?.name ?? "someone"}`, color: color(findBlock(data, out.blockId)), words: nameOfBlock(findBlock(data, out.blockId)), why: out.why, todo: { label: "See what's with others", act: go("/leverage") } };
      return invented("Clean floors by Friday, so we can dance on them at the party", { why: "That's easier to care about than “mop the kitchen”.", todo: first ? open(first) : start(data, now) });
    }
    case "celebrate": {
      const win = [...data.wins].filter((one) => one.text.trim()).sort((a, b) => b.day.localeCompare(a.day) || (a.kind === "moment" ? -1 : 1))[0];
      const todo = { label: "Write down today's", act: go("/journal?write") };
      if (win) return { says: `You kept this ${onDay(win.day)}`, color: colorOf(data, win.categoryId), words: win.text, todo };
      return invented("We got lost looking for the restaurant, and laughed until we cried", { todo });
    }
    case "project": {
      const project = data.projects.find((one) => !one.achievedOn && one.result.trim());
      if (project) return { says: "Your project", color: colorOf(data, project.categoryId), words: project.result, why: project.purpose, lines: list(projectBlocks(data, project).filter((block) => block.result.trim() && !block.achievedOn).map((block) => ({ text: block.result, star: block.must })), 4), todo: { label: "Open it", act: go(`/projects/${project.id}`) } };
      return invented("A wedding that's easy to enjoy, for us and for everyone we love", { lines: [{ text: "A place that feels like us", star: true }, { text: "Everyone knows where to be", star: true }, { text: "Music nobody can sit still to" }], todo: { label: "Start a project", act: go("/projects") } });
    }
    case "saved-plan": {
      const plan = data.plans.find((one) => one.name.trim());
      if (plan) return { says: "A plan that worked for you", color: colorOf(data, plan.categoryId), words: plan.name, why: plan.purpose, lines: list(plan.results.map((one) => ({ text: one.result, star: one.must })), 4), todo: { label: "See your plans", act: { do: "go", path: "/projects", words: plan.name } } };
      return invented("A family trip everyone still talks about", { lines: [{ text: "Everybody picks one thing", star: true }, { text: "Packed two days before", star: true }, { text: "One day with no plan at all" }], todo: { label: "See your projects", act: go("/projects") } });
    }
    case "week":
      if (data.vision.trim()) return { says: "Start here, every week", color: "life-dusk", words: data.vision, why: data.purpose, todo: { label: "Plan this week", act: go("/week/plan") } };
      return { says: "Start here, every week", color: color(first), words: "What do I want my life to be about?", todo: { label: "Plan this week", act: go("/week/plan") } };
    case "thrive": {
      const top = weekPlan(data, now).thrive.flatMap((id) => findBlock(data, id) ?? []).filter((block) => !block.resting);
      if (top.length) return { says: "Your top Results this week", color: color(top[0]), words: top[0].result, why: top[0].purpose, lines: top.slice(1).map((block) => ({ text: block.result, sub: block.purpose })), todo: { label: "Find your 3 to Thrive", act: tour("thrive") } };
      return first ? { says: "Would this be one of them?", color: color(first), words: first.result, why: first.purpose, todo: { label: "Find your 3 to Thrive", act: tour("thrive") } } : invented("Every evening at home, really at home", { why: "They won't be this small again." });
    }
    case "ahead": {
      const ready = weekPlan(data, now).ahead.find((one) => one.challenge.trim() && findBlock(data, one.blockId));
      const block = ready ? findBlock(data, ready.blockId) : first;
      if (block && ready) return { says: nameOfBlock(block), color: color(block), words: ready.challenge, why: ready.backup || "And if it happens?", todo: open(block) };
      if (block) return { says: "What could get in the way of this?", color: color(block), words: block.result, why: block.purpose, todo: open(block) };
      return invented("If Thursday is gone, I'll take Saturday morning");
    }
    case "rough-day": {
      const today = blocksOn(data, now).filter((block) => !block.achievedOn);
      const musts = today.flatMap((block) => mustsOf(block).filter((action) => !settled(action) && action.text.trim()).map((action) => ({ action, block })));
      if (musts.length) return { says: "If today falls apart, this is enough", color: color(musts[0].block), words: duration(minutesOf(musts.map((one) => one.action))), lines: list(musts.map(({ action, block }) => ({ text: action.text, sub: `For: ${nameOfBlock(block)}`, star: true })), 3), todo: { label: "Open Today", act: go("/today") } };
      return invented("Forty minutes", { lines: [{ text: "Call the two clients who are waiting", star: true }, { text: "Read to the kids", star: true }], todo: { label: "Open Today", act: go("/today") } });
    }
    case "decide":
      return invented("Take the new job, or stay?", { lines: [{ text: "Take it in June, after the move" }, { text: "Stay, and ask for a four-day week" }, { text: "Stay until the project is done, then look around" }], todo: { label: "Write down a decision you carry", act: { do: "capture" } } });
    case "who": {
      const [day, plan] = Object.entries(data.days).filter(([, one]) => one.who.trim()).sort(([a], [b]) => b.localeCompare(a))[0] ?? [];
      const todo = { label: "Say who you were today", act: { do: "close" } as Act };
      if (day && plan) return { says: `Who you were ${onDay(day)}`, color: "life-dusk", words: plan.who, todo };
      return invented("Be kind, be curious, be playful, be brave", { todo });
    }
  }
  return first ? { says: "Your Result", color: color(first), words: first.result, why: first.purpose, todo: open(first) } : invented("Feel strong again by summer");
}

/** The first few, and how many more there are */
const list = (lines: Line[], most: number): Line[] => (lines.length > most ? [...lines.slice(0, most - 1), { text: `and ${lines.length - most + 1} more` }] : lines);
const and = (names: string[], more = 0) => (more > 0 ? `${names.join(", ")} and ${more} more` : names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
/** "yesterday", "on March 4" */
const onDay = (day: Day) => (/^[a-z]/.test(inSentence(day)) ? inSentence(day) : `on ${inSentence(day)}`);
