import { expect, test, type Page } from "@playwright/test";
import { newDay } from "@/lib/data/make";
import { addDays, format, today } from "@/lib/dates";
import { aYear, few } from "./a-year";
import { fitsAcross, open, saved } from "./helpers";

const press = (page: Page, name: RegExp | string) => page.getByRole("button", { name }).first().click();
const day = (page: Page, n: number) => page.locator(`#day-${addDays(today(), -n)}`);

test("an empty Journal invites, and the first moment becomes the light", async ({ page }) => {
  await open(page, "/journal", "empty");
  await expect(page.getByText("“Telling jokes with my kids on the way to school”")).toBeVisible();
  await page.getByRole("textbox", { name: "What was great today?" }).fill("The dog learned to shake hands");
  await press(page, "A magic moment");
  await expect(page.getByRole("heading", { name: /The dog learned to shake hands/ })).toBeVisible();
  await expect(page.getByText("from the course workbook")).toBeHidden();
  await page.reload();
  await expect(page.getByRole("heading", { name: /The dog learned to shake hands/ })).toBeVisible();
});

test("a moment for an earlier day, with its part of life, is there after a reload", async ({ page }) => {
  await open(page, "/journal");
  await press(page, "Add to today");
  await press(page, /^When: Today/);
  await page.getByRole("menuitemradio", { name: "Yesterday" }).click();
  await press(page, /^Category: none yet/);
  await page.getByRole("menuitemradio", { name: "Soulmate" }).click();
  const field = page.getByRole("textbox", { name: "What was great yesterday?" });
  await expect(field).toBeFocused();
  await page.keyboard.type("He left a light on for me");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Your moment from yesterday is kept")).toBeVisible();
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  // The next one can follow right away
  await page.keyboard.type("Fixed the gate");
  await press(page, "A win");
  await page.reload();
  await expect(page.getByText("He left a light on for me")).toBeVisible();
  const wins = (await saved(page)).wins;
  expect(wins.find((win) => win.text === "He left a light on for me")).toMatchObject({ day: addDays(today(), -1), kind: "moment", categoryId: "love" });
  expect(wins.find((win) => win.text === "Fixed the gate")).toMatchObject({ day: addDays(today(), -1), kind: "win" });
});

test("any earlier day can be chosen on the calendar", async ({ page }) => {
  await open(page, "/journal");
  await press(page, "Add to today");
  await press(page, /^When: Today/);
  await page.getByRole("menuitemradio", { name: "Another day" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("PageUp");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: /What was great on / })).toBeVisible();
  await page.getByRole("textbox", { name: /What was great on / }).fill("Something from a month ago");
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await saved(page)).wins[0]).toMatchObject({ text: "Something from a month ago" });
  const kept = (await saved(page)).wins[0].day;
  expect(kept < addDays(today(), -20)).toBe(true);
});

test("words that weren't kept yet survive a reload", async ({ page }) => {
  await open(page, "/journal");
  await press(page, "Add to today");
  await page.keyboard.type("Half a thought");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "What was great today?" })).toHaveValue("Half a thought");
});

test("an entry's words, kind, part of life and day can change, and Undo brings the day back", async ({ page }) => {
  await open(page, "/journal");
  await press(page, /^Change: Win, Ran four miles/);
  const field = page.getByRole("textbox", { name: "Win" });
  await expect(field).toBeFocused();
  await field.fill("Ran five miles without stopping");
  await press(page, /Change what it was/);
  await page.getByRole("menuitemradio", { name: /magic moment/ }).click();
  await press(page, /^Category: World-Class Energy/);
  await page.getByRole("menuitemradio", { name: "Master of My Craft" }).click();
  const found = async () => (await saved(page)).wins.find((win) => win.text === "Ran five miles without stopping");
  await expect.poll(found).toMatchObject({ kind: "moment", categoryId: "craft", day: addDays(today(), -2) });
  await press(page, /^When: /);
  await page.getByRole("menuitemradio", { name: "Today" }).click();
  await expect.poll(found).toMatchObject({ day: today() });
  await press(page, "Undo");
  await expect.poll(found).toMatchObject({ day: addDays(today(), -2), kind: "moment" });
});

test("emptied words come back instead of leaving a blank entry", async ({ page }) => {
  await open(page, "/journal");
  await press(page, /^Change: Win, Ran four miles/);
  await page.getByRole("textbox", { name: "Win" }).fill("");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /^Change: Win, Ran four miles/ })).toBeFocused();
});

