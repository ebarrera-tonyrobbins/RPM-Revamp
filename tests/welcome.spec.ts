import { expect, test, type Page } from "@playwright/test";
import { emptyData } from "@/lib/data/make";
import { addDays, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const start = (page: Page, data = emptyData()) => open(page, "/welcome", data);
const field = (page: Page, name: string | RegExp) => page.getByRole("textbox", { name });
const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first().click();
const MIND = "Plan spring break with the kids, call the school about Johnny, run before work, book the dentist, learn guitar";

/** From the sentence to groups */
async function toGroups(page: Page, words = MIND) {
  await press(page, "family");
  await expect(field(page, "What do you want here?")).toBeFocused();
  await page.keyboard.type("My kids feel that I'm here");
  await page.keyboard.press("Enter");
  await page.keyboard.type("They grow up fast");
  await page.keyboard.press("Enter");
  await expect(field(page, "Everything on your mind")).toBeFocused();
  await page.keyboard.type(words);
  await press(page, "That's everything");
}

test("from one word to a first plan, with Enter and typing alone in between", async ({ page }) => {
  await page.clock.setFixedTime(new Date(new Date().setHours(9, 10, 0, 0)));
  await start(page);
  await toGroups(page);
  await expect(page.getByText("5 thoughts, really 2 things, and 1 on its own")).toBeVisible();
  await press(page, "Start with this one: Family");
  await field(page, /^Result:/).fill("A spring break we'll talk about");
  await expect(page.getByRole("button", { name: "Put it in today" })).toBeDisabled();
  await field(page, /^Purpose:/).fill("He leaves for college soon");
  await press(page, "Make Plan spring break with the kids a must");
  await expect(page.getByText(/^That's RPM: a Result, its Purpose/)).toBeVisible();
  await press(page, "Put it in today");

  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByText("A spring break we'll talk about").first()).toBeVisible();
  const data = await saved(page);
  expect(data.welcomed).toBe(true);
  expect(data.categories[0]).toMatchObject({ name: "Family", vision: "My kids feel that I'm here", purpose: "They grow up fast", color: "coral" });
  expect(data.blocks[0]).toMatchObject({ categoryId: data.categories[0].id, purpose: "He leaves for college soon" });
  expect(data.slots[0]).toMatchObject({ blockId: data.blocks[0].id, day: today() });
  const now = await page.evaluate(() => new Date().getHours() * 60 + new Date().getMinutes());
  expect(data.slots[0].start).toBeGreaterThanOrEqual(now);
  expect(data.thoughts).toHaveLength(3);
  // An account comes up once, after there's something to keep
  await press(page, "Not now");
  await expect(page.getByText("Saved in this browser.")).toBeHidden();
});

test("late in the evening the first plan is for tomorrow", async ({ page }) => {
  await page.clock.setFixedTime(new Date(new Date().setHours(23, 10, 0, 0)));
  await start(page);
  await toGroups(page);
  await press(page, "Start with this one: Family");
  await field(page, /^Result:/).fill("A trip");
  await field(page, /^Purpose:/).fill("For us");
  await press(page, "Put it in tomorrow");
  await expect(page).toHaveURL(new RegExp(`day=${addDays(today(), 1)}`));
  await expect(page.getByText("A trip").first()).toBeVisible();
});

test("a reload keeps every word, at every step", async ({ page }) => {
  await start(page);
  await press(page, "health");
  await page.keyboard.type("Energy to spare");
  await page.reload();
  await expect(field(page, "What do you want here?")).toHaveValue("Energy to spare");
  await field(page, "Why does it matter to you?").fill("For them");
  await press(page, "Keep going");
  await page.keyboard.type("Run, sleep more");
  await page.reload();
  await expect(field(page, "Everything on your mind")).toHaveValue("Run, sleep more");
  await press(page, "That's everything");
  await expect(page.getByRole("button", { name: "Start with this one: Health" })).toBeVisible();
  await page.reload();
  await press(page, "Start with this one: Health");
  await page.reload();
  await expect(field(page, /^Result:/)).toBeVisible();
  await press(page, "Choose another one");
  await expect.poll(async () => (await saved(page)).thoughts.length).toBe(2);
});

test("anyone can leave in the middle and keeps what they wrote", async ({ page }) => {
  await start(page);
  await press(page, "work");
  await page.keyboard.type("Work I'm proud of");
  await press(page, "Keep going");
  await page.keyboard.type("Call Ana, send the proposal");
  await press(page, "Leave for now");
  await expect(page).toHaveURL(/\/today$/);
  const data = await saved(page);
  expect(data.thoughts.map((one) => one.text)).toEqual(["Call Ana", "Send the proposal"]);
  expect(data.categories[0].vision).toBe("Work I'm proud of");
});

test("thoughts that don't clearly belong together still get a start", async ({ page }) => {
  await start(page);
  await toGroups(page, "Zebra, quilt, lantern");
  await press(page, "Start with this one: Family");
  await expect(page.getByText("Quilt")).toBeVisible();
});

test("a group from another part of life brings that part along", async ({ page }) => {
  await start(page);
  await toGroups(page);
  await press(page, "Start with this one: Health");
  await expect(page.getByRole("button", { name: "Category: Health" })).toBeVisible();
  expect((await saved(page)).categories.map((one) => one.name)).toEqual(["Family", "Health"]);
});

test("changing their mind about the word, or naming their own", async ({ page }) => {
  await start(page);
  await press(page, "money");
  await press(page, "Pick something else");
  await press(page, "name your own");
  await expect(field(page, "This part of your life")).toBeFocused();
  await page.keyboard.type("My garden");
  await page.keyboard.press("Enter");
  await page.keyboard.type("It feeds us all summer");
  await expect.poll(async () => (await saved(page)).categories).toMatchObject([{ name: "My garden", vision: "It feeds us all summer" }]);
});

test("people who know RPM check their categories and go straight to the week", async ({ page }) => {
  await start(page);
  await press(page, "I already know RPM");
  await press(page, "Family");
  await page.getByRole("button", { name: "Career" }).click();
  await field(page, "Category").first().fill("Keeper of the Flame");
  await field(page, "Add a category").fill("Magnificent Mind");
  await page.keyboard.press("Enter");
  await press(page, "Plan my week");
  await expect(page).toHaveURL(/\/week\/plan/);
  await expect(page.getByRole("heading", { name: "Plan your week" })).toBeVisible();
  const data = await saved(page);
  expect(data).toMatchObject({ welcomed: true, knowsRpm: true });
  expect(data.categories.map((one) => one.name)).toEqual(["Keeper of the Flame", "Career", "Magnificent Mind"]);
  expect(new Set(data.categories.map((one) => one.color)).size).toBe(3);
});

test("looking around first, then starting their own", async ({ page }) => {
  await start(page);
  await press(page, "Look around first");
  await expect(page).toHaveURL(/\/today$/);
  await press(page, "Start my own");
  await expect(page.getByRole("heading", { name: /^Right now I want more/ })).toBeVisible();
});

test("everything fits at every size", async ({ page }) => {
  await start(page);
  await fitsAcross(page);
  await toGroups(page, `${MIND}, ${"Donaudampfschifffahrtsgesellschaft".repeat(3)}`);
  await expect(page.getByRole("button", { name: "Start with this one: Family" })).toBeVisible();
  await expect(page.locator("[data-settling]")).toHaveCount(0);
  await fitsAcross(page);
  await press(page, "Start with this one: Family");
  await fitsAcross(page);
});
