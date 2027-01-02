import { expect, test, type Page } from "@playwright/test";
import { newDay } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";
import { addDays, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const day = today();
const tomorrow = addDays(day, 1);

/** Today at a set hour, where the tests' browser lives */
async function at(page: Page, time: string) {
  const guess = new Date(`${day}T${time}:00Z`);
  const there = new Date(guess.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const utc = new Date(guess.toLocaleString("en-US", { timeZone: "UTC" }));
  await page.clock.setFixedTime(new Date(guess.getTime() + utc.getTime() - there.getTime()));
}
const block = (data: Data, id: string) => data.blocks.find((one) => one.id === id)!;
const timeOf = (data: Data, id: string) => data.slots.filter((slot) => slot.kind === "block" && slot.blockId === id && slot.day === day);
/** The week is planned, but this day isn't, and no Result has time on it yet */
function newMorning() {
  const data = sampleData();
  data.days = {};
  data.slots = data.slots.filter((slot) => slot.day !== day || slot.kind === "appointment");
  return data;
}
/** The light says what matters now */
const focus = (page: Page) => page.locator(".lit").getByRole("heading", { level: 2 });
const tidy = (data: Data) => data.slots.map(({ id, day: on, start, length }) => `${id} ${on} ${start} ${length}`).sort();

test("plans the day from nothing, and it's there after a reload", async ({ page }) => {
  await at(page, "07:00");
  await open(page, "/today", newMorning());
  await page.getByRole("button", { name: "Add to today: Connect with my kids and have fun with them" }).click();
  await page.getByRole("button", { name: "Add to today: Help my team close $100k this week" }).click();
  await page.getByRole("button", { name: "Must: Make pancakes with Mary" }).click();
  await page.getByRole("button", { name: "Find times for all 2" }).click();
  // Something new, in their own words
  const ask = page.getByRole("textbox", { name: "What else do you want from today?" });
  await ask.fill("Mom feels loved on her birthday");
  await ask.press("Enter");
  await page.getByRole("textbox", { name: "Why it's a must: Mom feels loved" }).fill("She raised four of us.");
  // A thought kept for today joins a Result
  await page.getByRole("button", { name: "Where to? Ask Priya about the school play" }).click();
  await page.getByRole("menuitem", { name: "Connect with my kids" }).click();

  await page.getByRole("button", { name: "Picture it done" }).last().click();
  const picture = page.getByRole("dialog", { name: "Picture it done" });
  await expect(picture.getByText("She raised four of us.")).toBeVisible();
  await picture.getByRole("button", { name: "Start the day" }).click();
  await expect(focus(page)).toHaveText("Connect with my kids and have fun with them");
  await page.reload();
  await expect(focus(page)).toHaveText("Connect with my kids and have fun with them");

  const data = await saved(page);
  expect(data.days[day].plannedOn).toBe(day);
  expect(timeOf(data, "kids")[0].start).not.toBeNull();
  expect(block(data, "kids").actions.find((action) => action.id === "pancakes")!.must).toBe(true);
  expect(block(data, "kids").actions.map((action) => action.text)).toContain("Ask Priya about the school play");
});

test("leaving halfway keeps everything, also what's being typed", async ({ page }) => {
  await at(page, "07:00");
  await open(page, "/today", newMorning());
  await page.getByRole("button", { name: /^Add to today: Connect/ }).click();
  await page.getByRole("textbox", { name: "What else do you want from today?" }).fill("A calm ho");
  await page.reload();
  await expect(page.getByRole("heading", { level: 3, name: "Connect with my kids" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "What else do you want from today?" })).toHaveValue("A calm ho");
});

test("the right thing is in focus at each hour", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today");
  await expect(focus(page)).toHaveText("Help my team close $100k this week");
  await expect(page.getByText("Now, until 12 PM")).toBeVisible();
  await expect(page.getByText("They've worked so hard for this.").first()).toBeVisible();

  await at(page, "12:45");
  await page.reload();
  await expect(focus(page)).toHaveText("Lunch with Priya");
  await expect(page.getByText("Now, until 1:30 PM")).toBeVisible();
  await expect(page.getByText("Then, at 4 PM")).toBeVisible();

  await at(page, "15:10");
  await page.reload();
  await expect(focus(page)).toHaveText("Connect with my kids and have fun with them");
  await expect(page.getByText("Next, at 4 PM, in 50 min")).toBeVisible();

  await at(page, "20:30");
  await page.reload();
  await expect(focus(page)).toHaveText("What was great today?");
});

test("another Result can take the focus, and time that went by can move", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today");
  await page.getByRole("button", { name: "Something else" }).click();
  await page.getByRole("menuitem", { name: "Make major progress on my energy" }).click();
  await expect(focus(page)).toHaveText("Make major progress on my energy and strength");
  await page.getByRole("button", { name: "Later, at 1:30 PM" }).click();
  expect(timeOf(await saved(page), "energy")[0].start).toBe(13.5 * 60);
});