test("deleting can be undone", async ({ page }) => {
  await open(page, "/journal");
  await press(page, /^Change: Win, Ran four miles/);
  await press(page, /^Delete Ran four miles/);
  await expect(page.getByText("Ran four miles without stopping")).toBeHidden();
  await press(page, "Undo");
  await expect(page.getByText("Ran four miles without stopping")).toBeVisible();
});

test("a press on another entry opens that one", async ({ page }) => {
  await open(page, "/journal");
  await press(page, /^Change: Win, Andre closed/);
  await press(page, /^Change: Win, Ran four miles/);
  await expect(page.getByRole("textbox", { name: "Win" })).toHaveValue("Ran four miles without stopping");
});

test("a reached Result comes with its why, once, and opens", async ({ page }) => {
  await open(page, "/journal");
  await expect(page.getByText("Pick a date that works for everyone")).toHaveCount(1);
  await expect(page.getByText("Nothing moves until this does.")).toBeVisible();
  await press(page, /^Open: Result, Pick a date/);
  await expect(page.getByRole("dialog", { name: "Pick a date that works for everyone" })).toBeVisible();
});

test("what was learned can be changed where it's read", async ({ page }) => {
  await open(page, "/journal", aYear());
  await press(page, /^Change: What you learned, I don't have to fix it/);
  await page.getByRole("textbox", { name: "What you learned" }).fill("Listening is the fix.");
  await page.keyboard.press("Enter");
  await page.reload();
  await expect(page.getByText("Listening is the fix.")).toBeVisible();
});

test("looking back over the last three months, with only four things in them", async ({ page }) => {
  await open(page, "/journal", few());
  await press(page, "Look back");
  await expect(page).toHaveURL(/back=season/);
  for (const text of [/Johnny explained black holes/, /Signed Lakeside/, /All four of us in the lake/, /A stranger paid for my coffee/]) await expect(page.getByText(text).first()).toBeVisible();
  // Too few for months
  await expect(page.getByRole("region", { name: format(today(), { month: "long" }) })).toHaveCount(0);
  await press(page, "Back to the Journal");
  await expect(page.getByRole("heading", { name: "Journal" })).toBeVisible();
});

test("looking back over a year, and at one part of life in it", async ({ page }) => {
  await open(page, "/journal?back=season", aYear());
  const year = addDays(today(), -200).slice(0, 4);
  await press(page, /^Looking back over/);
  await page.getByRole("menuitemradio", { name: year, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`back=${year}`));
  const june = page.getByRole("region", { name: format(addDays(today(), -200), { month: "long" }) });
  await expect(june).toBeVisible();
  await press(page, /^Part of life: all/);
  await page.getByRole("menuitemradio", { name: "Soulmate" }).click();
  await expect(page.getByText("A marriage that keeps surprising us both.")).toBeVisible();
  await expect(page.getByText(/Slow dancing in a parking lot/).first()).toBeVisible();
  await expect(page.getByText(/Andre called/)).toHaveCount(0);
  // A memory leads to its day
  await press(page, /Slow dancing in a parking lot/);
  await expect(page).toHaveURL(/journal\?day=/);
  await expect(page.getByText(/Slow dancing in a parking lot/)).toBeInViewport();
});

test("hundreds of entries stay quick, and older days arrive while scrolling", async ({ page }) => {
  await open(page, "/journal", aYear(8));
  await expect(page.locator("section[id^=day-]").nth(5)).toBeVisible();
  const before = await page.locator("section[id^=day-]").count();
  expect(before).toBeLessThan(60);
  await page.mouse.move(200, 400);
  await page.getByRole("button", { name: "Earlier days" }).scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator("section[id^=day-]").count()).toBeGreaterThan(before);
  const took = await page.evaluate(async () => {
    const start = performance.now();
    [...document.querySelectorAll("button")].find((one) => one.textContent === "Add to today")!.click();
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return performance.now() - start;
  });
  expect(took).toBeLessThan(400);
  await page.goto("/journal?back=season");
  await expect(page.getByRole("heading", { name: "Who you were" })).toBeVisible();
});

test("nothing sticks out, however long the words", async ({ page }) => {
  const data = aYear();
  data.categories[0].name = "The most wonderful and ridiculous family anybody was ever part of";
  data.wins.unshift({ id: "long", day: today(), kind: "moment", text: "Supercalifragilistic".repeat(12), categoryId: "family", blockId: null });
  data.wins.unshift({ id: "longer", day: today(), kind: "win", text: "All of it. ".repeat(120), categoryId: "", blockId: null });
  await open(page, "/journal", data);
  await fitsAcross(page);
  await page.getByRole("button", { name: "Read all of it" }).first().click();
  await expect(page.getByRole("button", { name: "Fold it again" })).toBeVisible();
  await page.goto("/journal?back=season");
  await fitsAcross(page);
});

