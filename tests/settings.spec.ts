import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { emptyData } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";
import { addDays, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const press = (page: Page, name: RegExp | string) => page.getByRole("button", { name }).first().click();
const row = (page: Page, id: string) => page.locator(`#row-${id}`);
/** Presses something that gives a file, and reads the file */
async function fileFrom(page: Page, name: string) {
  const [file] = await Promise.all([page.waitForEvent("download"), press(page, name)]);
  return { name: file.suggestedFilename(), text: readFileSync(await file.path(), "utf8") };
}
/** Plans that belong to someone, and aren't the invented ones */
const own = (): Data => ({ ...sampleData(), sample: false });
/** A dot of color, as a picture */
const DOT = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test("the name and the rhythm are one sentence, and every word saves right away", async ({ page }) => {
  await open(page, "/settings");
  const name = page.getByRole("textbox", { name: "Your name" });
  await name.fill("Joy Rivera");
  await press(page, "Planning day: Sunday. Change");
  await page.getByRole("menuitemradio", { name: "Friday" }).click();
  await expect(page.getByText("From Friday on, RPM offers to plan the week ahead.")).toBeVisible();
  await press(page, "Planning time: 5 PM. Change");
  await expect(page.getByRole("menuitemradio", { name: "5 PM", exact: true })).toBeInViewport();
  await page.getByRole("menuitemradio", { name: "3:30 PM" }).click();
  await press(page, "Evenings start: 8:30 PM. Change");
  await page.getByRole("menuitemradio", { name: "10 PM" }).click();
  await page.reload();
  await expect(name).toHaveValue("Joy Rivera");
  await expect(page.getByRole("button", { name: "Planning day: Friday. Change" })).toBeVisible();
  expect((await saved(page)).settings).toMatchObject({ name: "Joy Rivera", planningDay: 5, planningTime: 15 * 60 + 30, eveningTime: 22 * 60 });
});

test("a word in the sentence changes by keyboard, and Undo takes it back", async ({ page, isMobile }) => {
  test.skip(isMobile, "Needs a keyboard");
  await open(page, "/settings");
  const word = page.getByRole("button", { name: /^Planning day/ });
  await word.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitemradio", { name: "Sunday" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(word).toHaveText("Saturday");
  await expect(word).toBeFocused();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(word).toHaveText("Sunday");
});

test("a photo takes the place of the letter, survives a reload, and comes back with Undo", async ({ page }) => {
  await open(page, "/settings");
  await page.locator("input[type=file]").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: DOT });
  const mine = page.getByRole("button", { name: "Your photo. Change it" });
  await expect(mine).toBeVisible();
  await page.reload();
  await mine.click();
  await page.getByRole("menuitem", { name: "Remove the photo" }).click();
  await expect(page.getByRole("button", { name: "Add a photo" })).toBeVisible();
  await press(page, "Undo");
  await expect(mine).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({ name: "notes.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
  await expect(page.getByText("This picture can't be opened here.")).toBeVisible();
  await expect(mine).toBeVisible();
});

test("one thing opens at a time, the pressed row stays put, and a reload keeps it open", async ({ page }) => {
  await open(page, "/settings");
  await row(page, "ai").click();
  await expect(page.getByRole("switch", { name: "Let AI help" })).toBeVisible();
  await row(page, "look").scrollIntoViewIfNeeded();
  const before = (await row(page, "look").boundingBox())!.y;
  await row(page, "look").click();
  await expect(page.getByRole("switch")).toHaveCount(0);
  await expect.poll(async () => Math.abs((await row(page, "look").boundingBox())!.y - before)).toBeLessThan(2);
  await page.reload();
  await expect(row(page, "look")).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "look")).toBeInViewport();
  await row(page, "look").click();
  expect(new URL(page.url()).search).toBe("");
});

test("opening things adds no steps to Back", async ({ page }) => {
  await open(page, "/today");
  await page.getByRole("button", { name: "You and your settings" }).locator("visible=true").click();
  await page.getByRole("menuitem", { name: "Settings" }).click();
  await row(page, "saved").click();
  await row(page, "copy").click();
  await page.goBack();
  await expect(page).toHaveURL(/\/today$/);
});

test("the arrow on a page of its own does what Back does", async ({ page }) => {
  await open(page, "/today");
  await page.goto("/settings");
  await row(page, "saved").click();
  await row(page, "account").click();
  await expect(page.getByRole("heading", { name: "Your plans, on every device. Not yet." })).toBeVisible();
  await press(page, "Back to Settings");
  await expect(row(page, "saved")).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "account")).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/\/today$/);
});

test("the arrow never leads to a page visited after Settings", async ({ page }) => {
  await open(page, "/settings");
  await row(page, "calendars").click();
  await press(page, "Open the RPM calendar");
  await expect(page).toHaveURL(/\/week\/calendar/);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Calendars", exact: true })).toBeVisible();
  await press(page, "Back to Settings");
  await expect(page).toHaveURL(/\/settings$/);
});

