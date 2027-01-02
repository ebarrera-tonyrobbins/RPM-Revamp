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
  await choose(page, "Thursday, 1h at 5 PM: Feel strong again", "Choose a day later");
  await expect(page.getByText("Waiting for a day", { exact: true })).toBeVisible();
  await choose(page, "1h, waiting for a day: Feel strong again", "Tuesday");
  await choose(page, "Tuesday, 1h: Feel strong again", "Let it go");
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

test("a whole row gets its hours in one step, and one Undo takes them back", async ({ page }) => {
  await open(page, PLAN, week([time("a", "run", TUE, 30)]));
  const row = button(page, /for Feel strong again\. Give several days at once$/);
  await row.click();
  await page.locator('[role^="menuitem"]').filter({ hasText: "Weekdays" }).click();
  await expect(page.getByText("2h on 4 days")).toBeVisible();
  // Tuesday already had its time, so it stays as it was
  await expect.poll(async () => (await slots(page)).map((slot) => [slot.day, slot.length])).toEqual([TUE, MON, WED, THU, addDays(WEEK, 4)].map((day) => [day, 30]));
  await button(page, "Undo").click();
  await expect.poll(async () => (await slots(page)).length).toBe(1);
  await row.click();
  await page.locator('[role^="menuitem"]').filter({ hasText: "Every day" }).click();
  await expect.poll(async () => new Set((await slots(page)).map((slot) => slot.day)).size).toBe(7);
  // Nothing left to give in one go
  await expect(row).toHaveCount(0);
});

test("last week's hours come back with their hour when it's free, also for a Result with the same words", async ({ page }) => {
  const last = (n: number) => addDays(WEEK, n - 7);
  const data = week([time("a", "old", last(0), 60, 420), time("b", "old", last(2), 90, 420), time("taken", "book", MON, 60, 420)]);
  data.blocks.push(newBlock({ id: "old", categoryId: "body", result: "feel strong again ", achievedOn: last(3) }));
  await open(page, PLAN, data);
  await button(page, "Hours, for Feel strong again. Give several days at once").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[role^="menuitem"]').filter({ hasText: "Same hours as this week" })).toContainText("2h 30m on Monday and Wednesday");
  await page.keyboard.press("Enter");
  await expect(button(page, "Monday, 1h: Feel strong again")).toBeFocused();
  expect((await slots(page)).filter((slot) => slot.blockId === "run")).toEqual([
    { blockId: "run", day: MON, start: null, length: 60 },
    { blockId: "run", day: WED, start: 420, length: 90 },
  ]);
  // The other one had no time last week
  await button(page, /for Finish the first chapter\. Give several/).click();
  await expect(page.locator('[role^="menuitem"]').filter({ hasText: "Weekdays" })).toBeVisible();
  await expect(page.locator('[role^="menuitem"]').filter({ hasText: "Same hours" })).toHaveCount(0);
});

for (const theme of ["light", "dark"] as const)
  test(`time that has passed still reads well, ${theme}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`${WED}T12:00:00-05:00`));
    const data = week([time("a", "book", MON, 60, 540)], { lastSeen: WED });
    data.settings.theme = theme;
    await open(page, PLAN, data);
    const past = button(page, "Monday, 1h at 9 AM: Finish the first chapter");
    const contrast = () => past.evaluate((el) => {
      const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const paint = (...colors: string[]) => {
        for (const color of colors) {
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((n) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const behind = [getComputedStyle(document.body).backgroundColor, getComputedStyle(el).backgroundColor];
      const [a, b] = [paint(...behind), paint(...behind, getComputedStyle(el).color)].sort((x, y) => y - x);
      for (let at: Element | null = el; at; at = at.parentElement) if (getComputedStyle(at).opacity !== "1") return 0;
      return (a + 0.05) / (b + 0.05);
    });
    await expect.poll(contrast).toBeGreaterThan(4.5);
  });

test("hours for a whole row never land on days gone by", async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${WED}T12:00:00-05:00`));
  await open(page, PLAN, week([time("a", "book", MON, 60, 540), time("b", "run", addDays(WEEK, -7)), time("c", "run", addDays(WEEK, -4))], { lastSeen: WED }));
  await button(page, "Hours, for Feel strong again. Give several days at once").click();
  await page.locator('[role^="menuitem"]').filter({ hasText: "Same hours" }).click();
  await expect.poll(async () => (await slots(page)).filter((slot) => slot.blockId === "run" && slot.day! >= WEEK).map((slot) => slot.day)).toEqual([THU]);
  await button(page, /for Feel strong again\. Give several/).click();
  await page.locator('[role^="menuitem"]').filter({ hasText: "Every day" }).click();
  await expect.poll(async () => (await slots(page)).filter((slot) => slot.blockId === "run" && slot.day! >= WEEK).map((slot) => slot.day).sort()).toEqual([2, 3, 4, 5, 6].map((n) => addDays(WEEK, n)));

  // Past time is used, until the person says it didn't happen
  await choose(page, "Monday, 1h at 9 AM: Finish the first chapter", "This time didn't happen");
  await expect(button(page, "1h, waiting for a day: Finish the first chapter")).toBeVisible();
});

