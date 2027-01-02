import { expect, test, type Locator, type Page } from "@playwright/test";
import { newAction, newBlock, newThought, newWeek } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { weekThoughts } from "@/lib/data/select";
import type { Data } from "@/lib/data/types";
import { addDays, mondayOf, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const monday = mondayOf(today());
const thought = (page: Page, text: string) => page.getByRole("button", { name: `${text}. Change the words` });
const group = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const field = (page: Page, name: RegExp | string) => page.getByRole("textbox", { name });
const plan = async (page: Page, week = monday) => (await saved(page)).weeks[week];

/** The sample, with two groups already made */
const withGroups = (): Data => {
  const data = sampleData();
  data.groups = [
    { id: "a", name: "Family", categoryId: "family" },
    { id: "b", name: "Home", categoryId: "" },
  ];
  data.thoughts = ["Call Mom", "Buy a gift", "Fix the light", "Clean the garage"].map((text, i) => newThought(text, { id: `t${i}`, groupId: i < 2 ? "a" : "b" }));
  return data;
};
/** Drags with a mouse, or by touch after a short press */
async function drag(page: Page, from: Locator, to: Locator, phone: boolean) {
  await from.scrollIntoViewIfNeeded();
  // Where things are going to be, not where they are halfway through a glide
  await page.waitForFunction(() => !document.getAnimations().some((one) => one.id === "settle"));
  const start = (await from.boundingBox())!;
  const end = (await to.boundingBox())!;
  const a = { x: start.x + 20, y: start.y + start.height / 2 };
  const b = { x: end.x + end.width / 2, y: end.y + Math.min(end.height / 2, 60) };
  if (!phone) {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 12 });
    await page.mouse.up();
    return;
  }
  const touch = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", at?: { x: number; y: number }) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
  await send("touchStart", a);
  await page.waitForTimeout(350);
  for (let i = 1; i <= 10; i++) await send("touchMove", { x: a.x + ((b.x - a.x) * i) / 10, y: a.y + ((b.y - a.y) * i) / 10 });
  await send("touchEnd");
}

test("thoughts are added one after the other, changed in place, and stay after a reload", async ({ page }) => {
  await open(page, "/week", "empty");
  const add = field(page, /^Add a thought$/);
  await add.fill("Call Mom");
  await add.press("Enter");
  await add.fill("Fix the kitchen light");
  await add.press("Enter");
  await expect(add).toBeFocused();
  await thought(page, "Call Mom").click();
  await field(page, /^Thought$/).fill("Call Mom on Sunday");
  await page.keyboard.press("Enter");
  await page.reload();
  await expect(thought(page, "Call Mom on Sunday")).toBeVisible();
  expect(weekThoughts(await saved(page), today()).map((one) => one.text)).toEqual(["Fix the kitchen light", "Call Mom on Sunday"]);
});

test("a thought can be deleted, set aside and given a day, and each can be undone", async ({ page }) => {
  await open(page, "/week", withGroups());
  const pick = async (name: string) => {
    await page.getByRole("button", { name: "More for Call Mom", exact: true }).click();
    await page.getByRole("menuitem", { name, exact: true }).click();
  };
  await pick("Delete");
  await expect(thought(page, "Call Mom")).toBeHidden();
  await expect(thought(page, "Buy a gift")).toBeFocused();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(thought(page, "Call Mom")).toBeVisible();
  await pick("Set aside");
  await expect(page.getByRole("button", { name: "Set aside, 1" })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await pick("Give it a day");
  await page.getByRole("menuitem", { name: "Tomorrow" }).click();
  await expect(thought(page, "Call Mom")).toBeHidden();
  expect((await saved(page)).thoughts.find((one) => one.id === "t0")).toMatchObject({ day: addDays(today(), 1), groupId: null });
});

test("thoughts gather into a few groups, and Undo brings the list back", async ({ page }) => {
  await open(page, "/week");
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect(page.getByText("7 thoughts, really 2 things, and 2 on their own")).toBeVisible();
  await expect(group(page, "Home").getByRole("listitem")).toHaveCount(2);
  await expect(page.locator("[data-settling]")).toHaveCount(0);
  const size = page.viewportSize()!;
  await fitsAcross(page);
  await page.setViewportSize(size);
  const data = await saved(page);
  expect(data.groups.length).toBeLessThanOrEqual(5);
  expect(data.groups.find((one) => one.name === "Keeper of the Family Flame")?.categoryId).toBe("family");
  expect(data.groups.find((one) => one.name === "Home")?.categoryId).toBe("");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("list", { name: "Captured" }).getByRole("listitem")).toHaveCount(7);
  expect((await saved(page)).groups).toEqual([]);
});

