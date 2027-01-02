import { expect, test, type Locator, type Page } from "@playwright/test";
import { emptyData, newBlock, newCategory } from "@/lib/data/make";
import type { Data, Slot } from "@/lib/data/types";
import { fitsAcross, open, saved } from "./helpers";

/* It's always Wednesday, January 6, 2027 at 10 in the morning here. The week runs from Monday the 4th to Sunday the 10th. */
const WED = "2027-01-06";
const THU = "2027-01-07";
const at = (hour: number) => hour * 60;
const time = (id: string, blockId: string, day: string | null, start: number | null, length = 60): Slot => ({ id, kind: "block", blockId, title: "", day, start, length });
const appointment = (id: string, title: string, day: string, start: number, length = 60): Slot => ({ id, kind: "appointment", blockId: null, title, day, start, length });

const plans = (slots: Slot[], more: Partial<Data> = {}): Data => ({
  ...emptyData(),
  welcomed: true,
  lastSeen: WED,
  categories: [newCategory({ id: "family", name: "Family", color: "coral" }), newCategory({ id: "team", name: "Team", color: "blue" })],
  blocks: [
    newBlock({ id: "kids", categoryId: "family", result: "Laugh with my kids", purpose: "They grow up once" }),
    newBlock({ id: "sales", categoryId: "team", result: "Close the big deal", purpose: "The team earned it" }),
  ],
  slots,
  ...more,
});
const usual = () => [time("sales1", "sales", WED, at(11), 90), appointment("dentist", "Dentist", WED, at(14))];

const see = async (page: Page, path: string, data: Data) => {
  await page.clock.setFixedTime(new Date(`${WED}T10:00:00-05:00`));
  await open(page, `/week/calendar${path}`, data);
};
const slot = (page: Page, id: string) => page.locator(`[data-slot="${id}"]`);
const stored = async (page: Page, id: string) => {
  const found = (await saved(page)).slots.find((one) => one.id === id);
  return found && [found.day, found.start, found.length];
};
const hour = (page: Page, name: string) => page.getByRole("button", { name: `Set time ${name}`, exact: true });

type Point = { x: number; y: number };
const middle = async (what: Locator, down = 0.5): Promise<Point> => {
  const box = (await what.boundingBox())!;
  return { x: box.x + Math.min(box.width / 2, 60), y: box.y + box.height * down };
};
/** With a mouse on a computer, with a finger after a short press on a phone */
async function drag(page: Page, from: Point, to: Point, { drop = true, touch = false } = {}) {
  const steps = Array.from({ length: 8 }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / 8, y: from.y + ((to.y - from.y) * (i + 1)) / 8 }));
  if (!touch) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (const step of steps) await page.mouse.move(step.x, step.y);
    if (drop) await page.mouse.up();
    return;
  }
  const phone = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", points: Point[]) => phone.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  await send("touchStart", [from]);
  await page.waitForTimeout(360);
  for (const step of steps) await send("touchMove", [step]);
  if (drop) await send("touchEnd", []);
}
const down = (from: Point, y: number, x = 0) => ({ x: from.x + x, y: from.y + y });

test("Block Time is dragged to another hour and stays there after a reload", async ({ page, isMobile }) => {
  await see(page, "?view=day", plans(usual()));
  const from = await middle(slot(page, "sales1"), 0.3);
  await drag(page, from, down(from, 60), { touch: isMobile });
  await expect(page.getByText("Close the big deal moved to today at 12 PM")).toBeVisible();
  expect(await stored(page, "sales1")).toEqual([WED, at(12), 90]);
  await page.reload();
  await expect(slot(page, "sales1")).toHaveAccessibleName("Close the big deal, today at 12 PM, 1h 30m");
});

test("Block Time is dragged to another day, and Undo brings it back", async ({ page, isMobile }) => {
  await see(page, "?view=week", plans(usual()));
  const from = await middle(slot(page, "sales1"), 0.3);
  const to = isMobile ? await middle(page.getByRole("button", { name: /^Friday, January 8/ })) : { x: (await middle(hour(page, "Friday at 11 AM"))).x, y: from.y };
  await drag(page, from, to, { touch: isMobile });
  await expect(page.getByText("Close the big deal moved to Friday at 11 AM")).toBeVisible();
  expect(await stored(page, "sales1")).toEqual(["2027-01-08", at(11), 90]);
  await page.getByRole("button", { name: "Undo" }).click();
  expect(await stored(page, "sales1")).toEqual([WED, at(11), 90]);
  await page.reload();
  await expect(slot(page, "sales1")).toBeVisible();
});

