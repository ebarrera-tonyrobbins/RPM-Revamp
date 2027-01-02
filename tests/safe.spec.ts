import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { sampleData } from "@/lib/data/sample";
import { newBlock } from "@/lib/data/make";
import { mend } from "@/lib/data/mend";
import { addDays, today } from "@/lib/dates";
import { open, saved } from "./helpers";

/* What they wrote stays theirs, also when the browser, the data or the connection lets them down. */

const capture = async (page: Page, text: string) => {
  await page.keyboard.press("c");
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("textbox").first().fill(text);
  return sheet;
};
/** From now on this browser has no room */
const full = (page: Page) =>
  page.evaluate(() => {
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "rpm-data") throw new DOMException("Full", "QuotaExceededError");
      real.call(this, key, value);
    };
  });

test("a browser that blocks saving still lets them work, and says so", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("Blocked", "SecurityError"); } }));
  await page.goto("/welcome");
  await expect(page.getByText("This browser doesn't let RPM save")).toBeVisible();
  await expect(page.getByText("can't read them")).toHaveCount(0);
  await expect(page.locator("h1").first()).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download a copy" }).click()]);
  expect(JSON.parse(readFileSync(await file.path(), "utf8")).blocks).toEqual([]);
});

test("a full browser says it inside an open sheet too, and hands over a copy with the newest words", async ({ page }) => {
  await open(page, "/learn?result=" + sampleData().blocks[0].id);
  await full(page);
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("textbox", { name: "New action" }).first().fill("Only on this page");
  await page.keyboard.press("Enter");
  await expect(sheet.getByText("This browser isn't saving right now.").first()).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), sheet.getByRole("button", { name: "Download a copy" }).click()]);
  expect(readFileSync(await file.path(), "utf8")).toContain("Only on this page");
});

test("another tab doesn't wipe what this one couldn't save", async ({ page, context }) => {
  await open(page, "/learn?result=" + sampleData().blocks[0].id);
  await full(page);
  const field = page.getByRole("dialog").getByRole("textbox", { name: "New action" }).first();
  await field.fill("Only on this page");
  await page.keyboard.press("Enter");
  const other = await context.newPage();
  await other.goto("/learn");
  await other.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("rpm-data")!);
    data.vision = "Changed elsewhere";
    localStorage.setItem("rpm-data", JSON.stringify(data));
  });
  await page.waitForTimeout(300);
  await expect(page.getByRole("dialog").getByText("Only on this page").or(page.getByRole("dialog").locator("textarea", { hasText: "Only on this page" })).first()).toBeVisible();
});

test("damaged data loses only the damaged part, and the older copy can still be taken", async ({ page }) => {
  const data = sampleData() as unknown as Record<string, unknown> & ReturnType<typeof sampleData>;
  const broken = JSON.parse(JSON.stringify(data));
  broken.wins = null;
  broken.slots = {};
  broken.categories[0].roles = null;
  broken.blocks[0].actions[0].text = null;
  broken.blocks[0].actions[1].text = 42;
  broken.days[today()] = null;
  broken.thoughts.push(null, "a word");
  broken.settings.theme = "purple";
  await open(page, "/today", broken);
  for (const path of ["/week", "/life", "/journal", "/projects", "/leverage", "/week/calendar", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText("This page didn't open")).toHaveCount(0);
  }
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("rpm-data-before") ?? "{}").blocks?.[0].actions[1].text)).toBe(42);
});

test("good data comes through untouched", () => {
  const data = JSON.parse(JSON.stringify(sampleData()));
  const { data: after, damaged } = mend(data);
  expect(damaged).toBe(false);
  expect(after).toEqual(data);
});

test("odd pieces never stop it from opening", () => {
  const data = sampleData();
  const odd = [null, 7, "x", [], {}, [null], [{}], { a: 1 }];
  for (const key of Object.keys(data))
    for (const value of odd) {
      if (key === "blocks" && value === undefined) continue;
      expect(() => mend({ ...data, [key]: value }), `${key}: ${JSON.stringify(value)}`).not.toThrow();
    }
  expect(() => mend("nothing")).toThrow();
});

