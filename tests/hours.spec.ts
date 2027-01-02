import { expect, test, type Page } from "@playwright/test";
import { emptyData, newAction, newBlock, newCategory, newWeek } from "@/lib/data/make";
import type { Data, Slot } from "@/lib/data/types";
import { addDays, mondayOf, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const WEEK = addDays(mondayOf(today()), 7);
const [MON, TUE, WED, THU] = [0, 1, 2, 3].map((n) => addDays(WEEK, n));
const PLAN = `/week/plan?day=${WEEK}`;

const time = (id: string, blockId: string, day: string | null, length = 60, start: number | null = null): Slot => ({ id, kind: "block", blockId, title: "", day, start, length });
/** Two Results in next week, with Hours open */
function week(slots: Slot[] = [], extra: Partial<Data> = {}): Data {
  const data = { ...emptyData(), welcomed: true, ...extra };
  data.categories = [newCategory({ id: "body", name: "Energy", color: "teal" }), newCategory({ id: "team", name: "Team", color: "blue" })];
  data.blocks = [
    newBlock({ id: "run", categoryId: "body", result: "Feel strong again", purpose: "I'm a better dad when I've moved." }),
    newBlock({ id: "book", categoryId: "team", result: "Finish the first chapter", purpose: "This story needs out.", actions: [newAction("Write", { must: true, minutes: 75 })] }),
  ];
  data.slots = slots;
  data.weeks[WEEK] = { ...newWeek(), blockIds: ["run", "book"], step: "hours" };
  return data;
}
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const slots = async (page: Page) => (await saved(page)).slots.map(({ blockId, day, start, length }) => ({ blockId, day, start, length }));
const choose = async (page: Page, slot: string | RegExp, ...items: (string | RegExp)[]) => {
  await button(page, slot).click();
  for (const name of items) await page.locator('[role^="menuitem"]').filter({ hasText: name }).first().click();
};

test("one tap gives a day time, without an hour, and a good length", async ({ page }) => {
  await open(page, PLAN, week());
  await button(page, "Give Monday time for Feel strong again").click();
  await button(page, "Give Tuesday time for Finish the first chapter").click();
  await page.reload();
  await expect(button(page, "Tuesday, 1h 30m: Finish the first chapter")).toBeVisible();
  expect(await slots(page)).toEqual([
    { blockId: "run", day: MON, start: null, length: 60 },
    { blockId: "book", day: TUE, start: null, length: 90 },
  ]);
});

test("the length can be changed, and the next one follows it", async ({ page }) => {
  await open(page, PLAN, week([time("a", "run", MON)]));
  await choose(page, "Monday, 1h: Feel strong again", "2h");
  await expect(button(page, "Monday, 2h: Feel strong again")).toBeVisible();
  await button(page, "Give Wednesday time for Feel strong again").click();
  await expect.poll(() => slots(page)).toEqual([
    { blockId: "run", day: MON, start: null, length: 120 },
    { blockId: "run", day: WED, start: null, length: 120 },
  ]);
});

test("the keyboard gives, changes and moves time", async ({ page }) => {
  await open(page, PLAN, week());
  await button(page, "Give Monday time for Feel strong again").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Monday, 1h: Feel strong again")).toBeFocused();
  await page.keyboard.press("+");
  await page.keyboard.press("ArrowRight");
  await expect(button(page, "Tuesday, 1h 30m: Feel strong again")).toBeFocused();
  await page.keyboard.press("-");
  await page.keyboard.press("ArrowRight");
  await expect(button(page, "Wednesday, 1h: Feel strong again")).toBeFocused();
  expect(await slots(page)).toEqual([{ blockId: "run", day: WED, start: null, length: 60 }]);
});

test("time moves from the menu, waits for a day, or goes, and can be undone", async ({ page }) => {
  await open(page, PLAN, week([time("a", "run", MON, 60, 17 * 60)]));
  await choose(page, "Monday, 1h at 5 PM: Feel strong again", "Move to", "Thursday");
  await expect(page.getByText("1h moved to Thursday at 5 PM")).toBeVisible();
  await choose(page, "Thursday, 1h at 5 PM: Feel strong again", "Find a new day later");
  await expect(page.getByText("Waiting for a day", { exact: true })).toBeVisible();
  await choose(page, "1h, waiting for a day: Feel strong again", "Tuesday");
  await choose(page, "Tuesday, 1h: Feel strong again", "Take it out");
  await expect.poll(() => slots(page)).toEqual([]);
  await button(page, "Undo").click();
  await expect.poll(() => slots(page)).toEqual([{ blockId: "run", day: TUE, start: null, length: 60 }]);
});

test("time can be dragged to another day, by mouse or by touch", async ({ page, isMobile }) => {
  await open(page, PLAN, week([time("a", "run", MON)]));
  const from = button(page, "Monday, 1h: Feel strong again");
  await from.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  const center = async (name: string) => {
    const box = (await button(page, name).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const a = await center("Monday, 1h: Feel strong again");
  const b = await center("Give Thursday time for Feel strong again");
  if (isMobile) {
    const touch = await page.context().newCDPSession(page);
    const send = (type: "touchStart" | "touchMove" | "touchEnd", point?: { x: number; y: number }) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: point ? [point] : [] });
    await send("touchStart", a);
    await page.waitForTimeout(500);
    await send("touchMove", { x: (a.x + b.x) / 2, y: a.y });
    await send("touchMove", b);
    await send("touchEnd");
  } else {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move((a.x + b.x) / 2, a.y, { steps: 4 });
    await page.mouse.move(b.x, b.y, { steps: 4 });
    await page.mouse.up();
  }
  await expect(button(page, "Thursday, 1h: Feel strong again")).toBeVisible();
  expect(await slots(page)).toEqual([{ blockId: "run", day: THU, start: null, length: 60 }]);
});

test("a very full day is said plainly, with one move that helps", async ({ page }) => {
  await open(page, PLAN, week([time("a", "run", MON, 420), time("b", "book", MON, 120), time("c", "book", MON, 120)]));
  await expect(page.getByText("Monday holds 11h of Block Time. Tuesday has room.")).toBeVisible();
  await button(page, "Move 2h of “Finish the first chapter” to Tuesday").click();
  await expect(page.getByText(/of Block Time\. .* has room/)).toHaveCount(0);
  expect((await slots(page)).filter((slot) => slot.day === TUE)).toHaveLength(1);
});

test("days gone by stay as they were and get no new time", async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${WED}T12:00:00-05:00`));
  await open(page, PLAN, week([time("a", "run", MON), time("b", "book", THU)], { lastSeen: WED }));
  await expect(button(page, "Give Thursday time for Feel strong again")).toBeVisible();
  await expect(button(page, "Give Tuesday time for Feel strong again")).toHaveCount(0);
  await expect(button(page, "Give Monday time for Finish the first chapter")).toHaveCount(0);
});

test("with no Results yet it says what comes here, and starts one", async ({ page }) => {
  const data = week();
  data.blocks = [];
  data.weeks[WEEK].blockIds = [];
  await open(page, PLAN, data);
  await button(page, "A new Result").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.type("Sleep well");
  await expect.poll(async () => (await saved(page)).weeks[WEEK].blockIds.length).toBe(1);
});

test("twelve Results with long names fit at every size", async ({ page }) => {
  const data = week();
  data.blocks = Array.from({ length: 12 }, (_, i) => newBlock({ id: `b${i}`, categoryId: i % 2 ? "body" : "team", result: `${i} Completely transform the way our whole family spends evenings Superlongwordwithoutanyspaceinsideitatall`, purpose: "Because everybody deserves to feel heard, rested and excited about tomorrow" }));
  data.weeks[WEEK].blockIds = data.blocks.map((block) => block.id);
  data.slots = data.blocks.flatMap((block, i) => [0, 2, 4].map((n) => time(`${i}-${n}`, block.id, addDays(WEEK, (i + n) % 7), 150, n ? null : 7 * 60)));
  await open(page, PLAN, data);
  await expect(page.getByRole("heading", { name: "Commit to Block Time" })).toBeVisible();
  await fitsAcross(page);
});
