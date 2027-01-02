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
  const ask = page.getByRole("textbox", { name: "What do you want from today?" });
  await ask.fill("Mom feels loved on her birthday");
  await ask.press("Enter");
  await page.getByRole("textbox", { name: "Why it's a must: Mom feels loved" }).fill("She raised four of us.");
  // A thought kept for today joins a Result
  await page.getByRole("button", { name: "Where does “Ask Priya about the school play” belong?" }).click();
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
  await page.getByRole("textbox", { name: "What do you want from today?" }).fill("A calm ho");
  await page.reload();
  await expect(page.getByRole("heading", { level: 3, name: "Connect with my kids" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "What do you want from today?" })).toHaveValue("A calm ho");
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
  await page.getByRole("button", { name: "I got it" }).click();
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
  await expect(dialog.getByRole("button", { name: /^Waits for a day: Make major progress/ })).toBeVisible();
  // Nothing changes before they say so
  expect(tidy(await saved(page))).toEqual(tidy(before));
  await dialog.getByRole("button", { name: "Keep only the musts" }).click();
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
  await dialog.getByRole("button", { name: "Goes along: Leave a note in his bag. Change" }).click();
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

  await page.reload();
  await page.getByRole("button", { name: "Open the day again" }).click();
  expect((await saved(page)).days[day].closedOn).toBeNull();
});

test("a day nobody planned asks what they want, and ends kindly", async ({ page }) => {
  await at(page, "10:30");
  await open(page, "/today", "empty");
  await expect(page.getByRole("textbox", { name: "What do you want from today?" })).toBeVisible();
  await page.getByRole("button", { name: "Leave today open" }).click();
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

test("time from earlier is offered again, and nothing is lost", async ({ page }) => {
  await at(page, "07:00");
  const data = newMorning();
  data.slots = data.slots.filter((slot) => slot.blockId !== "john" && slot.blockId !== "kids");
  data.slots.push({ id: "waits", kind: "block", blockId: "john", title: "", day: null, start: null, length: 90 });
  data.slots.push({ id: "lost", kind: "block", blockId: "kids", title: "", day: addDays(day, -1), start: 600, length: 45 });
  await open(page, "/today", data);
  await page.getByRole("button", { name: "Time from earlier for Make John feel special tonight" }).click();
  await page.getByRole("menuitem", { name: "Tomorrow" }).click();
  await page.getByRole("button", { name: /^Add to today: Connect/ }).click();
  const { slots } = await saved(page);
  expect(slots.find((slot) => slot.id === "waits")).toMatchObject({ day: tomorrow, start: null, length: 90 });
  expect(slots.find((slot) => slot.id === "lost")).toMatchObject({ day, start: null, length: 45 });
});
