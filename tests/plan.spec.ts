import { expect, test, type Page } from "@playwright/test";
import { newWeek } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { blocksInWeek } from "@/lib/data/select";
import type { Data, WeekPlan } from "@/lib/data/types";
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
  await expect(page.getByRole("list", { name: "Still ahead" }).getByRole("button", { name: "Hours" })).toBeVisible();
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

  await onward(page, "What must move next week?");
  await button(page, "Add it: Lock in a venue we're proud of").click();
  await onward(page, "Gather it into Results");
  await onward(page, "Commit to Block Time");
  await button(page, /^Give Thursday time for Lock in a venue/).click();
  await onward(page, "3 to Thrive");
  await onward(page, "Set yourself up to win");
  await button(page, "See the week you made").click();

  await expect(page.getByRole("heading", { name: "This is your week, Joy." })).toBeVisible();
  await expect(page.getByText("He's been carrying a lot. I want him to know I see it.")).toBeVisible();
  await button(page, "Go to This Week").click();
  await expect(page).toHaveURL(/\/week$/);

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
  await onward(page, "Commit to Block Time");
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
  await expect(page).toHaveURL(/\/week$/);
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
  await expect(button(page, "In the week: Make John feel special tonight. Leave it out")).toBeVisible();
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
  await button(page, "In the week: Make John feel special tonight. Leave it out").click();
  await expect.poll(async () => (await plan(page)).blockIds).not.toContain("john");
});

test("a top Result gets its time, and a backup plan for what might get in the way", async ({ page }) => {
  await open(page, PLAN, withWeek({ blockIds: ["kids", "john"], thrive: ["kids", "john"], step: "win" }));
  const good = button(page, /^\w+day at .+/);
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

for (const step of ["force", "categories", "back", "projects", "win", "folded", "ending"])
  test(`long words fit at every size: ${step}`, async ({ page }) => {
    const data = withWeek({ blockIds: ["kids", "john"], thrive: ["kids", "john"], step, ahead: [{ blockId: "kids", challenge: LONG, backup: LONG }], missed: LONG, plannedOn: ["folded", "ending"].includes(step) ? today() : null }, (data) => {
      data.vision = data.purpose = LONG;
      for (const one of [...data.categories, ...data.projects, ...data.blocks]) Object.assign(one, { result: LONG, purpose: LONG, vision: LONG });
      for (const one of data.categories) one.name = `${one.name} ${LONG.slice(0, 40)}`;
    });
    await open(page, PLAN, data);
    if (step === "ending") await button(page, "See your week").click();
    await fitsAcross(page);
  });
