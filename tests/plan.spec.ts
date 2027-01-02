import { expect, test, type Page } from "@playwright/test";
import { emptyData, newAction, newBlock, newCategory, newThought, newWeek } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { blocksInWeek } from "@/lib/data/select";
import type { Data, Slot, WeekPlan } from "@/lib/data/types";
import { addDays, mondayOf, today, weekOf } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const WEEK = addDays(mondayOf(today()), 7);
const PLAN = `/week/plan?day=${WEEK}`;
const LONG = "I want to completely transform the way our whole family spends evenings together so that everybody feels heard, rested and excited about tomorrow. Superlongwordwithoutanyspaceinsideitatall";

/** The invented person, with next week as far as the test needs it */
const withWeek = (plan: Partial<WeekPlan>, change?: (data: Data) => void): Data => {
  const data = sampleData();
  data.weeks[WEEK] = { ...newWeek(), ...plan };
  change?.(data);
  return data;
};
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { level: 2, name });
const onward = (page: Page, name: string) => button(page, `When you're ready ${name}`).click();
const plan = async (page: Page) => (await saved(page)).weeks[WEEK];
async function reload(page: Page) {
  await page.reload();
  await expect(page.locator("h1").first()).toBeVisible();
}

test("it opens with the vision and purpose, before any list", async ({ page }) => {
  await open(page, PLAN);
  const { vision, purpose } = await saved(page);
  await expect(heading(page, "Connect to your driving force")).toBeVisible();
  await expect(page.getByText(vision).first()).toBeVisible();
  await expect(page.getByText(purpose).first()).toBeVisible();
  // Nothing else is on the page yet, apart from the names of what comes later
  await expect(page.getByText("Connect with my kids and have fun with them")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("textbox")).toHaveCount(2);
  await expect(page.getByRole("list", { name: "Still ahead" }).getByRole("button", { name: "Block Time" })).toBeVisible();
});