test("the whole day opens in place, and a Result can be chosen there", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today");
  await page.getByRole("button", { name: /^The whole day/ }).click();
  const whole = page.getByRole("region", { name: "The whole day" });
  await expect(whole.getByText("He's been carrying a lot.").first()).toBeVisible();
  await whole.getByRole("listitem").filter({ hasText: "Make John feel special" }).getByRole("button").first().click();
  await expect(focus(page)).toHaveText("Make John feel special tonight");
});

test("a Result is reached with actions left over, and the next one takes its place", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today");
  await page.getByRole("button", { name: "I got this Result" }).click();
  await page.getByRole("dialog", { name: "You got your Result" }).getByRole("button", { name: "Keep going" }).click();
  await expect(focus(page)).toHaveText("Connect with my kids and have fun with them");
  const data = await saved(page);
  expect(block(data, "sales").achievedOn).toBe(day);
  expect(block(data, "sales").actions.some((action) => action.status === "open")).toBe(true);
});

test("a rough day keeps the musts, and the full day comes back as it was", async ({ page }) => {
  await at(page, "15:10");
  await open(page, "/today");
  const before = await saved(page);
  await page.getByRole("button", { name: "Make today smaller" }).click();
  const dialog = page.getByRole("dialog", { name: "Make today smaller" });
  await expect(dialog.getByText("Your musts take 2h 45m.")).toBeVisible();
  // Its musts are done, so it asks instead of sending it away
  await expect(dialog.getByRole("button", { name: /^I got it: Make major progress/ })).toBeVisible();
  await dialog.getByRole("button", { name: /^Not yet: Make major progress/ }).click();
  await page.getByRole("menuitem", { name: "Decide the day later" }).click();
  await expect(dialog.getByText("One Result gets another day.")).toBeVisible();
  // Nothing changes before they say so
  expect(tidy(await saved(page))).toEqual(tidy(before));
  await dialog.getByRole("button", { name: "Keep the musts" }).click();
  await expect(page.getByText("Only your musts today.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Action", exact: true })).toHaveCount(2);

  const during = await saved(page);
  expect(during.slots).toHaveLength(before.slots.length);
  expect(timeOf(during, "energy")).toHaveLength(0);
  expect(during.slots.filter((slot) => slot.blockId === "energy" && slot.day === null)).toHaveLength(1);

  await page.reload();
  await page.getByRole("button", { name: "Bring back the full day" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Your plan" })).toBeVisible();
  const after = await saved(page);
  expect(tidy(after)).toEqual(tidy(before));
  expect(after.blocks).toEqual(before.blocks);
});

test("closing the day keeps a win, carries an action and moves time to tomorrow", async ({ page }) => {
  await at(page, "20:40");
  await open(page, "/today");
  await page.getByRole("button", { name: "Close the day" }).click();
  const dialog = page.getByRole("dialog", { name: "Close the day" });
  const ask = dialog.getByRole("textbox", { name: "What was great today?" });
  await ask.fill("Johnny scored and ran straight to me");
  await dialog.getByRole("button", { name: "A magic moment" }).click();
  await expect(ask).toHaveValue("");
  await dialog.getByRole("button", { name: "Super mom" }).click();
  await dialog.getByRole("textbox", { name: "What did you learn?" }).fill("Leave the phone in the car");
  await expect(dialog.getByText("Leave a note in his bag")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Its actions: Make John feel special tonight" }).click();
  await dialog.getByRole("button", { name: "Goes with it: Leave a note in his bag. Change" }).click();
  await page.getByRole("menuitemradio", { name: /^Carried over Back/ }).click();
  await expect(dialog.getByRole("button", { name: "Goes to tomorrow: Make John feel special tonight. Change" })).toBeVisible();
  await dialog.getByRole("button", { name: "Close the day" }).click();
  await page.getByRole("button", { name: "Good night" }).click();
  await expect(focus(page)).toHaveText("Johnny scored and ran straight to me");

  const data = await saved(page);
  expect(data.days[day]).toMatchObject({ closedOn: day, learned: "Leave the phone in the car", who: "Super mom" });
  expect(data.wins[0]).toMatchObject({ kind: "moment", day });
  expect(block(data, "john").actions.find((action) => action.id === "note")!.status).toBe("carried");
  expect(data.thoughts.some((thought) => thought.text === "Leave a note in his bag" && thought.day === null)).toBe(true);
  expect(data.slots.filter((slot) => slot.blockId === "john").map((slot) => slot.day)).toEqual([tomorrow]);
  expect(data.thoughts.some((thought) => thought.day === day)).toBe(false);
});

test("a day nobody planned asks what they want, and ends kindly", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today", "empty");
  await expect(page.getByRole("textbox", { name: "What do you want from today?" })).toBeVisible();
  await page.getByRole("button", { name: "No plan today" }).click();
  await expect(focus(page)).toHaveText("Today is open.");
  await at(page, "21:00");
  await page.reload();
  await page.getByRole("button", { name: "Close the day" }).click();
  await expect(page.getByText("Nothing is left to settle.")).toBeVisible();
});

test("tomorrow can be planned the evening before", async ({ page }) => {
  await at(page, "20:45");
  const data = sampleData();
  data.days[day] = { ...newDay(), plannedOn: day, closedOn: day };
  await open(page, "/today", data);
  await page.getByRole("button", { name: "Plan tomorrow" }).click();
  await expect(page).toHaveURL(new RegExp(`day=${tomorrow}`));
  await page.getByRole("button", { name: "Picture it done" }).last().click();
  await page.getByRole("button", { name: "It's ready" }).click();
  await expect(page.getByText("Tomorrow is ready.")).toBeVisible();
  expect((await saved(page)).days[tomorrow].plannedOn).toBe(day);
});

test("nothing sticks out sideways while planning or following", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today");
  await page.getByRole("button", { name: /^The whole day/ }).click();
  await fitsAcross(page);
  await page.getByRole("button", { name: "Change the plan" }).click();
  await fitsAcross(page);
});