test("the arrow leads to Settings for someone who came straight to a page", async ({ page }) => {
  await open(page, "/settings/calendars");
  await press(page, "Back to Settings");
  await expect(page).toHaveURL(/\/settings$/);
});

test("coaching shows what each choice changes", async ({ page }) => {
  await open(page, "/settings?open=coaching");
  const example = page.getByRole("group", { name: "Try it on part of a plan" });
  const mark = example.getByRole("button", { name: "About: A menu, not a list" });
  await mark.click();
  await expect(page.getByText("You don't have to do it all.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(mark).toBeVisible();
  await page.getByRole("radio", { name: "Light" }).click();
  await mark.click();
  await page.keyboard.press("Escape");
  await expect(mark).toBeHidden();
  await example.getByRole("button", { name: "Show it again" }).click();
  await expect(mark).toBeVisible();
  await page.getByRole("radio", { name: "Off" }).click();
  await expect(mark).toBeHidden();
  expect((await saved(page)).settings.coaching).toBe("off");
});

test("AI starts off, and its status line only shows while it's on", async ({ page }) => {
  await page.route("**/api/ai", (route) => route.fulfill({ json: { state: "noKey" } }));
  await open(page, "/settings?open=ai");
  const line = page.getByText("simple rules do this for now");
  await expect(row(page, "ai")).toContainText("Off");
  await page.getByText("Let AI help").click();
  await expect(line).toBeVisible();
  await page.getByText("Let AI help").click();
  await expect(line).toBeHidden();
  await expect(row(page, "ai")).toContainText("Off");
  expect((await saved(page)).settings.ai).toBe(false);
});

test("reminders become a real calendar file, and nothing claims to arrive before that", async ({ page }) => {
  const data = own();
  const check = data.handoffs.find((one) => one.status !== "done")!;
  check.checkIns = [{ id: "soon", day: addDays(today(), 2), done: false }];
  data.people.find((one) => one.id === check.personId)!.name = "Ana, from sales";
  await open(page, "/settings?open=reminders", data);
  await expect(page.getByRole("button", { name: "Get the calendar file" })).toBeHidden();
  for (const name of ["Plan my week", "Close the day", "Check in with people"]) await page.getByRole("checkbox", { name }).check();
  await expect(page.getByText("Nothing will remind you until you open this file in your calendar.")).toBeVisible();
  const { name, text } = await fileFrom(page, "Get the calendar file");
  expect(name).toBe("rpm-reminders.ics");
  expect(text).toMatch(/DTSTART:\d{8}T170000\r\nDURATION:PT60M\r\nRRULE:FREQ=WEEKLY;BYDAY=SU\r\nSUMMARY:Plan my week/);
  expect(text).toMatch(/DTSTART:\d{8}T203000\r\nDURATION:PT15M\r\nRRULE:FREQ=DAILY\r\nSUMMARY:Close the day/);
  expect(text).toContain("SUMMARY:Check in with Ana\\, from sales");
  expect(text).not.toContain("Plan my day");
  expect(text.split("\r\n").every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
  await expect(page.getByText("RPM can't change them after that")).toBeVisible();
  // Another time makes the file old
  await press(page, /^Evenings start/);
  await page.getByRole("menuitemradio", { name: "9 PM" }).click();
  await expect(page.getByText("Nothing will remind you until")).toBeVisible();
});

test("light, dark and still take effect right away", async ({ page }) => {
  await open(page, "/settings?open=look");
  await page.getByRole("radio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("radio", { name: "Still" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "still");
  await expect(row(page, "look")).toContainText("Dark, still");
  await press(page, "Sort them");
  await expect(page.getByRole("button", { name: "Mix them up" })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("a full copy can be brought back in, and there's one to read", async ({ page }) => {
  await open(page, "/settings?open=copy", { ...own(), imports: [{ id: "i", on: "2026-12-30", source: "Old planner", count: 12 }] });
  await expect(page.getByText("Old planner")).toBeVisible();
  const full = await fileFrom(page, "Take a full copy");
  await expect(page.getByText(`${full.name} is with your downloads`)).toBeVisible();
  const read = await fileFrom(page, "Take one to read");
  expect(read.text).toContain("Connect with my kids and have fun with them");
  await press(page, "Bring in your plans");
  await expect(page).toHaveURL(/\/import$/);
  // Into an empty app, the way it would go on another computer
  const before = await saved(page);
  await page.evaluate((text) => localStorage.setItem("rpm-data", text), JSON.stringify({ ...emptyData(), welcomed: true }));
  await page.reload();
  await page.getByLabel("Choose your file").setInputFiles({ name: full.name, mimeType: "application/json", buffer: Buffer.from(full.text) });
  await press(page, "Bring in my plans");
  await expect(page.getByRole("heading", { name: /^Your plans are here/ })).toBeVisible();
  const after = await saved(page);
  for (const kind of ["blocks", "projects", "slots", "thoughts", "wins", "people", "handoffs", "weeks", "days", "settings"] as const) expect(after[kind], kind).toEqual(before[kind]);
});

test("nobody can type into the account page", async ({ page }) => {
  await open(page, "/settings/account");
  for (const what of ["Create an account", "Sign in"]) {
    await page.getByRole("radio", { name: what }).click();
    for (const field of await page.locator("fieldset input, fieldset button").all()) await expect(field).toBeDisabled();
  }
  await expect(page.locator("main input:not([type=radio]):enabled")).toHaveCount(0);
  await expect(page.getByText("A picture. It doesn't work yet.")).toBeVisible();
});

test("calendars say they can't be connected, and nothing pretends to", async ({ page }) => {
  await open(page, "/settings/calendars");
  await expect(page.getByText("RPM can't connect to a calendar yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: /connect/i })).toHaveCount(0);
  await press(page, "Open the RPM calendar");
  await expect(page).toHaveURL(/\/week\/calendar/);
});

test("deleting everything says what goes, needs one word, and leaves nothing behind", async ({ page }) => {
  const data = own();
  await open(page, "/settings/delete", data);
  await expect(page.getByText(new RegExp(`^${data.blocks.length} Results, with \\d+ actions$`))).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem("rpm-typing-result", "half a thought"));
  const word = page.getByRole("textbox", { name: "Type the word delete" });
  const erase = page.getByRole("button", { name: "Delete everything" });
  await word.fill("del");
  await expect(erase).toBeDisabled();
  await word.press("Enter");
  await expect(word).toBeVisible();
  const copy = await fileFrom(page, "Take a full copy");
  expect(JSON.parse(copy.text).blocks).toHaveLength(data.blocks.length);
  await word.fill("Delete ");
  await erase.click();
  await expect(page).toHaveURL(/\/welcome$/);
  await expect(page.getByText("Everything is deleted")).toBeVisible();
  const left = await page.evaluate(() => [localStorage.getItem("rpm-data"), sessionStorage.getItem("rpm-typing-result")]);
  expect(left).toEqual([null, null]);
  await page.keyboard.press("ControlOrMeta+z");
  await page.reload();
  await expect(page).toHaveURL(/\/welcome$/);
});

test("invented plans and an empty app are there to try, and Undo brings your own back", async ({ page }) => {
  const mine = { ...emptyData(), welcomed: true, vision: "My own words" };
  mine.settings.theme = "dark";
  await open(page, "/settings", { ...mine, thoughts: own().thoughts });
  await expect(page.getByText("Either one takes the place of your own plans.")).toBeVisible();
  await press(page, "Use invented plans");
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.locator("html")).toHaveClass(/dark/);
  expect((await saved(page)).sample).toBe(true);
  await press(page, "Undo");
  await expect.poll(async () => (await saved(page)).vision).toBe("My own words");
  await page.goto("/settings");
  await press(page, "Start empty");
  await expect(page).toHaveURL(/\/today$/);
  expect(await saved(page)).toMatchObject({ welcomed: true, sample: false, vision: "", thoughts: [] });
});

test("everything fits at every width, also with a very long name", async ({ page }) => {
  const data = own();
  data.settings.name = `${"Maximiliana ".repeat(8)}${"x".repeat(60)}`;
  data.blocks[0].result = "y".repeat(200);
  await open(page, "/settings", data);
  for (const part of ["", "?open=coaching", "?open=ai", "?open=reminders", "?open=look", "?open=copy", "/account", "/calendars", "/delete"]) {
    await page.goto(`/settings${part}`);
    await expect(page.locator("h1")).toBeVisible();
    await fitsAcross(page);
  }
});

test("Light: an answer goes away once it's been read", async ({ page }) => {
  const data = sampleData();
  data.settings.coaching = "light";
  await open(page, "/leverage", data);
  const tip = page.getByRole("button", { name: /^About:/ }).first();
  const label = (await tip.getAttribute("aria-label"))!;
  await tip.click();
  await expect(page.getByRole("dialog").getByText(/^From /)).toBeVisible();
  await page.keyboard.press("Escape");
  // It stays for as long as the focus is on it, so nobody loses their place
  await expect(page.getByRole("button", { name: label })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: label })).toHaveCount(0);
  await page.reload();
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.getByRole("button", { name: label })).toHaveCount(0);
});

test("the line under the AI switch says how it really is, and deciding here answers the question everywhere", async ({ page }) => {
  await page.route("**/api/ai", (route) => route.fulfill({ json: { state: "noKey" } }));
  await open(page, "/settings?open=ai");
  await page.getByRole("switch", { name: "Let AI help" }).click();
  await expect(page.getByText(/no key on this computer yet/)).toBeVisible();
  const { settings, seen } = await saved(page);
  expect(settings.ai).toBe(true);
  expect(seen).toContain("ai");
});