test("Escape lets go without moving anything", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no Escape key");
  await see(page, "?view=week", plans(usual()));
  const from = await middle(slot(page, "sales1"));
  await drag(page, from, down(from, 120, 200), { drop: false });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  expect(await stored(page, "sales1")).toEqual([WED, at(11), 90]);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("its bottom edge changes how long it takes, and so does the top edge with a mouse", async ({ page, isMobile }) => {
  await see(page, "?view=day", plans(usual()));
  const box = (await slot(page, "sales1").boundingBox())!;
  const bottom = { x: box.x + box.width / 2, y: box.y + box.height - 3 };
  await drag(page, bottom, down(bottom, 45), { touch: isMobile });
  await expect(page.getByText("Close the big deal now takes 2h 15m")).toBeVisible();
  expect(await stored(page, "sales1")).toEqual([WED, at(11), 135]);
  if (isMobile) return;
  const top = { x: box.x + box.width / 2, y: box.y + 1 };
  await drag(page, top, down(top, -30));
  expect(await stored(page, "sales1")).toEqual([WED, at(10.5), 165]);
});

test("arrow keys move it, Shift and arrows stretch it, and one Undo takes back the burst", async ({ page, isMobile }) => {
  await see(page, "?view=week", plans(usual()));
  await slot(page, "sales1").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Shift+ArrowUp");
  expect(await stored(page, "sales1")).toEqual([WED, at(11.5), 75]);
  await page.keyboard.press("ArrowRight");
  expect(await stored(page, "sales1")).toEqual([THU, at(11.5), 75]);
  await expect(slot(page, "sales1")).toBeFocused();
  if (isMobile) await expect(page).toHaveURL(/day=2027-01-07/);
  await page.getByRole("button", { name: "Undo" }).click();
  expect(await stored(page, "sales1")).toEqual([WED, at(11), 90]);
});

test("an appointment stays put, and is changed from its dialog", async ({ page, isMobile }) => {
  await see(page, "?view=day", plans(usual()));
  await slot(page, "dentist").focus();
  await page.keyboard.press("ArrowDown");
  const from = await middle(slot(page, "dentist"));
  if (!isMobile) await drag(page, from, down(from, 90));
  expect(await stored(page, "dentist")).toEqual([WED, at(14), 60]);
  await expect(page.getByRole("dialog")).toBeHidden();
  await slot(page, "dentist").click();
  const dialog = page.getByRole("dialog", { name: /^Appointment/ });
  await dialog.getByRole("combobox", { name: /Length/ }).click();
  await page.getByRole("option", { name: "30m", exact: true }).click();
  expect(await stored(page, "dentist")).toEqual([WED, at(14), 30]);
});

test("it can lose its hour on the shelf, and get one again", async ({ page, isMobile }) => {
  await see(page, "?view=week", plans(usual()));
  const from = await middle(slot(page, "sales1"), 0.3);
  const head = isMobile ? (await middle(page.getByRole("heading", { level: 2, name: /^Today/ }))).y + 40 : (await middle(page.getByText("No hour yet"))).y;
  await drag(page, from, { x: from.x, y: head }, { touch: isMobile });
  await expect(page.getByText("Close the big deal moved to today, no hour yet")).toBeVisible();
  expect(await stored(page, "sales1")).toEqual([WED, null, 90]);
  await page.reload();
  const chip = await middle(slot(page, "sales1"));
  const noon = (await middle(hour(page, "Wednesday at 12 PM"), 0)).y;
  await drag(page, chip, { x: chip.x + 20, y: noon + 15 }, { touch: isMobile });
  expect(await stored(page, "sales1")).toEqual([WED, at(12), 90]);
});

test("time that waits gets a free hour from a button, or is dragged to one", async ({ page, isMobile }) => {
  await see(page, "?view=week", plans([...usual(), time("waits", "kids", null, null, 120), time("waits2", "sales", null, null)]));
  await page.getByRole("button", { name: "Find time for Laugh with my kids" }).click();
  await expect(page.getByText("Laugh with my kids moved to today at 3 PM")).toBeVisible();
  expect(await stored(page, "waits")).toEqual([WED, at(15), 120]);
  const chip = page.getByRole("button", { name: /^Close the big deal, 1h\. Change it/ });
  const nine = (await middle(hour(page, "Wednesday at 9 AM"), 0)).y;
  const from = await middle(chip);
  await drag(page, from, { x: (await middle(hour(page, "Wednesday at 9 AM"))).x, y: nine + 15 }, { touch: isMobile });
  expect(await stored(page, "waits2")).toEqual([WED, at(9), 60]);
  await expect(page.getByRole("heading", { name: /^Needs a new day/ })).toBeHidden();
});

test("time left behind asks for a new day without blame, or stays where it was", async ({ page }) => {
  await see(page, "?view=week", plans([time("old", "kids", "2027-01-05", at(9)), time("older", "kids", "2027-01-04", at(9))]));
  await expect(page.getByRole("heading", { name: /^Needs a new day/ }).filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Laugh with my kids, 1h from yesterday, and 1 more. Change it" })).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/\b(late|overdue|missed)\b/i);
  await page.getByRole("button", { name: "Leave them" }).filter({ visible: true }).click();
  await page.reload();
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Needs a new day/ })).toHaveCount(0);
  expect(await stored(page, "old")).toEqual(["2027-01-05", at(9), 60]);
});