test("time that waits for a day is offered, and time that has gone by isn't owed", async ({ page }) => {
  await at(page, "07:00");
  const data = newMorning();
  data.slots = data.slots.filter((slot) => slot.blockId !== "john" && slot.blockId !== "kids");
  data.slots.push({ id: "waits", kind: "block", blockId: "john", title: "", day: null, start: null, length: 90 });
  data.slots.push({ id: "lost", kind: "block", blockId: "kids", title: "", day: addDays(day, -1), start: 600, length: 45 });
  await open(page, "/today", data);
  await page.getByRole("button", { name: "Time waiting for a day: Make John feel special tonight" }).click();
  await page.getByRole("menuitem", { name: "Tomorrow" }).click();
  await page.getByRole("button", { name: /^Add to today: Connect/ }).click();
  const { slots } = await saved(page);
  expect(slots.find((slot) => slot.id === "waits")).toMatchObject({ day: tomorrow, start: null, length: 90 });
  expect(slots.find((slot) => slot.id === "lost")).toMatchObject({ day: addDays(day, -1), start: 600, length: 45 });
});

/** Types on with a real keyboard, with an extra "c" that would open Capture if the cursor were gone */
const typeOn = async (page: Page, text: string) => {
  await page.keyboard.type(text);
  await page.keyboard.press("Enter");
};