test("planning a week from start to end, and it's all there after a reload", async ({ page }) => {
  await open(page, PLAN, withWeek({ thrive: ["john"] }));
  const vision = page.getByRole("main").getByRole("textbox").first();
  await vision.fill("A life full of laughter.");
  await onward(page, "Own your categories");
  await expect(heading(page, "Own your categories")).toBeFocused();
  await expect(button(page, "Driving force A life full of laughter.")).toBeVisible();

  await onward(page, "Look back at this week");
  await page.getByRole("textbox", { name: "Add: a win" }).fill("Ran with Johnny");
  await page.keyboard.press("Enter");
  await page.getByRole("textbox", { name: "What didn't happen, and why?" }).fill("The venue. I said yes to too much.");

  await onward(page, "What do your projects need next week?");
  await button(page, "Add it: Lock in a venue we're proud of").click();
  await onward(page, "Gather it into Results");
  await onward(page, "Block Time");
  await button(page, /^Give Thursday time for Lock in a venue/).click();
  await onward(page, "3 to Thrive");
  await onward(page, "Set yourself up to win");
  await button(page, "See the week you made").click();

  await expect(page.getByRole("heading", { name: "This is your week, Joy." })).toBeVisible();
  await expect(page.getByText("He's been carrying a lot. I want him to know I see it.")).toBeVisible();
  // To the week they just planned, not to the one that's ending
  await button(page, "Go to Next Week").click();
  await expect(page).toHaveURL(new RegExp(`/week\\?day=${WEEK}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Next Week" })).toBeVisible();

  await page.goto(PLAN);
  await expect(button(page, "See your week")).toBeVisible();
  await expect(button(page, "Driving force A life full of laughter.")).toBeVisible();
  await expect(button(page, /^Look back Ran with Johnny/)).toBeVisible();
  const data = await saved(page);
  expect(data.weeks[WEEK]).toMatchObject({ plannedOn: today(), missed: "The venue. I said yes to too much.", thrive: ["john"] });
  expect(blocksInWeek(data, WEEK).map((block) => block.id)).toEqual(expect.arrayContaining(["john", "venue"]));
  expect(data.slots.filter((slot) => slot.blockId === "venue" && slot.day === addDays(WEEK, 3) && slot.kind === "block")).toHaveLength(1);
});

test("a first week works from nothing", async ({ page }) => {
  await open(page, PLAN, "empty");
  await page.getByRole("main").getByRole("textbox").first().fill("To feel free.");
  await onward(page, "Own your categories");
  await button(page, "Family").click();
  await button(page, "Health").click();
  await page.getByRole("textbox", { name: "Family: what needs to happen now?" }).fill("Plan a trip");
  await onward(page, "Look back at this week");
  await onward(page, "Gather it into Results");
  await onward(page, "Block Time");
  await button(page, "A new Result").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  const data = await saved(page);
  expect(data.vision).toBe("To feel free.");
  expect(data.categories.map((one) => one.name)).toEqual(["Family", "Health"]);
  expect(data.thoughts.map((one) => one.text)).toEqual(["Plan a trip"]);
});

test("leaving in the middle and picking it up again", async ({ page }) => {
  await open(page, PLAN);
  await onward(page, "Own your categories");
  await onward(page, "Look back at this week");
  await expect.poll(async () => (await plan(page)).step).toBe("back");
  await button(page, "Finish it later").click();
  await expect(page).toHaveURL(new RegExp(`/week\\?day=${WEEK}$`));
  await page.goto(PLAN);
  await expect(heading(page, "Look back at this week")).toBeVisible();
  await expect(button(page, /^Driving force/)).toBeVisible();
  expect((await plan(page)).plannedOn).toBeNull();
});

test("going back to an earlier part doesn't lose how far it got", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "hours" }));
  await button(page, /^Categories/).click();
  await expect(heading(page, "Own your categories")).toBeVisible();
  await expect(button(page, /^Gather/)).toBeVisible();
  expect((await plan(page)).step).toBe("hours");
});

test("something that comes up while looking at a category waits in Gather", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "categories" }));
  await page.getByRole("textbox", { name: /^Keeper of the Family Flame: what needs to happen now/ }).fill("Book the cabin");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Ask Johnny about Saturday");
  // Leaving the line is enough, it doesn't need Enter
  await onward(page, "Look back at this week");
  await reload(page);
  const thoughts = (await saved(page)).thoughts.filter((one) => ["Book the cabin", "Ask Johnny about Saturday"].includes(one.text));
  expect(thoughts).toHaveLength(2);
  expect(thoughts.every((one) => one.day === null && !one.resting && one.categoryId === "family")).toBe(true);
  // They belong together already, so Gather keeps them together
  await page.goto("/week");
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect.poll(async () => (await saved(page)).groups[0]).toMatchObject({ name: "Keeper of the Family Flame", categoryId: "family" });
});

test("an unfinished Result can come along, be set aside or be let go", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "back" }));
  await button(page, "Bring it along: Make John feel special tonight").click();
  await expect(button(page, "In the week. Take out of next week: Make John feel special tonight")).toBeVisible();
  await button(page, "More for Get ten lead donors to say yes").click();
  await page.getByRole("menuitem", { name: /^Set it aside/ }).click();
  await button(page, "More for Help my team close $100k this week").click();
  await page.getByRole("menuitem", { name: "Let it go" }).click();
  await expect(button(page, "More for Help my team close $100k this week")).toHaveCount(0);
  await reload(page);
  const data = await saved(page);
  expect(data.weeks[WEEK].blockIds).toContain("john");
  expect(data.blocks.find((one) => one.id === "donors")?.resting).toBe(true);
  expect(data.blocks.some((one) => one.id === "sales")).toBe(false);
  await button(page, "In the week. Take out of next week: Make John feel special tonight").click();
  await expect.poll(async () => (await plan(page)).blockIds).not.toContain("john");
});

test("a top Result gets its time, and a backup plan for what might get in the way", async ({ page }) => {
  await open(page, PLAN, withWeek({ blockIds: ["kids", "john"], thrive: ["kids", "john"], step: "win" }));
  const good = button(page, /^First free hour: \w+day at .+/);
  await good.first().click();
  await expect.poll(async () => (await saved(page)).slots.filter((slot) => slot.blockId === "kids" && weekOf(WEEK).includes(slot.day ?? "") && slot.start !== null).length).toBe(1);
  await page.getByRole("textbox", { name: "What might get in the way of: Make John feel special tonight" }).fill("Late calls");
  await page.getByRole("textbox", { name: "Backup plan for: Make John feel special tonight" }).fill("Ana takes them");
  await reload(page);
  await expect(page.getByRole("textbox", { name: "Backup plan for: Make John feel special tonight" })).toHaveValue("Ana takes them");
  expect((await plan(page)).ahead).toEqual([{ blockId: "john", challenge: "Late calls", backup: "Ana takes them" }]);
});

test("the week can be switched, and an odd address still works", async ({ page }) => {
  await open(page, PLAN);
  await button(page, /^Next week/).click();
  await page.getByRole("menuitemradio", { name: /^This week/ }).or(page.getByRole("menuitem", { name: /^This week/ })).click();
  await expect(page).toHaveURL(new RegExp(`day=${mondayOf(today())}`));
  // The sample week is already planned, so everything is folded
  await expect(button(page, "See your week")).toBeVisible();
  await button(page, /^Driving force/).click();
  await button(page, "Done").click();
  await expect(button(page, "See your week")).toBeVisible();
  await page.goto("/week/plan?day=nonsense");
  await expect(page.locator("h1")).toHaveText("Plan your week");
});

test("it works with the keyboard alone", async ({ page }) => {
  await open(page, PLAN);
  await button(page, "When you're ready Own your categories").focus();
  await page.keyboard.press("Enter");
  await expect(heading(page, "Own your categories")).toBeFocused();
  await button(page, /^Driving force/).focus();
  await page.keyboard.press("Space");
  await expect(heading(page, "Connect to your driving force")).toBeFocused();
});

/** The same moment for everyone who runs this: a day of the week before, or of the planned week */
const at = (page: Page, day: string, hour = 17) => page.clock.install({ time: new Date(`${day}T${String(hour).padStart(2, "0")}:00:00-05:00`) });
const [SUN, MON, WED] = [-1, 0, 2].map((n) => addDays(WEEK, n));
const time = (id: string, blockId: string, day: string | null, length = 60, start: number | null = null): Slot => ({ id, kind: "block", blockId, title: "", day, start, length });
/** Someone who made two Results on This Week, in the week before the one they plan */
function started(change?: (data: Data) => void): Data {
  const data = { ...emptyData(), welcomed: true, vision: "To feel free.", lastSeen: SUN };
  data.categories = [newCategory({ id: "body", name: "Energy", color: "teal" }), newCategory({ id: "team", name: "Team", color: "blue", area: "Professional" })];
  data.blocks = [
    newBlock({ id: "run", categoryId: "body", result: "Feel strong again", purpose: "I'm a better dad when I've moved.", createdOn: SUN }),
    newBlock({ id: "book", categoryId: "team", result: "Finish the first chapter", purpose: "This story needs out.", createdOn: SUN, actions: [newAction("Write"), newAction("Edit"), newAction("Send it")] }),
  ];
  data.weeks[addDays(WEEK, -7)] = { ...newWeek(), blockIds: ["run", "book"] };
  data.weeks[WEEK] = { ...newWeek(), step: "back" };
  change?.(data);
  return data;
}

test("on a Sunday the plan is for next week, whatever the planning day, and Results made this week come along in one step", async ({ page }) => {
  await at(page, SUN);
  await open(page, "/week/plan", started((data) => void (data.settings.planningDay = 3)));
  await expect(button(page, /^Next week/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "2 Results are ready for next week" })).toBeVisible();
  await expect(page.getByText("This story needs out.")).toBeVisible();
  await button(page, "Bring all 2 along").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "In the week. Take out of next week: Feel strong again")).toBeFocused();
  await expect.poll(async () => (await plan(page)).blockIds).toEqual(["run", "book"]);
  await button(page, "Undo").click();
  await expect.poll(async () => (await plan(page)).blockIds).toEqual([]);
  // Missed here, they're still offered where the week takes shape
  await onward(page, "Gather it into Results");
  await expect(page.getByText("Feel strong again and 1 more aren't in next week yet.")).toBeVisible();
  await button(page, "Bring them along").click();
  await expect(page.getByRole("list", { name: "Results for next week" }).getByRole("listitem")).toHaveCount(2);
  await expect(page.getByText("3 things to do, really 2 Results.")).toBeVisible();
});

test("early in the week the plan is for this week, and ends there", async ({ page }) => {
  await at(page, MON, 9);
  await open(page, "/week/plan", started((data) => Object.assign(data.weeks[WEEK], { step: "win", blockIds: ["run"] })));
  await expect(button(page, /^This week/)).toBeVisible();
  await button(page, "See the week you made").click();
  await button(page, "Go to This Week").click();
  await expect(page).toHaveURL(new RegExp(`/week\\?day=${WEEK}$`));
  await expect(page.getByRole("heading", { level: 1, name: "This Week" })).toBeVisible();
});

test("on the Wednesday after a Sunday plan, This Week shows it", async ({ page }) => {
  await at(page, WED, 9);
  await open(page, "/week", started((data) => Object.assign(data.weeks[WEEK], { step: "win", blockIds: ["run"], thrive: ["run"], plannedOn: SUN })));
  await expect(page.getByRole("region", { name: "3 to Thrive" }).getByText("Feel strong again")).toBeVisible();
});

test("last week's wins and moments come first, also when nothing was planned", async ({ page }) => {
  await at(page, MON, 9);
  await open(
    page,
    PLAN,
    started((data) => {
      data.weeks = { [WEEK]: { ...newWeek(), step: "back" } };
      data.blocks[0].achievedOn = addDays(WEEK, -4);
      data.wins = [
        { id: "w", day: addDays(WEEK, -4), kind: "win", text: "Feel strong again", categoryId: "body", blockId: "run" },
        { id: "m", day: addDays(WEEK, -3), kind: "moment", text: "Snow on the way home", categoryId: "", blockId: null },
        { id: "old", day: addDays(WEEK, -12), kind: "win", text: "Something older", categoryId: "", blockId: null },
      ];
    }),
  );
  const light = page.getByRole("region", { name: "Worth celebrating" });
  await expect(light.getByRole("textbox", { name: "A win", exact: true })).toHaveValue("Feel strong again");
  await expect(light.getByText("I'm a better dad when I've moved.")).toBeVisible();
  await expect(light.getByRole("textbox", { name: "A magic moment", exact: true })).toHaveValue("Snow on the way home");
  await expect(page.getByText("Something older")).toHaveCount(0);
});

test("time that has passed counts as used, until the person says it didn't happen", async ({ page }) => {
  await at(page, SUN);
  const [tue, fri] = [addDays(WEEK, -6), addDays(WEEK, -3)];
  await open(page, PLAN, started((data) => void (data.slots = [time("a", "run", tue, 60, 420), time("b", "run", fri, 90), time("c", "book", fri)])));
  await expect(page.getByText("It had 2h 30m this week.")).toBeVisible();
  await button(page, "Bring them all").click();
  await expect.poll(async () => (await plan(page)).blockIds).toEqual(["run", "book"]);
  // Coming along doesn't move any time by itself
  expect((await saved(page)).slots.map((slot) => slot.day)).toEqual([tue, fri, fri]);
  await button(page, "Some of that didn't happen: 2h 30m for Feel strong again").click();
  await page.locator('[role^="menuitem"]').filter({ hasText: "Friday" }).click();
  await expect(page.getByText("It had 1h this week. 1h 30m more is waiting for a day.")).toBeFocused();
  await expect.poll(async () => (await saved(page)).slots.map((slot) => slot.day)).toEqual([tue, null, fri]);
  await button(page, "That time didn't happen: 1h on Friday for Finish the first chapter").click();
  await expect.poll(async () => (await saved(page)).slots.map((slot) => slot.day)).toEqual([tue, null, null]);
  await button(page, "Undo").click();
  await expect.poll(async () => (await saved(page)).slots.map((slot) => slot.day)).toEqual([tue, null, fri]);
});

test("half-typed words are still there after a reload, and are kept only once", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "categories" }));
  const family = page.getByRole("textbox", { name: /^Keeper of the Family Flame: what needs to happen now/ });
  await family.click();
  await page.keyboard.type("Book the ca");
  await reload(page);
  await expect(family).toHaveValue("Book the ca");
  await expect(page.getByRole("textbox", { name: /^Soulmate: what needs to happen now/ })).toHaveValue("");
  await family.click();
  await page.keyboard.press("End");
  await page.keyboard.type("bin");
  await page.keyboard.press("Enter");
  await expect(family).toHaveValue("");
  await reload(page);
  await expect(family).toHaveValue("");
  expect((await saved(page)).thoughts.filter((one) => one.text.startsWith("Book the ca")).map((one) => one.text)).toEqual(["Book the cabin"]);
});

test("the focus follows what happened when a button takes itself away", async ({ page, isMobile }) => {
  const press = async (name: string | RegExp) => {
    await button(page, name).focus();
    await page.keyboard.press("Enter");
  };
  await open(page, PLAN, withWeek({ step: "back" }));
  await press("More for Connect with my kids and have fun with them");
  await page.locator('[role^="menuitem"]').filter({ hasText: "Set it aside" }).press("Enter");
  await expect(button(page, /^Help my team close \$100k this week/)).toBeFocused();
  await press("Bring them all");
  await expect(button(page, "In the week. Take out of next week: Help my team close $100k this week")).toBeFocused();

  await button(page, /^Categories/).click();
  const family = page.getByRole("textbox", { name: /^Keeper of the Family Flame: what needs to happen now/ });
  await family.fill("Book the cabin");
  await page.keyboard.press("Enter");
  await press("Take out: Book the cabin");
  if (!isMobile) await expect(family).toBeFocused();

  // A planned week: a part closes again, and its line has the focus
  await page.goto(`/week/plan?day=${mondayOf(today())}`);
  await press(/^Categories/);
  await press("Done");
  await expect(button(page, /^Categories/)).toBeFocused();
  await press("See your week");
  await press("Change something");
  await expect(page.locator("h1")).toBeFocused();
});

test("giving a top Result its first free hour puts the focus on that time", async ({ page }) => {
  await open(page, PLAN, withWeek({ blockIds: ["john"], thrive: ["john"], step: "win" }));
  await expect(page.getByText("First free hour")).toBeVisible();
  await button(page, /^First free hour: Monday at/).focus();
  await page.keyboard.press("Enter");
  await expect(button(page, /^Monday at .+ Change$/)).toBeFocused();
});

test("a group that becomes a Result joins the others, with its why", async ({ page }) => {
  await open(page, PLAN, withWeek({ blockIds: ["john"], step: "gather" }));
  const list = page.getByRole("list", { name: "Results for next week" });
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await button(page, "Gather these").click();
  await button(page, /^Turn .+ into a Result$/).first().click();
  await page.getByRole("textbox", { name: /^Result: what do I really want/ }).fill("A house that takes care of us");
  await page.getByRole("textbox", { name: /^Purpose: why is it a must/ }).fill("When it's calm, so am I.");
  await button(page, "Add to next week").click();
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await expect(list.getByText("When it's calm, so am I.")).toBeVisible();
  await expect(list.getByRole("button", { name: /^A house that takes care of us/ })).toBeFocused();
  await expect(list.getByRole("button", { name: /^A house that takes care of us/ })).toBeInViewport();
  await reload(page);
  await expect(list.getByRole("listitem")).toHaveCount(2);
});

test("a week without a Result stays open, and leads back to gathering", async ({ page }) => {
  await open(page, PLAN, { ...emptyData(), welcomed: true, weeks: { [WEEK]: { ...newWeek(), step: "win" } } });
  await button(page, "See your week").click();
  await expect(page.getByRole("heading", { name: "Your week is still open." })).toBeVisible();
  expect(await plan(page)).toMatchObject({ plannedOn: null, step: "win" });
  await button(page, "Go back to gathering").click();
  await expect(heading(page, "Gather it into Results")).toBeVisible();
  await page.goto(`/week?day=${WEEK}`);
  await expect(button(page, "Keep planning")).toBeVisible();
});

test("a category shows its vision, its why, and what it's after in a year and in 90 days", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "categories" }));
  await expect(page.getByText("In a year Run a half marathon")).toBeVisible();
  await expect(page.getByText("In 90 days Train four days a week")).toBeVisible();
  const why = page.getByRole("textbox", { name: "World-Class Energy: why do I want it?" });
  await expect(why).toHaveValue("So I have more to give, for longer.");
  await why.fill("So I can keep up with them.");
  await reload(page);
  await expect(why).toHaveValue("So I can keep up with them.");
});

for (const step of ["force", "categories", "back", "projects", "gather", "win", "folded", "ending"])
  test(`long words fit at every size: ${step}`, async ({ page }) => {
    const data = withWeek({ blockIds: ["kids", "john"], thrive: ["kids", "john"], step, ahead: [{ blockId: "kids", challenge: LONG, backup: LONG }], missed: LONG, plannedOn: ["folded", "ending"].includes(step) ? today() : null }, (data) => {
      data.vision = data.purpose = LONG;
      for (const one of [...data.categories, ...data.projects, ...data.blocks]) Object.assign(one, { result: LONG, purpose: LONG, vision: LONG });
      for (const one of data.wins) one.text = LONG;
      for (const one of data.categories) one.name = `${one.name} ${LONG.slice(0, 40)}`;
    });
    await open(page, PLAN, data);
    if (step === "ending") await button(page, "See your week").click();
    await fitsAcross(page);
  });

test("a Result they got and forgot to say so joins the celebration, and Undo brings it back", async ({ page }) => {
  await at(page, SUN);
  const fri = addDays(WEEK, -3);
  await open(page, PLAN, started((data) => {
    data.weeks[WEEK].blockIds = ["book"];
    data.slots = [time("a", "run", addDays(WEEK, -5)), time("b", "book", fri), time("c", "book", WED)];
  }));
  const light = page.getByRole("region", { name: "Worth celebrating" });
  await button(page, "I got it: Finish the first chapter").focus();
  await page.keyboard.press("Enter");
  await expect(light.getByRole("textbox", { name: "A win", exact: true })).toHaveValue("Finish the first chapter");
  await expect(light.getByText("This story needs out.")).toBeVisible();
  await expect(button(page, "I got it: Finish the first chapter")).toHaveCount(0);
  await expect(button(page, /^Feel strong again/)).toBeFocused();
  await reload(page);
  const data = await saved(page);
  // On the last day it had time. It has no part in the week ahead anymore.
  expect(data.blocks.find((one) => one.id === "book")?.achievedOn).toBe(fri);
  expect(data.wins.map((win) => [win.blockId, win.day])).toEqual([["book", fri]]);
  expect(data.weeks[WEEK].blockIds).toEqual([]);
  expect(data.slots.map((slot) => slot.id)).toEqual(["a", "b"]);

  await button(page, "I got it: Feel strong again").click();
  await expect(light.getByRole("textbox", { name: "A win", exact: true })).toHaveCount(2);
  await button(page, "Undo").click();
  await expect(light.getByRole("textbox", { name: "A win", exact: true })).toHaveCount(1);
  await expect(button(page, "I got it: Feel strong again")).toBeVisible();
});

test("one part of life is a start: more can be added while planning, also with a name of their own", async ({ page }) => {
  const data = started((data) => {
    data.weeks[WEEK].step = "categories";
    data.categories = [newCategory({ id: "h", name: "Health", color: "teal" }), newCategory({ id: "old", name: "Friends", color: "gold", archived: true })];
    data.thoughts = ["Call Emma's teacher", "Soccer practice signup", "Fix the kitchen light"].map((text) => newThought(text));
  });
  await open(page, PLAN, data);
  await expect(page.getByText("Some of your thoughts sound like Family and Home.")).toBeVisible();
  const common = page.getByRole("list", { name: "Common parts of life" });
  await expect(common.getByRole("button").first()).toHaveText("Family");
  await expect(common.getByRole("button", { name: "Health" })).toHaveCount(0);
  // They put that one away, so it isn't offered again
  await expect(common.getByRole("button", { name: "Friends" })).toHaveCount(0);
  const family = common.getByRole("button", { name: "Family" });
  // The page has settled before anything is measured
  await page.locator("#main section.settle").first().evaluate((el) => Promise.all(el.getAnimations().map((one) => one.finished)));
  await family.scrollIntoViewIfNeeded();
  const before = (await family.boundingBox())!.y;
  await family.click();
  await expect(page.getByRole("textbox", { name: "Family: what do I want here?" })).toBeVisible();
  // What they choose from stays under their finger
  expect(Math.abs((await common.getByRole("button").first().boundingBox())!.y - before)).toBeLessThan(3);
  await button(page, "Undo").click();
  await expect(family).toBeVisible();

  const own = page.getByRole("textbox", { name: "A part of life with a name of your own" });
  await own.fill("Music");
  await page.keyboard.press("Enter");
  await expect(own).toHaveValue("");
  await own.fill("health");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Health is already here")).toBeVisible();
  await own.fill("friends");
  await page.keyboard.press("Enter");
  await reload(page);
  expect((await saved(page)).categories.map((one) => [one.name, one.archived])).toEqual([["Health", false], ["Friends", false], ["Music", false]]);
});

test("someone with their parts of life in place gets one quiet line for another", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "categories" }));
  await expect(page.getByRole("list", { name: "Common parts of life" })).toHaveCount(0);
  await button(page, "Another part of life").click();
  const common = page.getByRole("list", { name: "Common parts of life" });
  await expect(common.getByRole("button", { name: "Home" })).toBeVisible();
  // They have Keeper of the Family Flame
  await expect(common.getByRole("button", { name: "Family" })).toHaveCount(0);
});

test("a week without hours says so, and one button gives what matters most its time", async ({ page }) => {
  const week = (thrive: string[]) => started((data) => Object.assign(data.weeks[WEEK], { step: "win", blockIds: ["run", "book"], thrive }));
  await open(page, PLAN, week(["book"]));
  await button(page, "See the week you made").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You know what you want.");
  await expect(page.getByText("One more Result is in the week too. Nothing has hours yet. Monday at 9 AM is free for it.")).toBeVisible();
  await expect(page.getByText(/has its place|have their place/)).toHaveCount(0);
  expect((await saved(page)).slots).toEqual([]);
  await button(page, "Give it 1h, Monday at 9 AM: Finish the first chapter").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This is your week.");
  await expect(page.getByText("1h on Monday")).toBeVisible();
  await expect(page.getByText("One more Result has no hours yet.")).toBeVisible();
  await expect(button(page, "Go to Next Week")).toBeFocused();
  expect((await saved(page)).slots).toMatchObject([{ blockId: "book", day: MON, start: 540, length: 60 }]);
  await button(page, "Undo").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You know what you want.");
});

test("the folded driving force keeps its why", async ({ page }) => {
  await open(page, PLAN, withWeek({ step: "categories" }));
  const { vision, purpose } = await saved(page);
  await expect(button(page, `Driving force ${vision} ${purpose}`)).toBeVisible();
});