test("holding it at the edge scrolls to hours further down", async ({ page, isMobile }) => {
  await see(page, "?view=day", plans(usual()));
  const from = await middle(slot(page, "sales1"), 0.3);
  const scroller = page.locator(".touch-pan-y.overflow-y-auto").last();
  const box = (await scroller.boundingBox())!;
  const before = await scroller.evaluate((el) => el.scrollTop);
  const bottom = Math.min(box.y + box.height, page.viewportSize()!.height);
  await drag(page, from, { x: from.x, y: bottom - 12 }, { touch: isMobile, drop: false });
  await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(before + 200);
  await expect.poll(() => scroller.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1)).toBe(true);
});

test("everything works with motion off", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await see(page, "?view=day", plans(usual()));
  const from = await middle(slot(page, "sales1"), 0.3);
  await drag(page, from, down(from, 60), { touch: isMobile });
  expect(await stored(page, "sales1")).toEqual([WED, at(12), 90]);
  const moving = await page.evaluate(() => document.getAnimations().filter((one) => one.playState === "running" && Number(one.effect?.getTiming().duration) > 50).length);
  expect(moving).toBe(0);
});

test("an empty hour takes new time, also from the keyboard", async ({ page, isMobile }) => {
  await see(page, "?view=day", plans(usual()));
  if (isMobile) await hour(page, "Wednesday at 4 PM").tap({ position: { x: 100, y: 10 } });
  else {
    await hour(page, "Wednesday at 9 AM").focus();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
  }
  const dialog = page.getByRole("dialog", { name: /^What's this time for/ });
  await dialog.getByText("Laugh with my kids").click();
  await dialog.getByRole("button", { name: isMobile ? "Set for today at 4 PM" : "Set for today at 8 AM" }).click();
  const made = (await saved(page)).slots.at(-1)!;
  expect([made.blockId, made.day, made.start, made.length]).toEqual(["kids", WED, at(isMobile ? 16 : 8), 60]);
});

test("drawing over empty hours makes time of that length, for a Result or an appointment", async ({ page, isMobile }) => {
  await see(page, "?view=week", plans(usual()));
  if (isMobile) {
    // A finger holds an hour and lets go where it belongs
    const from = await middle(hour(page, "Wednesday at 9 AM"));
    await drag(page, from, down(from, 30), { touch: true });
    await expect(page.getByRole("dialog").getByRole("button", { name: "Set for today at 9:30 AM" })).toBeVisible();
    return;
  }
  const from = { ...(await middle(hour(page, "Thursday at 10 AM"), 0)) };
  await drag(page, down(from, 20), down(from, 100));
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Laugh with my kids").click();
  await expect(dialog.getByText("Close the big deal")).toBeVisible();
  await dialog.getByRole("radio", { name: "Appointment" }).click();
  await dialog.getByRole("textbox", { name: "What is it?" }).fill("School play");
  await dialog.getByRole("button", { name: "Set for tomorrow at 10:15 AM" }).click();
  const made = (await saved(page)).slots.at(-1)!;
  expect([made.kind, made.title, made.day, made.start, made.length]).toEqual(["appointment", "School play", THU, at(10.25), 90]);
});

test("the month shows Results and by when, and opens a day", async ({ page, isMobile }) => {
  const data = plans(usual());
  data.blocks[0].by = "2027-01-20";
  await see(page, "?view=month", data);
  await expect(page.getByRole("button", { name: "Today. 1 Result. 1 appointment" })).toBeVisible();
  const goal = page.getByRole("button", { name: /^Wednesday, January 20\. 0 Results\. By when: Laugh with my kids/ });
  await expect(goal).toBeVisible();
  await page.getByRole("button", { name: /^Today\./ }).focus();
  for (const key of ["ArrowRight", "ArrowDown", "ArrowDown", "ArrowLeft"]) await page.keyboard.press(key);
  await expect(goal).toBeFocused();
  await goal.click();
  if (isMobile) {
    await expect(page.getByText("By January 20: Laugh with my kids")).toBeVisible();
    await page.getByRole("button", { name: "Open the day" }).click();
  }
  await expect(page).toHaveURL(/view=day&day=2027-01-20/);
  await page.goBack();
  await expect(page).toHaveURL(/view=month/);
});

test("the address keeps the view and the day", async ({ page, isMobile }) => {
  await see(page, "", plans(usual()));
  await expect(page.getByRole("radio", { name: isMobile ? "Day" : "Week" })).toBeChecked();
  await page.getByRole("radio", { name: "Week" }).click();
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(page).toHaveURL(/view=week&day=2027-01-13/);
  await page.reload();
  await expect(page.locator("h1")).toHaveText(isMobile ? "January" : "January 11 to 17");
  await expect(page.getByRole("radio", { name: "Week" })).toBeChecked();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page).not.toHaveURL(/day=/);
  await page.goto("/week/calendar?view=sideways&day=2027-02-31");
  await expect(slot(page, "sales1")).toBeVisible();
});

test("Today goes back to today from another day of the same week on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "A computer shows the whole week");
  await see(page, "?view=week&day=2027-01-08", plans(usual()));
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: /^Today, January 6/ })).toBeVisible();
});