test("a year of typing is saved when the page goes away", async ({ page }) => {
  const data = sampleData();
  data.blocks.push(...Array.from({ length: 6000 }, (_, i) => newBlock({ result: `An older Result ${i}`, purpose: "It mattered then", categoryId: data.categories[0].id, resting: true })));
  await open(page, "/learn?result=" + data.blocks[0].id, data);
  const sheet = page.getByRole("dialog");
  for (const text of ["One", "Two"]) {
    await sheet.getByRole("textbox", { name: "New action" }).first().fill(`${text} more way`);
    await page.keyboard.press("Enter");
  }
  await page.reload();
  const texts = (await saved(page)).blocks[0].actions.map((action) => action.text);
  expect(texts).toEqual(expect.arrayContaining(["One more way", "Two more way"]));
});

test("a new Result in the time sheet is still there after Escape", async ({ page }) => {
  await open(page, "/week/calendar?view=day");
  const start = async () => {
    const hour = page.getByRole("button", { name: /^Set time .* at 4 PM/ }).filter({ visible: true }).first();
    await hour.focus();
    await page.keyboard.press("Enter");
  };
  await start();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "A new Result" }).click();
  await sheet.getByRole("textbox", { name: /^Result/ }).fill("A garden that feeds us");
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await start();
  await expect(sheet.getByRole("textbox", { name: /^Result/ })).toHaveValue("A garden that feeds us");
});

test("words for today are still there after midnight", async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${today()}T09:00:00`));
  await open(page, "/today", { ...sampleData(), days: {} });
  await page.evaluate((day) => sessionStorage.setItem(`rpm-draft-result-${day}`, "Half a thought"), addDays(today(), -1));
  await page.reload();
  await expect(page.locator("main textarea, main input").filter({ visible: true }).first()).toBeVisible();
  await expect.poll(() => page.evaluate((day) => sessionStorage.getItem(`rpm-draft-result-${day}`), today())).toBe("Half a thought");
});

test("Back closes the time sheet first, and then the Result", async ({ page }) => {
  await open(page, "/week");
  const block = (await saved(page)).blocks.find((one) => !one.achievedOn && !one.resting)!;
  await page.goto("/life");
  await page.getByRole("link", { name: /Week/ }).filter({ visible: true }).first().click();
  await page.waitForURL("**/week");
  await page.evaluate((id) => history.pushState(null, "", `?result=${id}`), block.id);
  const sheets = page.locator("dialog[open]");
  await expect(sheets).toHaveCount(1);
  await sheets.getByRole("button", { name: /Another time|Choose a time/ }).click();
  await expect(sheets).toHaveCount(2);
  await page.goBack();
  await expect(sheets).toHaveCount(1);
  await expect(page).toHaveURL(new RegExp(block.id));
  await page.goBack();
  await expect(sheets).toHaveCount(0);
  await expect(page).toHaveURL(/\/week$/);
});

test("a double click gives a Result one time, not two", async ({ page }) => {
  const data = sampleData();
  const block = data.blocks.find((one) => !one.achievedOn && !one.resting)!;
  data.slots = [];
  await open(page, `/learn?result=${block.id}`, data);
  await page.getByRole("dialog").getByRole("button", { name: /at .*(AM|PM), / }).first().dblclick();
  await expect.poll(async () => (await saved(page)).slots.length).toBe(1);
});

test("a name that's typed but not added still counts when handing over", async ({ page }) => {
  await open(page, "/learn?result=" + sampleData().blocks.find((one) => !one.achievedOn && !one.resting)!.id);
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "More for this Result" }).filter({ visible: true }).first().click();
  await page.getByRole("menuitem", { name: /Hand it to someone/ }).click();
  const top = page.locator("dialog[open]").last();
  await expect(top.getByText("Choose who first.")).toBeVisible();
  await top.getByRole("textbox", { name: "Someone new" }).fill("Noor");
  await top.getByRole("button", { name: "Hand it to Noor" }).click();
  await expect.poll(async () => (await saved(page)).people.map((one) => one.name)).toContain("Noor");
});

test("leaving a new project or a new part of life gives the focus back", async ({ page }) => {
  await open(page, "/projects");
  const start = page.getByRole("button", { name: "Start a project" });
  await start.click();
  await page.keyboard.press("Escape");
  await expect(start).toBeFocused();
  await page.goto("/life");
  const add = page.getByRole("button", { name: "Add a part" }).first();
  await add.click();
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();
});

test("messages are said in a place a screen reader already knows", async ({ page }) => {
  await open(page, "/week");
  await expect(page.locator("p[role=status].sr-only")).toHaveCount(1);
  const sheet = await capture(page, "Call the school");
  await expect(sheet.locator("p[role=status].sr-only")).toHaveCount(1);
});
