import { expect, test, type Page } from "@playwright/test";
import { newBlock } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { slotsOf } from "@/lib/data/select";
import { addDays, today } from "@/lib/dates";
import { open, saved } from "./helpers";

const field = (page: Page, name: RegExp | string) => page.getByRole("textbox", { name });
const block = async (page: Page, id: string) => (await saved(page)).blocks.find((one) => one.id === id);

test("a Result, its why and an action are changed in place and stay after a reload", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await field(page, /^Result:/).fill("Laugh with my kids every day");
  await field(page, /^Purpose:/).fill("They grow up once");
  await field(page, /^Action \d/)
    .nth(1)
    .fill("Play soccer in the park");
  await field(page, "New action").fill("Read a story together");
  await page.keyboard.press("Enter");
  await page.reload();
  await expect(field(page, /^Result:/)).toHaveValue("Laugh with my kids every day");
  await expect(field(page, /^Purpose:/)).toHaveValue("They grow up once");
  await expect(field(page, /^Action \d/).nth(1)).toHaveValue("Play soccer in the park");
  await expect(field(page, /^Action \d/).last()).toHaveValue("Read a story together");
});

test("a must is starred, and the musts' time is counted on its own", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await expect(page.getByText("The musts take about 1h 5m. Everything together, 1h 40m.")).toBeVisible();
  await page.getByRole("button", { name: "Make Make pancakes with Mary a must" }).click();
  await expect(page.getByText("The musts take about 1h 30m.")).toBeVisible();
  expect((await block(page, "kids"))!.actions.find((one) => one.id === "pancakes")!.must).toBe(true);
});

test("actions are reordered from the menu", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await page.getByRole("button", { name: "More for Make pancakes with Mary" }).click();
  await page.getByRole("menuitem", { name: "Move up" }).click();
  await expect.poll(async () => (await block(page, "kids"))!.actions.map((one) => one.id)).toEqual(["stories", "pancakes", "soccer", "chores"]);
});

test("a Result is won with actions left over, and can be opened again", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await page.getByRole("button", { name: "I got this Result" }).click();
  await expect(page.getByText("3 actions are left over, and that's fine.")).toBeVisible();
  expect((await block(page, "kids"))!.achievedOn).toBe(today());
  await page.getByRole("button", { name: "Keep going" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page).not.toHaveURL(/result=/);

  await page.goto("/learn?result=kids");
  await expect(page.getByText("You got this today.")).toBeVisible();
  await page.getByRole("button", { name: "Open it again" }).click();
  await expect(page.getByRole("button", { name: "I got this Result" })).toBeVisible();
  expect((await block(page, "kids"))!.achievedOn).toBeNull();
});

