import { newAction, newBlock } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";
import { addDays, today } from "@/lib/dates";

/** Eight people with forty things, for tests and pictures of the Leverage page */
export function manyHands(): Data {
  const data = sampleData();
  const now = today();
  const names = ["Ana", "Dana", "Andre", "Priya", "Lewis", "Mom", "Johnny", "Bartholomew Featherstonehaugh-Cholmondeley"];
  const things = ["Book the room and the caterer", "Call the first five donors", "Draft the one-page story", "Pick up Mary on Thursdays", "Check the numbers before Friday"];
  const whys = ["The right room makes people want to give.", "Early belief brings everyone else in.", "People give to a story, not to a budget.", "She loves her time with you.", "We can only promise what we know."];
  const parts = ["team", "family", "craft", "money", "body"];
  data.people = names.map((name, i) => ({ id: `p${i}`, name }));
  data.handoffs = [];
  for (const block of data.blocks) for (const action of block.actions) if (action.status === "leveraged") action.status = "open";
  names.forEach((_, i) => {
    const block = newBlock({ id: `b${i}`, categoryId: parts[i % 5], result: "Raise enough for a full year of after-school music", purpose: whys[i % 5], actions: things.map((text, j) => newAction(text, { id: `a${i}-${j}`, status: "leveraged" })) });
    data.blocks.push(block);
    things.forEach((_, j) =>
      data.handoffs.push({ id: `h${i}-${j}`, personId: `p${i}`, blockId: block.id, actionId: `a${i}-${j}`, why: whys[j], due: j % 2 ? addDays(now, 3 + i + j) : null, checkIns: j === 4 ? [] : [{ id: `c${i}-${j}`, day: addDays(now, i + j * 2 - 3), done: false }], status: j % 2 ? "agreed" : "asked", createdOn: addDays(now, -5) }),
    );
  });
  return data;
}