test("a thought is dragged to another group", async ({ page }, { project }) => {
  await open(page, "/week", withGroups());
  await drag(page, thought(page, "Call Mom"), group(page, "Home"), project.name === "phone");
  await expect(group(page, "Home").getByRole("listitem")).toHaveCount(3);
  await expect.poll(async () => (await saved(page)).thoughts.find((one) => one.id === "t0")?.groupId).toBe("b");
});

test("a thought moves from its menu and with the arrow keys, and an emptied group goes away", async ({ page }) => {
  await open(page, "/week", withGroups());
  await page.getByRole("button", { name: "More for Call Mom", exact: true }).click();
  await page.getByRole("menuitem", { name: "Move to a group" }).click();
  await page.getByRole("menuitemradio", { name: "Home" }).click();
  await expect(group(page, "Home").getByRole("listitem")).toHaveCount(3);
  await thought(page, "Buy a gift").focus();
  await page.keyboard.press("ArrowRight");
  await expect(group(page, "Family")).toBeHidden();
  await expect(thought(page, "Buy a gift")).toBeFocused();
});

test("groups are renamed, put together and taken apart", async ({ page }) => {
  await open(page, "/week", withGroups());
  await group(page, "Home").getByRole("textbox", { name: "Name of this group" }).fill("A calm house");
  await expect.poll(async () => (await saved(page)).groups[1].name).toBe("A calm house");
  await page.getByRole("button", { name: "More for the group Family" }).click();
  await page.getByRole("menuitem", { name: "Put together with" }).click();
  await page.getByRole("menuitem", { name: "A calm house" }).click();
  await expect(group(page, "A calm house").getByRole("listitem")).toHaveCount(4);
  await page.getByRole("button", { name: "More for the groups" }).click();
  await page.getByRole("menuitem", { name: /Ungroup them all/ }).click();
  await expect(page.getByRole("list", { name: "Captured" }).getByRole("listitem")).toHaveCount(4);
});

test("a group becomes a Result with its why, and only then joins the week", async ({ page }) => {
  await open(page, "/week", withGroups());
  await page.getByRole("button", { name: "Turn Family into a Result" }).click();
  const join = page.getByRole("button", { name: "Add to this week" });
  await expect(field(page, /^Result:/)).toBeFocused();
  await page.keyboard.type("Mom feels loved");
  await expect(join).toBeDisabled();
  await page.keyboard.press("Enter");
  await page.keyboard.type("She has always been there for me");
  await page.getByRole("button", { name: "Make Call Mom a must" }).click();
  await join.click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: /^Mom feels loved/ }).first()).toBeVisible();
  const data = await saved(page);
  const made = data.blocks.at(-1)!;
  expect(made).toMatchObject({ result: "Mom feels loved", purpose: "She has always been there for me", categoryId: "family" });
  expect(made.actions.map((action) => [action.text, action.must])).toEqual([["Call Mom", true], ["Buy a gift", false]]);
  expect(data.weeks[monday].blockIds).toContain(made.id);
  expect(data.groups.map((one) => one.id)).toEqual(["b"]);
});