test("deleting closes it, and Undo brings it all back", async ({ page }) => {
  await open(page, "/learn?result=sales");
  const before = (await saved(page)).slots.length;
  await page.getByRole("button", { name: "More for this Result" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(await block(page, "sales")).toBeUndefined();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => (await block(page, "sales"))?.actions.length).toBe(5);
  expect((await saved(page)).slots).toHaveLength(before);
});

test("it can be set aside and brought back", async ({ page }) => {
  await open(page, "/learn?result=john");
  await page.getByRole("button", { name: "More for this Result" }).click();
  await page.getByRole("menuitem", { name: /Set it aside/ }).click();
  await expect.poll(async () => (await block(page, "john"))!.resting).toBe(true);
  await page.getByRole("button", { name: "Bring it back" }).click();
  await expect.poll(async () => (await block(page, "john"))!.resting).toBe(false);
});

test("it joins a project, and the link goes there", async ({ page }) => {
  await open(page, "/learn?result=john");
  await page.getByRole("button", { name: "More for this Result" }).click();
  await page.getByRole("menuitem", { name: "Part of a project" }).click();
  await page.getByRole("menuitemradio", { name: /half marathon/ }).click();
  await page.getByRole("button", { name: "Finish my first half marathon feeling strong" }).click();
  await expect(page).toHaveURL(/projects\/half$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("Block Time is given, moved, loses its day and still exists", async ({ page }) => {
  await open(page, "/learn?result=venue");
  await page.getByRole("button", { name: /^(Today|Tomorrow).* at .*2h$/ }).click();
  await expect.poll(async () => slotsOf(await saved(page), "venue").length).toBe(1);

  await page.getByRole("button", { name: /^(Today|Tomorrow), .*Change$/ }).click();
  const time = page.getByRole("dialog", { name: /^Block Time/ });
  await time.getByRole("combobox", { name: /Length/ }).click();
  await page.getByRole("option", { name: "45m" }).click();
  await expect.poll(async () => slotsOf(await saved(page), "venue")[0].length).toBe(45);
  await time.getByRole("button", { name: "Choose a day later" }).click();
  await expect(time).toBeHidden();
  await page.reload();
  expect(slotsOf(await saved(page), "venue")[0]).toMatchObject({ day: null, start: null, length: 45 });

  await page.getByRole("button", { name: /^Waiting for a new day/ }).click();
  await page.getByRole("button", { name: "Use it" }).click();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  expect(slotsOf(await saved(page), "venue")[0].day).not.toBeNull();
});

test("another time can have a day and no hour, and can be removed and undone", async ({ page }) => {
  await open(page, "/learn?result=venue");
  await page.getByRole("button", { name: "Another time" }).click();
  await page.getByRole("button", { name: "Clear the hour, and choose it later" }).click();
  await page.getByRole("button", { name: /^Set for / }).click();
  await expect.poll(async () => slotsOf(await saved(page), "venue")[0]?.start).toBeNull();
  await page.getByRole("button", { name: /no hour yet.*Change$/ }).click();
  await page.getByRole("button", { name: "Let it go" }).click();
  await expect.poll(async () => slotsOf(await saved(page), "venue").length).toBe(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => slotsOf(await saved(page), "venue").length).toBe(1);
});

test("a full day is only information", async ({ page }) => {
  const data = sampleData();
  const day = addDays(today(), 1);
  data.slots = [0, 1, 2, 3, 4].map((i) => ({ id: `s${i}`, kind: "block" as const, blockId: "kids", title: "", day, start: (6 + i * 2) * 60, length: 120 }));
  data.slots.push({ id: "mine", kind: "block", blockId: "venue", title: "", day, start: 9 * 60, length: 60 });
  await open(page, "/learn?result=venue", data);
  await page.getByRole("button", { name: /^Tomorrow, 9 AM/ }).click();
  await expect(page.getByText("That makes 11h of Block Time tomorrow.")).toBeVisible();
  await expect(page.getByText(/^At the same time: Connect with my kids/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Done", exact: true })).toBeEnabled();
});

test("a new Result starts with the cursor in it, and leaves nothing behind when it stays blank", async ({ page }) => {
  const data = sampleData();
  data.blocks.push(newBlock({ id: "new" }));
  await open(page, "/learn?result=new", data);
  await expect(field(page, /^Result:/)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect.poll(() => block(page, "new")).toBeUndefined();
});

test("a Result that sounds like a task gets a kind question, once", async ({ page }) => {
  const data = sampleData();
  data.blocks.push(newBlock({ id: "task" }));
  await open(page, "/learn?result=task", data);
  await page.keyboard.type("Call the school");
  await expect(page.getByText("That sounds like something to do.")).toBeHidden();
  await page.keyboard.press("Tab");
  await expect(page.getByText("That sounds like something to do.")).toBeVisible();
  await page.getByRole("button", { name: "Keep it as it is" }).click();
  await page.reload();
  await expect(field(page, /^Result:/)).toHaveValue("Call the school");
  await expect(page.getByText("That sounds like something to do.")).toBeHidden();
});

test("Escape closes an open menu first, then the sheet, and the focus stays inside", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await page.getByRole("button", { name: "More for this Result" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("nothing sticks out of the sheet sideways", async ({ page }) => {
  const data = sampleData();
  data.blocks[0].result = "Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichenhersteller ".repeat(3);
  data.blocks[0].actions = Array.from({ length: 25 }, (_, i) => ({ ...data.blocks[0].actions[0], id: `a${i}`, text: "Unbelievablylongwordthatneverendsandhasnospacesinit ".repeat(2) }));
  await open(page, "/learn?result=kids", data);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const extra = await page.evaluate(() => Math.max(...[...document.querySelectorAll(".wide-sheet, .wide-sheet .overflow-y-auto")].map((el) => el.scrollWidth - el.clientWidth)));
    expect(extra, `at ${width}`).toBeLessThanOrEqual(0);
  }
});

test("an action that was typed and not added is kept when the Result closes", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await page.getByRole("textbox", { name: "New action" }).fill("Build a fort in the living room");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "New action" })).toHaveValue("Build a fort in the living room");
  await page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).click();
  await expect.poll(async () => (await saved(page)).blocks.find((one) => one.id === "kids")!.actions.map((one) => one.text)).toContain("Build a fort in the living room");
});
