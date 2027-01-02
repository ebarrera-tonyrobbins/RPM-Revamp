import { expect, test, type Page } from "@playwright/test";
import { weekThoughts } from "@/lib/data/select";
import { addDays, today } from "@/lib/dates";
import { open, saved } from "./helpers";

const box = (page: Page) => page.getByRole("textbox", { name: "What's on your mind?" });
const rows = (page: Page) => page.getByRole("list", { name: "Captured so far" }).getByRole("textbox");
const texts = async (page: Page) => (await saved(page)).thoughts.map((thought) => thought.text);
async function start(page: Page, data: "empty" | "sample" = "empty") {
  await open(page, "/today", data);
  await page.getByRole("button", { name: "Capture", exact: true }).filter({ visible: true }).click();
  await expect(box(page)).toBeFocused();
}

test("three things typed in a row are in the week after a reload", async ({ page }) => {
  await start(page);
  await page.keyboard.type("Call Mom\nBook the dentist\nFix the kitchen light");
  await expect(page.getByRole("button", { name: "Keep 3 thoughts" })).toBeVisible();
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("3 thoughts kept for this week")).toBeVisible();
  await page.reload();
  await expect(page.locator("h1").first()).toBeVisible();
  const data = await saved(page);
  expect(weekThoughts(data, today()).map((thought) => thought.text)).toEqual(["Call Mom", "Book the dentist", "Fix the kitchen light"]);
  expect(data.thoughts.every((thought) => thought.day === null)).toBe(true);
});

test("keeping can be undone", async ({ page }) => {
  await start(page);
  await box(page).fill("Call Mom");
  await page.getByRole("button", { name: "Keep 1 thought" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => texts(page)).toEqual([]);
});

test("one rushed line becomes several thoughts, and can stay one", async ({ page }) => {
  await start(page);
  await page.keyboard.type("call mom, book the dentist, pay the mortgage");
  await expect(page.getByText("This will become 3 thoughts.")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveCount(3);
  await page.getByRole("button", { name: "Keep it as one" }).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page)).toHaveValue("call mom, book the dentist, pay the mortgage");
});

test("rows can be changed, joined and taken out", async ({ page }) => {
  await start(page);
  await page.keyboard.type("Eggs\nMilk\nBread\n");
  await rows(page).nth(0).fill("Six eggs");
  await rows(page).nth(1).press("Home");
  await page.keyboard.press("Backspace");
  await expect(rows(page).nth(0)).toHaveValue("Six eggs Milk");
  await page.getByRole("button", { name: "Take out: Bread" }).click();
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole("button", { name: "Put it back" }).click();
  await page.getByRole("button", { name: "Keep 2 thoughts" }).click();
  await expect.poll(() => texts(page)).toEqual(["Six eggs Milk", "Bread"]);
});

test("a day can be picked, near or far", async ({ page }) => {
  await start(page);
  await box(page).fill("Dentist form");
  await page.getByRole("button", { name: /^For This week/ }).click();
  await page.getByRole("menuitemradio", { name: "Tomorrow" }).click();
  await expect(box(page)).toBeFocused();
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect.poll(async () => (await saved(page)).thoughts[0]?.day).toBe(addDays(today(), 1));

  await page.getByRole("button", { name: "Capture", exact: true }).filter({ visible: true }).click();
  await box(page).fill("Ask about camp");
  await page.getByRole("button", { name: /^For This week/ }).click();
  await page.getByRole("menuitemradio", { name: "Another day" }).click();
  await page.keyboard.press("PageDown");
  await page.keyboard.press("Enter");
  await expect(box(page)).toBeFocused();
  await page.getByRole("button", { name: "Keep 1 thought" }).click();
  await expect.poll(async () => (await saved(page)).thoughts[0].day! > addDays(today(), 26)).toBe(true);
});

test("closing with text in it loses nothing", async ({ page }) => {
  await start(page);
  await page.keyboard.type("Call Mom\nHalf a thou");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await page.getByRole("button", { name: "Capture", exact: true }).filter({ visible: true }).click();
  await expect(rows(page)).toHaveValue("Call Mom");
  await expect(box(page)).toHaveValue("Half a thou");
  await page.getByRole("button", { name: "Keep 2 thoughts" }).click();
  await page.getByRole("button", { name: "Capture", exact: true }).filter({ visible: true }).click();
  await expect(rows(page)).toHaveCount(0);
  await expect(box(page)).toHaveValue("");
});

test("talking becomes thoughts, and says where the sound may go first", async ({ page }) => {
  await page.addInitScript(() => {
    class Listener {
      onresult?: (event: unknown) => void;
      onend?: () => void;
      start() {
        const say = (transcript: string, isFinal: boolean) => this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript }], { isFinal })] });
        setTimeout(() => say("call the plumber", true), 50);
        setTimeout(() => say("ask Dana", false), 100);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Listener });
  });
  await start(page);
  await page.getByRole("button", { name: "Talk instead of typing" }).click();
  await expect(page.getByText("Some browsers send the sound to their own service")).toBeVisible();
  await page.getByRole("button", { name: "Start talking" }).click();
  await expect(rows(page)).toHaveValue("Call the plumber");
  await expect(box(page)).toHaveValue("ask Dana");
  await page.getByRole("button", { name: "Stop listening" }).click();
  await expect(page.getByRole("button", { name: "Keep 1 thought" })).toBeVisible();
  expect((await saved(page)).seen).toContain("dictation");
});

test("a browser that can't listen says so", async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }));
  await start(page);
  await page.getByRole("button", { name: "Talk instead of typing" }).click();
  await expect(page.getByText("This browser can't turn speech into text.")).toBeVisible();
});