test("what the musts take is said before hours are given, only when there are musts", async ({ page }) => {
  await open(page, PLAN, week());
  await expect(page.getByText("The musts take about 1h 15m.")).toHaveCount(1);
  await expect(page.getByText(/The musts take/)).toHaveCount(1);
});

test("letting go of time keeps the focus in its place", async ({ page }) => {
  await open(page, PLAN, week([time("a", "run", MON), time("b", "run", null)]));
  await button(page, "Monday, 1h: Feel strong again").focus();
  await page.keyboard.press("Enter");
  await page.locator('[role^="menuitem"]').filter({ hasText: "Let it go" }).press("Enter");
  await expect(button(page, "Give Monday time for Feel strong again")).toBeFocused();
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
  await expect(page.getByRole("heading", { name: "Block Time", level: 2 })).toBeVisible();
  await fitsAcross(page);
});

test("a whole week gets the hours of the one before in one step, and only where there's room", async ({ page }) => {
  const last = (n: number) => addDays(WEEK, n - 7);
  const appointment = (id: string, day: string, start: number, length: number): Slot => ({ id, kind: "appointment", blockId: null, title: id, day, start, length });
  const offer = button(page, "Same hours as this week");
  await open(page, PLAN, week([
    time("a", "run", last(0), 60, 420), time("b", "run", last(1), 60, 420), time("c", "run", last(3), 60, 420),
    time("d", "book", last(0), 90, 450), time("e", "book", last(2), 120),
    appointment("Dentist", TUE, 420, 60), appointment("Offsite", THU, 0, 1440),
  ]));
  await expect(page.getByText("5h 30m for 2 Results, on 3 days")).toBeVisible();
  // Nothing happens by itself
  expect((await saved(page)).slots).toHaveLength(7);
  await offer.focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Monday, 1h at 7 AM: Feel strong again")).toBeFocused();
  await expect(offer).toHaveCount(0);
  await page.reload();
  await expect(button(page, "Monday, 1h at 7 AM: Feel strong again")).toBeVisible();
  expect((await slots(page)).slice(7)).toEqual([
    { blockId: "run", day: MON, start: 420, length: 60 },
    // Taken by the dentist, so the day stays and the hour is still open. Thursday has no room at all.
    { blockId: "run", day: TUE, start: null, length: 60 },
    // It would be on top of the run
    { blockId: "book", day: MON, start: null, length: 90 },
    { blockId: "book", day: WED, start: null, length: 120 },
  ]);
});

test("the offer leaves a row alone that already has time, and one Undo takes it all back", async ({ page }) => {
  const last = (n: number) => addDays(WEEK, n - 7);
  await open(page, PLAN, week([time("a", "run", last(0)), time("b", "run", last(1)), time("c", "book", last(0)), time("d", "run", WED)]));
  await expect(page.getByText("1h for one Result, on Monday")).toBeVisible();
  await button(page, "Same hours as this week").click();
  await expect.poll(async () => (await slots(page)).length).toBe(5);
  await button(page, "Undo").click();
  await expect.poll(async () => (await slots(page)).length).toBe(4);
  await expect(button(page, "Same hours as this week")).toBeVisible();
});

test("without hours the week before there's no offer", async ({ page }) => {
  await open(page, PLAN, week());
  await expect(button(page, "Give Monday time for Feel strong again")).toBeVisible();
  await expect(button(page, /^Same hours/)).toHaveCount(0);
});
