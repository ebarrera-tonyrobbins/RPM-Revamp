import { expect, test } from "@playwright/test";
import { achieve, capture, groupToResult, mark, moveSlot, reopen, rest, setThrive } from "@/lib/data/actions";
import { emptyData } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { slotsOf, waitingSlots, weekThoughts } from "@/lib/data/select";
import { groupByRules, splitThoughts } from "@/lib/grouping";
import { today } from "@/lib/dates";

// The method's rules, checked without a browser
test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "No screen involved, once is enough"));

test("a Result can be won with actions left over", () => {
  const data = sampleData();
  achieve(data, "sales");
  const sales = data.blocks.find((block) => block.id === "sales")!;
  expect(sales.achievedOn).toBe(today());
  expect(sales.actions.some((action) => action.status === "open")).toBe(true);
  expect(data.wins[0].text).toBe(sales.result);
});

test("a Result opened again gets its time back", () => {
  const data = sampleData();
  const before = slotsOf(data, "sales").map((slot) => slot.id).sort();
  achieve(data, "sales");
  reopen(data, "sales");
  expect(slotsOf(data, "sales").map((slot) => slot.id).sort()).toEqual(before);
});

test("captured thoughts go to the week unless a day is picked", () => {
  const data = emptyData();
  capture(data, ["Call Mom"]);
  capture(data, ["Dentist form"], today());
  expect(weekThoughts(data, today()).map((thought) => thought.text)).toEqual(["Call Mom"]);
});

test("Block Time without a day waits, it doesn't vanish", () => {
  const data = sampleData();
  const slot = slotsOf(data, "sales")[0];
  moveSlot(data, slot.id, { day: null });
  expect(waitingSlots(data).map((one) => one.id)).toContain(slot.id);
});

test("a group becomes a Result and goes away", () => {
  const data = emptyData();
  capture(data, ["Book flights", "Pick a hotel"]);
  data.groups.push({ id: "g", name: "Trip", categoryId: "" });
  data.thoughts.forEach((thought) => (thought.groupId = "g"));
  const id = groupToResult(data, "g", { result: "A spring break we'll remember" });
  expect(data.groups).toHaveLength(0);
  expect(data.thoughts).toHaveLength(0);
  expect(data.blocks.find((block) => block.id === id)!.actions).toHaveLength(2);
});

test("3 to Thrive holds five at most", () => {
  const data = sampleData();
  for (const id of ["john", "donors"]) expect(setThrive(data, today(), id, true)).toBe(true);
  expect(setThrive(data, today(), "venue", true)).toBe(false);
});

test("carrying an action over puts it back with the week's thoughts", () => {
  const data = sampleData();
  mark(data, "kids", "chores", "carried");
  expect(data.thoughts[0].text).toBe("Plan Saturday chores together");
  mark(data, "kids", "chores", "done");
  expect(data.thoughts.some((thought) => thought.text === "Plan Saturday chores together")).toBe(false);
});

test("setting a Result aside keeps it", () => {
  const data = sampleData();
  rest(data, "john");
  expect(data.blocks.find((block) => block.id === "john")!.resting).toBe(true);
});

test("a rant becomes separate thoughts in a few groups", () => {
  const thoughts = splitThoughts("call mom, book the dentist and pay the mortgage. run on Saturday");
  expect(thoughts.length).toBeGreaterThanOrEqual(3);
  expect(splitThoughts("Call Dr. Smith. Pay rent")).toEqual(["Call Dr. Smith", "Pay rent"]);
  // A paragraph the way people really talk, in separate thoughts
  expect(splitThoughts("I have to get mom to her appointment and the car is making that noise again and my boss wants the numbers by Friday but I haven't slept in weeks")).toEqual(["Get mom to her appointment", "The car is making that noise again", "My boss wants the numbers by Friday", "I haven't slept in weeks"]);
  expect(splitThoughts("So tired")).toEqual(["So tired"]);
  // The course's own list becomes the course's own three: body, family and company (Day 5, track 5)
  const day = ["Go running", "Meet with the director of marketing", "Call my wife", "Prepare for the stockholders meeting", "Lift weights", "Call my daughter", "Schedule a massage"];
  expect(groupByRules(day.map((text, i) => ({ id: String(i), text }))).map((one) => [one.name, one.ids.length])).toEqual([["Health", 3], ["Career", 2], ["Family", 2]]);
  const groups = groupByRules(thoughts.map((text, i) => ({ id: String(i), text })));
  expect(groups.flatMap((group) => group.ids)).toHaveLength(thoughts.length);
});