test("one thing after another, and the cursor stays", async ({ page }) => {
  await at(page, "07:00");
  await open(page, "/today", "empty");
  await page.getByRole("textbox", { name: "What do you want from today?" }).click();
  await typeOn(page, "calm evenings at home");
  await typeOn(page, "clear desk");
  await expect(page.getByRole("textbox", { name: "What else do you want from today?" })).toBeFocused();
  // After the why comes the plan, one action after another
  await page.getByRole("textbox", { name: "Why it's a must: calm evenings" }).click();
  await typeOn(page, "closer to each other");
  await typeOn(page, "cook together");
  await typeOn(page, "candles");
  await page.keyboard.type("call it a night at ten");
  await page.getByRole("heading", { name: "Your Results" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const { blocks } = await saved(page);
  expect(blocks.map((one) => one.result)).toEqual(["calm evenings at home", "clear desk"]);
  expect(blocks[0].purpose).toBe("closer to each other");
  expect(blocks[0].actions.map((action) => action.text)).toEqual(["cook together", "candles", "call it a night at ten"]);
});

test("wins go in one after another", async ({ page }) => {
  await at(page, "20:40");
  await open(page, "/today");
  await page.getByRole("button", { name: "Close the day" }).click();
  await page.getByRole("textbox", { name: "What was great today?" }).click();
  await typeOn(page, "called Mom");
  await typeOn(page, "cooked with Mary");
  // What got done today is one tap away
  await page.getByRole("button", { name: "Run three miles" }).click();
  await expect(page.getByRole("button", { name: "Run three miles", exact: true })).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(1);
  expect((await saved(page)).wins.slice(0, 3).map((win) => win.text)).toEqual(["Run three miles", "cooked with Mary", "called Mom"]);
});

test("closing the day asks whether they got the Result", async ({ page }) => {
  await at(page, "20:40");
  await open(page, "/today");
  await page.getByRole("button", { name: "Close the day" }).click();
  const dialog = page.getByRole("dialog", { name: "Close the day" });
  await expect(dialog.getByText("Did you get what you were after?")).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^I got it: / })).toHaveCount(4);
  await dialog.getByRole("button", { name: /^I got it: Make John/ }).click();
  await dialog.getByRole("button", { name: /^I got it: Help my team/ }).click();
  await dialog.getByRole("button", { name: /^Not yet: Help my team/ }).click();
  await dialog.getByRole("button", { name: "Close the day" }).click();
  await page.getByRole("button", { name: "Good night" }).click();
  const data = await saved(page);
  expect(block(data, "john").achievedOn).toBe(day);
  expect(block(data, "john").actions.every((action) => action.status === "notNeeded")).toBe(true);
  expect(data.wins[0]).toMatchObject({ blockId: "john", day });
  expect(block(data, "sales").achievedOn).toBeNull();
  expect(data.wins.some((win) => win.blockId === "sales")).toBe(false);
});