test("the day itself has an id to go to", async ({ page }) => {
  await open(page, `/journal?day=${addDays(today(), -9)}`);
  await expect(day(page, 9)).toBeInViewport();
});

/** Only what someone who had a hard month would have: an older moment, and after that only how the days were */
const hard = () => {
  const data = few();
  const moment = { ...data.wins[0], id: "m", day: addDays(today(), -40), kind: "moment" as const, text: "We built a fort in the living room" };
  return { ...data, wins: [moment], blocks: [], projects: [], days: { [today()]: { ...newDay(), who: "tired" }, [addDays(today(), -2)]: { ...newDay(), who: "tired", learned: "I can ask for help sooner." } } };
};

test("after a hard month, the last good thing is on the light, and never who they were alone", async ({ page }) => {
  const data = hard();
  await open(page, "/journal", data);
  const light = page.locator(".lit").first();
  await expect(light).toContainText("We built a fort in the living room");
  await expect(light).toContainText(format(addDays(today(), -40), { month: "long", day: "numeric" }));
  // The days since are still there, below it
  await expect(page.getByRole("button", { name: "Change: Who you were, tired" })).toHaveCount(2);

  const without = async (change: Partial<typeof data>) => {
    await page.evaluate((text) => localStorage.setItem("rpm-data", text), JSON.stringify({ ...data, ...change }));
    await page.reload();
    await expect(page.locator("h1").first()).toBeVisible();
  };
  await without({ wins: [] });
  await expect(light).toContainText("I can ask for help sooner.");
  await without({ wins: [], days: { [today()]: { ...newDay(), who: "tired" } } });
  await expect(light).not.toContainText("tired");
  await expect(light.getByRole("textbox")).toBeVisible();
});

test("looking back says what they learned, and one word isn't who they were", async ({ page }) => {
  await open(page, "/journal?back=season", hard());
  const learned = page.getByRole("region", { name: "What you learned" });
  await expect(learned).toContainText("I can ask for help sooner.");
  await expect(page.getByRole("heading", { name: "Who you were" })).toHaveCount(0);
  await learned.getByRole("button", { name: /I can ask for help/ }).click();
  await expect(page).toHaveURL(new RegExp(`day=${addDays(today(), -2)}`));
  await expect(page.getByText("I can ask for help sooner.")).toBeInViewport();
});

/** The same rich year, ten times */
const decade = () => {
  const data = aYear(3);
  const first = data.wins;
  data.wins = Array.from({ length: 10 }, (_, i) => first.map((win) => ({ ...win, id: `${win.id}-${i}`, day: addDays(win.day, -365 * i) }))).flat();
  return data;
};
const height = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight);

test("ten years are a few memories from each, and each one opens its year", async ({ page }) => {
  await open(page, "/journal?back=all", decade());
  const year = addDays(today(), -365 * 4).slice(0, 4);
  const one = page.getByRole("region", { name: year, exact: true });
  await expect(one.getByRole("listitem")).toHaveCount(3);
  // It was 188,000 on a desktop
  expect(await height(page)).toBeLessThan(14_000);
  await one.getByRole("listitem").first().getByRole("button").click();
  await expect(page).toHaveURL(new RegExp(`back=${year}`));
  await expect(page.getByRole("button", { name: `Looking back over: ${year}. Change` })).toBeVisible();
  // It was 20,000
  expect(await height(page)).toBeLessThan(15_000);
  // What runs together opens up right there
  const more = page.getByRole("button", { name: /^\d+ more$/ });
  const before = await more.count();
  expect(before).toBeGreaterThan(0);
  await more.first().click();
  await expect(more).toHaveCount(before - 1);
  await expect(page.locator("a:focus")).toHaveCount(1);
});

test("with only one year, all of it is that year", async ({ page }) => {
  const data = few();
  const year = today().slice(0, 4);
  data.wins = [{ id: "w", day: today(), kind: "win", text: "Only this one", categoryId: "", blockId: null }];
  data.blocks = [];
  data.projects = [];
  await open(page, "/journal?back=all", data);
  await expect(page.getByRole("button", { name: `Looking back over: ${year}. Change` })).toBeVisible();
});