test("swiping changes the day on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only with a finger");
  await see(page, "", plans(usual()));
  const phone = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) => phone.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 560 }] });
  await send("touchStart", 320);
  for (let x = 300; x >= 120; x -= 20) await send("touchMove", x);
  await send("touchEnd");
  await expect(page.getByRole("heading", { name: /^Tomorrow, January 7/ })).toBeVisible();
});

test("very early and very late time can be seen and reached", async ({ page }) => {
  await see(page, "?view=day", plans([time("run", "kids", WED, at(5), 45), appointment("flight", "Flight to Denver", WED, at(23))]));
  await expect(hour(page, "Wednesday at 5 AM")).toBeAttached();
  await expect(hour(page, "Wednesday at 4 AM")).toHaveCount(0);
  await slot(page, "flight").scrollIntoViewIfNeeded();
  await expect(slot(page, "flight")).toBeInViewport();
  await page.getByRole("button", { name: "Show earlier hours" }).click();
  await expect(hour(page, "Wednesday at 12 AM")).toBeAttached();
  await slot(page, "flight").click();
  await expect(page.getByRole("dialog").getByRole("combobox", { name: /^Time/ })).toHaveValue("11:00 PM");
});

test("a very full day says so, and crowded hours stay within reach", async ({ page, isMobile }) => {
  const five = Array.from({ length: 5 }, (_, i) => time(`five${i}`, i % 2 ? "kids" : "sales", THU, at(10) + i * 15, 60));
  await see(page, "?view=week", plans([time("long", "kids", WED, at(7), 660), ...five]));
  await expect(page.getByText("11h, a full day")).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: /^Tomorrow/ }).click();
  else await page.getByRole("button", { name: /more at this time/ }).click();
  for (const one of five) expect((await slot(page, one.id).boundingBox())!.width).toBeGreaterThan(50);
});

test("nothing sticks out, full or empty", async ({ page }) => {
  const word = "Supercalifragilisticexpialidocious".repeat(4);
  const data = plans([...usual(), time("long", "kids", WED, at(11)), time("loose", "kids", WED, null), time("waits", "kids", null, null)]);
  data.blocks[0].result = word;
  for (const view of ["day", "week", "month"]) {
    await see(page, `?view=${view}`, data);
    await fitsAcross(page);
  }
});

for (const theme of ["light", "dark"] as const)
  test(`words on the calendar are easy to read in ${theme}`, async ({ page }) => {
    const data = plans([...usual(), time("loose", "kids", WED, null), time("done", "kids", WED, at(16))]);
    data.settings.theme = theme;
    await see(page, "?view=day", data);
    const low = await page.evaluate(() => {
      const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const light = (color: string, under?: string) => {
        for (const one of [under, color]) if (one) Object.assign(pen, { fillStyle: one }).fillRect(0, 0, 1, 1);
        const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const page = getComputedStyle(document.body).backgroundColor;
      return [...document.querySelectorAll<HTMLElement>("[data-slot]")].flatMap((el) => {
        const face = el.querySelector<HTMLElement>("div") ?? el;
        const style = getComputedStyle(face);
        const [a, b] = [light(style.color), light(style.backgroundColor, page)].sort((x, y) => y - x);
        const ratio = (a + 0.05) / (b + 0.05);
        return ratio < 4.5 ? [`${el.dataset.slot} ${ratio.toFixed(2)}`] : [];
      });
    });
    expect(low).toEqual([]);
  });