test("opening the day again brings it back as it was", async ({ page }) => {
  await at(page, "20:40");
  await open(page, "/today");
  const before = await saved(page);
  await page.getByRole("button", { name: "Close the day" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Close the day" }).click();
  await page.getByRole("button", { name: "Good night" }).click();
  expect(tidy(await saved(page))).not.toEqual(tidy(before));
  await page.reload();
  await page.getByRole("button", { name: "Open the day again" }).click();
  const after = await saved(page);
  expect(after.days[day].closedOn).toBeNull();
  expect(after.days[day].blockIds).toEqual(before.days[day].blockIds);
  expect(tidy(after)).toEqual(tidy(before));
  expect(after.blocks).toEqual(before.blocks);
  expect(after.thoughts).toEqual(before.thoughts);
});

test("a Result reached while planning stays in the plan, without its time", async ({ page }) => {
  await at(page, "07:00");
  const data = newMorning();
  data.slots.push({ id: "s1", kind: "block", blockId: "kids", title: "", day, start: 16 * 60, length: 60 }, { id: "s2", kind: "block", blockId: "john", title: "", day, start: 18 * 60, length: 90 });
  block(data, "kids").achievedOn = day;
  await open(page, "/today", data);
  const results = page.getByRole("region", { name: "Your Results" });
  await expect(results.getByRole("listitem").filter({ hasText: "Connect with my kids" })).toContainText("Got it");
  await expect(page.getByText("One Result, 1h 30m of Block Time.")).toBeVisible();
});

test("a thought becomes the first action of what it would give them", async ({ page }) => {
  await at(page, "07:00");
  await open(page, "/today", newMorning());
  await page.getByRole("button", { name: "Look at them" }).click();
  await page.getByRole("button", { name: "Where to? Call Mom about her birthday" }).click();
  await page.getByRole("menuitem", { name: "In a Result of its own" }).click();
  await page.getByRole("textbox", { name: /^What would it give you/ }).click();
  await typeOn(page, "Mom feels loved");
  await expect(page.getByRole("textbox", { name: "Why it's a must: Mom feels loved" })).toBeFocused();
  const data = await saved(page);
  const made = data.blocks.at(-1)!;
  expect(made).toMatchObject({ result: "Mom feels loved", actions: [{ text: "Call Mom about her birthday" }] });
  expect(data.days[day].blockIds).toContain(made.id);
  expect(data.thoughts.some((thought) => thought.text.startsWith("Call Mom"))).toBe(false);
});

test("a planned day can be changed, and left again in one tap", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today");
  await page.getByRole("button", { name: "Change the plan" }).click();
  await page.getByRole("button", { name: /^Add to today: Get ten lead donors/ }).click();
  await page.getByRole("button", { name: /^about .* for Get ten lead donors/ }).click();
  await page.getByRole("menuitem", { name: "Choose an hour" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Use it" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Back to today" }).first().click();
  await expect(focus(page)).toHaveText("Help my team close $100k this week");
  const times = timeOf(await saved(page), "donors");
  expect(times).toHaveLength(1);
  expect(times[0].start).not.toBeNull();
});

test("words still in a line count when the big button is pressed", async ({ page }) => {
  await at(page, "07:00");
  await open(page, "/today", newMorning());
  await page.getByRole("button", { name: "Add to today: Connect with my kids and have fun with them" }).click();
  await page.getByRole("textbox", { name: "What else do you want from today?" }).fill("Mom feels loved on her birthday");
  await page.getByRole("button", { name: "Picture it done" }).last().click();
  const picture = page.getByRole("dialog", { name: "Picture it done" });
  await expect(picture.getByText("Mom feels loved on her birthday")).toBeVisible();
  await picture.getByRole("button", { name: "Start the day" }).click();
  expect((await saved(page)).blocks.at(-1)!.result).toBe("Mom feels loved on her birthday");

  await at(page, "20:40");
  await page.reload();
  await page.getByRole("button", { name: "Close the day" }).click();
  const dialog = page.getByRole("dialog", { name: "Close the day" });
  await dialog.getByRole("textbox", { name: "What was great today?" }).fill("The walk with Emma");
  await dialog.getByRole("button", { name: "Close the day" }).click();
  await expect(page.getByRole("dialog").getByText("The walk with Emma")).toBeVisible();
  expect((await saved(page)).wins.filter((win) => win.text === "The walk with Emma")).toHaveLength(1);
});