test("left without a word it's a group again, and left without its why it waits", async ({ page }) => {
  await open(page, "/week", withGroups());
  await page.getByRole("button", { name: "Turn Family into a Result" }).click();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(group(page, "Family").getByRole("listitem")).toHaveCount(2);
  expect((await saved(page)).groups.map((one) => one.id)).toEqual(["a", "b"]);

  await page.getByRole("button", { name: "Turn Family into a Result" }).click();
  await field(page, /^Result:/).fill("Mom feels loved");
  await page.keyboard.press("Escape");
  await page.reload();
  const waiting = page.getByRole("list", { name: "Nearly ready for your week" });
  await expect(waiting).toBeVisible();
  const id = (await saved(page)).blocks.at(-1)!.id;
  expect((await plan(page)).blockIds).not.toContain(id);
  await waiting.getByRole("button", { name: /^Mom feels loved/ }).click();
  await field(page, /^Purpose:/).fill("She has always been there for me");
  await page.getByRole("button", { name: "Add to this week" }).click();
  await expect.poll(async () => (await plan(page)).blockIds).toContain(id);
});

test("a group joins a Result that's already there", async ({ page }) => {
  await open(page, "/week", withGroups());
  await page.getByRole("button", { name: "More for the group Family" }).click();
  await page.getByRole("menuitem", { name: "Add to a Result" }).click();
  await page.getByRole("menuitem", { name: /^Connect with my kids/ }).click();
  await expect(group(page, "Family")).toBeHidden();
  expect((await saved(page)).blocks[0].actions.slice(-2).map((action) => action.text)).toEqual(["Call Mom", "Buy a gift"]);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(group(page, "Family").getByRole("listitem")).toHaveCount(2);
});

test("3 to Thrive is chosen and ordered, and stops kindly at five", async ({ page }, { project }) => {
  const data = sampleData();
  data.weeks[monday].blockIds.push("extra");
  data.blocks.push(newBlock({ id: "extra", result: "Feel at home in the kitchen", purpose: "It's where we all meet" }));
  await open(page, "/week", data);
  await page.getByRole("button", { name: "Change these" }).click();
  const top = page.getByRole("list", { name: "Your top Results, in order" });
  await page.getByRole("button", { name: "More for Help my team close $100k this week" }).click();
  await page.getByRole("menuitem", { name: "Move up" }).click();
  await expect.poll(async () => (await plan(page)).thrive).toEqual(["sales", "kids", "energy"]);
  await drag(page, top.getByRole("listitem").nth(2), top.getByRole("listitem").nth(0), project.name === "phone");
  await expect.poll(async () => (await plan(page)).thrive).toEqual(["energy", "sales", "kids"]);
  for (const name of ["Choose Make John feel special tonight", "Choose Get ten lead donors to say yes", "Choose Lock in a venue we're proud of"]) await page.getByRole("button", { name }).click();
  await expect(page.getByText("Five is the most for one week. Take one out first.")).toBeVisible();
  expect((await plan(page)).thrive).toHaveLength(5);
  await page.getByRole("button", { name: "More for Get ten lead donors to say yes" }).click();
  await page.getByRole("menuitem", { name: /Take out of the top/ }).click();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("region", { name: "3 to Thrive" }).getByRole("listitem")).toHaveCount(4);
});

test("what was set aside comes back, and a Result outside the week can be brought in", async ({ page }) => {
  const data = withGroups();
  data.thoughts.push(newThought("Learn to sail", { resting: true }));
  data.blocks.find((one) => one.id === "john")!.resting = true;
  data.blocks.push(newBlock({ id: "sail", categoryId: "body", result: "Feel free on the water", purpose: "It clears my head", actions: [newAction("Book a lesson")] }));
  await open(page, "/week", data);
  await page.getByRole("button", { name: "Set aside, 2" }).click();
  await page.getByRole("button", { name: "Bring back Learn to sail" }).click();
  await expect(thought(page, "Learn to sail")).toBeVisible();
  await page.getByRole("button", { name: "Bring back Make John feel special tonight" }).click();
  await expect.poll(async () => (await saved(page)).blocks.find((one) => one.id === "john")?.resting).toBe(false);
  await page.getByRole("button", { name: "1 Result not in this week" }).click();
  await page.getByRole("button", { name: "Bring Feel free on the water into the week" }).click();
  await expect.poll(async () => (await plan(page)).blockIds).toContain("sail");
});

test("taking a Result out of the week keeps its time waiting", async ({ page }) => {
  await open(page, "/week");
  const before = (await saved(page)).slots.filter((slot) => slot.blockId === "john").length;
  await page.getByRole("button", { name: "More for Make John feel special tonight" }).click();
  await page.getByRole("menuitem", { name: /Take out of this week/ }).click();
  await expect(page.getByRole("button", { name: /^Make John feel special tonight/ })).toBeHidden();
  const mine = (await saved(page)).slots.filter((slot) => slot.blockId === "john");
  expect(mine).toHaveLength(before);
  expect(mine.every((slot) => slot.day === null)).toBe(true);
});

test("a week that isn't planned leads to its plan, and a started one continues", async ({ page }) => {
  await open(page, `/week?day=${addDays(monday, 7)}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Next Week");
  await expect(thought(page, "Pay the mortgage")).toBeVisible();
  await page.getByRole("button", { name: "Plan next week" }).click();
  await expect(page).toHaveURL(`/week/plan?day=${addDays(monday, 7)}`);

  const data = sampleData();
  data.weeks = { [monday]: { ...newWeek(), step: "gather" } };
  await page.evaluate((text) => localStorage.setItem("rpm-data", text), JSON.stringify(data));
  await page.goto("/week");
  await expect(page.getByText("You started planning this week.")).toBeVisible();
  await page.getByRole("button", { name: "Keep planning" }).click();
  await expect(page).toHaveURL(`/week/plan?day=${monday}`);
});

test("weeks can be turned, and last week only looks back", async ({ page }) => {
  await open(page, "/week");
  await page.getByRole("button", { name: "The week before" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Last Week");
  await expect(page.getByText("Nothing was planned for last week.")).toBeVisible();
  await expect(field(page, /^Add a thought$/)).toBeHidden();
  await page.getByRole("button", { name: "This week", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This Week");
  await page.getByRole("button", { name: "Calendar" }).click();
  await expect(page).toHaveURL("/week/calendar");
});

test("gathering works with motion off, and everything fits with 40 long thoughts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const data = sampleData();
  data.thoughts = Array.from({ length: 40 }, (_, i) => newThought(i % 9 ? `Call the client about number ${i}` : `https://example.com/${"verylong".repeat(25)}${i}`));
  await open(page, "/week", data);
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect(page.getByText(/^40 thoughts, really 1 thing/)).toBeVisible();
  await fitsAcross(page);
});

test("on planning day, everything is about the week ahead", async ({ page }) => {
  const sunday = addDays(monday, 6);
  await page.clock.setFixedTime(new Date(`${sunday}T10:00:00`));
  const data = { ...sampleData(), weeks: {}, slots: [] };
  await open(page, "/week", data);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Next Week");
  await page.getByRole("button", { name: "Add a Result to next week" }).click();
  await page.keyboard.type("Sleep like a baby");
  await page.keyboard.press("Enter");
  await page.keyboard.type("I'm kinder when I'm rested");
  await page.getByRole("button", { name: "Add to next week" }).click();
  await page.getByRole("button", { name: "Plan next week" }).click();
  await expect(page).toHaveURL(`/week/plan?day=${addDays(monday, 7)}`);
  const { weeks, blocks } = await saved(page);
  expect(weeks[addDays(monday, 7)].blockIds).toEqual([blocks.find((one) => one.result === "Sleep like a baby")!.id]);
});

test("a planned week shows the way to its plan, and its backup plan on the Result", async ({ page }) => {
  const data = sampleData();
  const id = data.weeks[monday].thrive[0];
  data.weeks[monday] = { ...data.weeks[monday], ahead: [{ blockId: id, challenge: "A late meeting", backup: "Breakfast together instead" }] };
  await open(page, `/week?day=${monday}&result=${id}`, data);
  await expect(field(page, "Backup plan")).toHaveValue("Breakfast together instead");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Look at the plan" }).click();
  await expect(page).toHaveURL(`/week/plan?day=${monday}`);
});

test("half a thought survives a reload", async ({ page }) => {
  await open(page, `/week?day=${monday}`);
  await field(page, /^Add a thought$/).fill("Ask Dana about the");
  await page.reload();
  await expect(field(page, /^Add a thought$/)).toHaveValue("Ask Dana about the");
});

test("by keyboard, a button that goes away leaves the focus where it was", async ({ page, isMobile }) => {
  test.skip(isMobile, "For a real keyboard");
  await open(page, `/week?day=${monday}`);
  await page.getByRole("button", { name: "Change these" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("list", { name: "Your top Results, in order" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest("#main")))).toBe(true);
});

test("a first Result gets a part of life right where it's asked", async ({ page }) => {
  await open(page, `/week?day=${monday}`, "empty");
  await page.getByRole("button", { name: "Add a Result to this week" }).click();
  await page.getByRole("button", { name: "Category: none yet" }).click();
  await page.getByRole("menuitem", { name: "Health" }).click();
  await expect(page.getByRole("button", { name: "Category: Health" })).toBeVisible();
  expect((await saved(page)).categories).toMatchObject([{ name: "Health", color: "teal" }]);
});

test("a Result joins the week only with a part of life, and a group about one brings it along", async ({ page }) => {
  const data = withGroups();
  data.categories = data.categories.filter((one) => one.id !== "family");
  data.groups = [{ id: "a", name: "Family", categoryId: "" }, { id: "b", name: "Things that came up", categoryId: "" }];
  await open(page, "/week", data);
  await page.getByRole("button", { name: "Turn Family into a Result" }).click();
  await expect(page.getByRole("button", { name: "Category: Family" })).toBeVisible();
  // Nothing written: the group is back, and the part of life that came along is gone again
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(group(page, "Family").getByRole("listitem")).toHaveCount(2);
  expect((await saved(page)).categories.map((one) => one.name)).not.toContain("Family");

  await page.getByRole("button", { name: "Turn Things that came up into a Result" }).click();
  await field(page, /^Result:/).fill("I know where everything is");
  await field(page, /^Purpose:/).fill("My head is quiet");
  await expect(page.getByRole("button", { name: "Add to this week" })).toHaveCount(0);
  await page.getByRole("button", { name: "Choose its part of life" }).click();
  await page.locator("[role^=menuitem]").filter({ hasText: "Raving Fan Team" }).click();
  await page.getByRole("button", { name: "Add to this week" }).click();
  await expect.poll(async () => (await plan(page)).blockIds).toContain((await saved(page)).blocks.at(-1)!.id);
});

test("a top Result keeps its why in the table of hours", async ({ page }) => {
  await open(page, "/week");
  const why = "This is what I'm made for. They deserve all of me, not what's left of me.";
  await expect(page.getByRole("button", { name: `Connect with my kids and have fun with them ${why}` }).first()).toBeVisible();
  await expect(page.getByText(why)).toHaveCount(2);
});

test("on Sunday, a Result made for next week is one tap away", async ({ page }) => {
  const sunday = addDays(monday, 6);
  await page.clock.setFixedTime(new Date(`${sunday}T10:00:00`));
  const data = sampleData();
  data.weeks = { [monday]: { ...data.weeks[monday], plannedOn: monday } };
  await open(page, "/week", data);
  await expect(page.getByRole("button", { name: /in next week$/ })).toHaveCount(0);
  await field(page, /^Add a thought$/).fill("Fix the gate");
  await page.keyboard.press("Enter");
  const made = { ...data.blocks[0], id: "made" };
  await page.evaluate(
    ([next, block]) => {
      const now = JSON.parse(localStorage.getItem("rpm-data")!);
      now.blocks.push(block);
      now.weeks[next as string] = { blockIds: ["made"], thrive: [], ahead: [], missed: "", step: null, plannedOn: null };
      localStorage.setItem("rpm-data", JSON.stringify(now));
    },
    [addDays(monday, 7), made] as const,
  );
  await page.reload();
  await page.getByRole("button", { name: "1 Result in next week" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Next Week" })).toBeVisible();
});
