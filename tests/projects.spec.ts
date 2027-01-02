import { expect, test, type Locator, type Page } from "@playwright/test";
import { emptyData, newAction, newBlock, newCategory, newProject } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";
import { addDays, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const GALA = "/projects/launch";
const VENUE = "Lock in a venue we're proud of";
const DONORS = "Get ten lead donors to say yes";
const THOUGHTS = ["Rent two vans", "Arrange a breakfast for Friday", "Order the direction signs", "Pick up the donuts", "Take care of the parking", "Call Kathy"];

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const field = (page: Page, name: string | RegExp) => page.getByRole("textbox", { name, exact: typeof name === "string" });
const pick = (page: Page, name: string | RegExp) => page.getByRole("menuitem", { name }).click();
const undo = (page: Page) => button(page, "Undo").click();
const partOf = (data: Data, id: string) => data.blocks.filter((block) => block.projectId === id);
/** The key Results, in the order they're shown */
const keys = (page: Page) => page.locator("button[id^='key-']:visible");

/** The fields of the project that's open. One that was open before stays in the page, hidden. */
const at = (page: Page, name: "result" | "why" | "idea") => page.locator(`[id^='project-${name}-']:visible`);

/** One project with thoughts that are still loose */
const withThoughts = (texts = THOUGHTS): Data => {
  const data: Data = { ...emptyData(), welcomed: true };
  data.projects = [newProject({ id: "wedding", categoryId: data.categories[0]?.id ?? "", result: "Create the wedding of a lifetime", purpose: "A remarkable start to our marriage.", ideas: texts.map((text) => newAction(text)) })];
  return data;
};

/** Drags with a mouse, or by touch after a short press */
async function drag(page: Page, from: Locator, to: Locator, phone: boolean) {
  // Away from the navigation at the bottom of a phone
  await from.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => !document.getAnimations().some((one) => one.id === "settle"));
  const start = (await from.boundingBox())!;
  const end = (await to.boundingBox())!;
  const a = { x: start.x + 20, y: start.y + start.height / 2 };
  const b = { x: end.x + end.width / 2, y: Math.max(end.y + Math.min(end.height / 2, 60), Math.min(120, end.y + end.height - 20)) };
  if (!phone) {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 12 });
    await page.mouse.up();
    return;
  }
  const touch = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", at?: { x: number; y: number }) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
  await send("touchStart", a);
  await page.waitForTimeout(350);
  for (let i = 1; i <= 10; i++) await send("touchMove", { x: a.x + ((b.x - a.x) * i) / 10, y: a.y + ((b.y - a.y) * i) / 10 });
  await send("touchEnd");
}

test("a project starts with its Result, asks why, and is all there after a reload", async ({ page }) => {
  await open(page, "/projects", "empty");
  await field(page, /What do I really want/).fill("Create the wedding of a lifetime");
  // Half a sentence survives a reload too
  await page.reload();
  await expect(field(page, /What do I really want/)).toHaveValue("Create the wedding of a lifetime");
  await field(page, /What do I really want/).press("Enter");
  await expect(page).toHaveURL(/\/projects\/.+/);
  await expect(at(page, "why")).toBeFocused();
  await page.keyboard.type("A remarkable start to our marriage");
  await page.keyboard.press("Enter");
  await expect(at(page, "idea")).toBeFocused();
  await page.keyboard.type("Rent two vans");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Confirm the ba");
  await page.reload();
  await expect(at(page, "result")).toHaveValue("Create the wedding of a lifetime");
  await expect(at(page, "why")).toHaveValue("A remarkable start to our marriage");
  await expect(button(page, "Rent two vans. Change the words")).toBeVisible();
  await expect(at(page, "idea")).toHaveValue("Confirm the ba");
});

test("many thoughts gather into groups, and each one that says what it's after becomes a key Result", async ({ page }) => {
  await open(page, "/projects/wedding", withThoughts([]));
  const add = field(page, "Add a thought");
  for (const text of THOUGHTS) {
    await add.fill(text);
    await add.press("Enter");
  }
  await expect(add).toBeFocused();
  // None of it is in this week's list
  expect((await saved(page)).thoughts).toHaveLength(0);
  await button(page, "Gather these").click();
  await expect(page.getByText("6 thoughts, really 2 Results, and 1 on its own")).toBeVisible();
  await expect(page.locator("[data-settling]")).toHaveCount(0);
  const ask = field(page, /^What do I want from these/);
  await expect(ask).toHaveCount(2);
  await ask.first().click();
  await page.keyboard.type("Everyone eats well");
  await page.keyboard.press("Enter");
  await expect(field(page, "Purpose: why is it a must?").nth(1)).toBeFocused();
  await page.keyboard.type("We're all at the table");
  await page.keyboard.press("Enter");
  // The cursor is on the next group already
  await expect(ask).toBeFocused();
  await page.keyboard.type("Getting there is easy");
  await page.keyboard.press("Enter");
  await button(page, "That's a Result").click();
  await expect(keys(page)).toHaveCount(2);
  await expect(button(page, "Call Kathy. Change the words")).toBeVisible();
  await page.reload();
  await expect(keys(page)).toHaveCount(2);
  const made = partOf(await saved(page), "wedding").filter((block) => !block.resting);
  expect(made.map((block) => block.result).sort()).toEqual(["Everyone eats well", "Getting there is easy"]);
  expect(made.flatMap((block) => block.actions)).toHaveLength(5);
  expect(made.find((block) => block.result === "Everyone eats well")!.purpose).toBe("We're all at the table");
});

test("gathering can be undone, and pasted lines each become a thought", async ({ page }) => {
  await open(page, "/projects/wedding", withThoughts());
  await button(page, "Gather these").click();
  await expect(field(page, /^What do I want from these/)).toHaveCount(2);
  await undo(page);
  await expect(field(page, /^What do I want from these/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Change the words$/ })).toHaveCount(6);
  await at(page, "idea").evaluate((el) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "Find an MC\nConfirm the band\n\nSend the invitations");
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
  });
  await expect(page.getByRole("button", { name: /Change the words$/ })).toHaveCount(9);
});

test("a thought moves to another group by dragging, by its menu and by the arrow keys", async ({ page, isMobile }) => {
  await open(page, "/projects/wedding", withThoughts());
  await button(page, "Gather these").click();
  const groups = page.locator("section[data-drop]:not([data-drop=loose])");
  await expect(groups).toHaveCount(2);
  await expect(page.locator("[data-settling]")).toHaveCount(0);
  const counts = async () => [await groups.nth(0).getByRole("listitem").count(), await groups.nth(1).getByRole("listitem").count()];
  const before = await counts();
  const kathy = button(page, "Call Kathy. Change the words");
  await drag(page, kathy, groups.nth(1), isMobile);
  await expect(groups.nth(1).getByText("Call Kathy")).toBeVisible();
  expect(await counts()).toEqual([before[0], before[1] + 1]);
  await kathy.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(groups.nth(0).getByText("Call Kathy")).toBeVisible();
  await expect(kathy).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(groups.nth(1).getByText("Call Kathy")).toBeVisible();
  await expect(kathy).toBeFocused();
  await button(page, "More for Call Kathy").click();
  await pick(page, "It's a Result itself");
  await expect(keys(page)).toHaveCount(1);
  await undo(page);
  await expect(groups.nth(1).getByText("Call Kathy")).toBeVisible();
});

test("a Result is starred, gets time in one tap, and both hold", async ({ page }) => {
  const data = withThoughts([]);
  data.blocks = ["Everyone eats well", "Getting there is easy", "The party never stops"].map((result, i) => newBlock({ id: `k${i}`, projectId: "wedding", result, purpose: "Because it matters." }));
  // It was asked before which part of life this is for
  data.seen.push("part-wedding");
  await open(page, "/projects/wedding", data);
  await button(page, "Star them").click();
  await expect(button(page, "Make Everyone eats well a must")).toBeFocused();
  await button(page, "Make Getting there is easy a must").click();
  // The step on the light moves on to the must
  const next = page.getByRole("region", { name: "Next" });
  await expect(next).toContainText("Getting there is easy");
  await next.getByRole("button").nth(1).click();
  await expect.poll(async () => (await saved(page)).slots.filter((slot) => slot.blockId === "k1").length).toBe(1);
  await expect(next).toContainText("Open this Result");
  await page.reload();
  await expect(button(page, "A must: Getting there is easy. Make it optional")).toBeVisible();
  await expect(button(page, /for Getting there is easy\. Change$/)).toBeVisible();
  // Time for another one, in the dialog
  await button(page, "No time yet: Everyone eats well. Give it time").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a Result that's already there comes in, and taken out it's still a Result", async ({ page }) => {
  await open(page, GALA);
  const mine = (await saved(page)).blocks.find((block) => !block.projectId && !block.achievedOn && !block.resting && block.result)!;
  await button(page, "Bring in one you have").click();
  await button(page, `Bring ${mine.result} into the project`).click();
  await expect(keys(page)).toHaveCount(3);
  await page.reload();
  await expect(keys(page)).toHaveCount(3);
  await button(page, `More for ${mine.result}`).click();
  await pick(page, /Take out of the project/);
  await expect(keys(page)).toHaveCount(2);
  expect((await saved(page)).blocks.find((block) => block.id === mine.id)).toMatchObject({ projectId: null, result: mine.result });
  await undo(page);
  await expect(keys(page)).toHaveCount(3);
});

test("Results are typed one after the other, change order, and go into today", async ({ page, isMobile }) => {
  await open(page, GALA);
  await button(page, "Add a Result").click();
  await page.keyboard.type("Every family has a seat");
  await page.keyboard.press("Enter");
  await expect(field(page, "Add a Result")).toBeFocused();
  await page.keyboard.type("The choir sings");
  await page.keyboard.press("Enter");
  await expect(keys(page)).toHaveCount(4);
  await page.keyboard.press("Escape");
  await button(page, "More for The choir sings").click();
  await pick(page, "Move up");
  await expect(keys(page).nth(2)).toContainText("The choir sings");
  await keys(page).nth(2).focus();
  await page.keyboard.press("ArrowUp");
  await expect(keys(page).nth(1)).toContainText("The choir sings");
  await drag(page, keys(page).nth(1), keys(page).nth(0), isMobile);
  await expect(keys(page).nth(0)).toContainText("The choir sings");
  await button(page, "More for The choir sings").click();
  await pick(page, "Put into today");
  const now = await saved(page);
  const choir = now.blocks.find((block) => block.result === "The choir sings")!;
  expect(now.days[today()].blockIds).toContain(choir.id);
  await page.reload();
  await expect(keys(page).nth(0)).toContainText("The choir sings");
});

test("a project is reached with Results left over, undone, and reached again", async ({ page }) => {
  await open(page, GALA);
  await button(page, "I got the big Result").click();
  await expect(page.getByRole("dialog", { name: "You got what you were after" })).toContainText("2 Results are left over");
  await button(page, "Keep going").click();
  await expect(page.getByText("You got this today.")).toBeVisible();
  expect((await saved(page)).wins.some((win) => win.id === "project-launch")).toBe(true);
  await undo(page);
  await expect(keys(page)).toHaveCount(2);
  const back = await saved(page);
  expect(back.projects.find((one) => one.id === "launch")!.achievedOn).toBeNull();
  expect(back.wins.some((win) => win.id === "project-launch")).toBe(false);
  await button(page, "I got the big Result").click();
  await button(page, "Keep going").click();
  // One goes on by itself, one is let go
  await button(page, `Keep ${VENUE}`).click();
  await button(page, `Let go of ${DONORS}`).click();
  await expect(page.getByRole("heading", { name: "Left over" })).toBeHidden();
  const after = await saved(page);
  expect(after.blocks.find((block) => block.result === VENUE)!.projectId).toBeNull();
  expect(after.blocks.some((block) => block.result === DONORS)).toBe(false);
  await button(page, "Open it again").click();
  await expect(at(page, "idea")).toBeVisible();
});

test("a reached project is kept as a plan, and a new one starts from it with new words", async ({ page }) => {
  await open(page, GALA);
  await button(page, "I got the big Result").click();
  await button(page, "Keep going").click();
  await button(page, "Keep this plan").click();
  await button(page, "Use it again").click();
  await expect(page).not.toHaveURL(/launch$/);
  await expect(at(page, "result")).toBeFocused();
  await page.keyboard.type("Raise $200,000 for kids this fall");
  await expect(keys(page)).toHaveCount(3);
  await page.reload();
  await expect(at(page, "result")).toHaveValue("Raise $200,000 for kids this fall");
  const data = await saved(page);
  const fresh = partOf(data, data.projects[0].id);
  expect(fresh.every((block) => !block.achievedOn && block.actions.every((action) => action.status === "open"))).toBe(true);
  expect(data.plans[0].name).toBe("Raise $100,000 for kids at our spring event");
});

test("a plan can be looked at, renamed, used and deleted", async ({ page }) => {
  await open(page, GALA);
  await button(page, "More for this project").click();
  await pick(page, /Keep it as a plan/);
  await button(page, "Back to Projects").click();
  const name = "Raise $100,000 for kids at our spring event";
  await button(page, `More for ${name}`).click();
  await pick(page, "Rename");
  await expect(field(page, "Name of this plan")).toBeFocused();
  await field(page, "Name of this plan").fill("A big evening for a good cause");
  await button(page, "Close").click();
  await page.reload();
  await button(page, "More for A big evening for a good cause").click();
  await pick(page, "Delete");
  await expect(page.getByRole("heading", { name: "Plans that worked" })).toBeHidden();
  await undo(page);
  await button(page, "Use A big evening for a good cause again").click();
  await expect(at(page, "result")).toHaveValue("A big evening for a good cause");
  // Back on the list, everything is calm again
  await button(page, "Back to Projects").click();
  await expect(button(page, "Start a project")).toBeVisible();
  await button(page, /^A big evening for a good cause.*Results?$/).last().click();
  await button(page, "Start a project with this").click();
  await expect(at(page, "result")).toBeFocused();
  await button(page, "Back to Projects").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Start a project").click();
  await field(page, /What do I really want/).fill("Learn to sail");
  await page.keyboard.press("Enter");
  await expect(at(page, "why")).toBeFocused();
  await button(page, "Back to Projects").click();
  await expect(button(page, "Start a project")).toBeVisible();
});

test("deleting a project leaves its Results, and Undo brings it back", async ({ page }) => {
  await open(page, GALA);
  await button(page, "More for this project").click();
  await pick(page, /^Delete the project/);
  await expect(page).toHaveURL(/\/projects$/);
  let now = await saved(page);
  expect(now.projects.some((one) => one.id === "launch")).toBe(false);
  expect(now.blocks.find((block) => block.result === VENUE)!.projectId).toBeNull();
  await undo(page);
  await expect(page.getByText("Raise $100,000 for kids at our spring event")).toBeVisible();
  await page.goto(GALA);
  await button(page, "More for this project").click();
  await pick(page, "Delete it with its Results");
  now = await saved(page);
  expect(now.blocks.some((block) => block.result === VENUE)).toBe(false);
});

test("by when and the part of life change on the light", async ({ page }) => {
  await open(page, GALA);
  await button(page, /^By .+\. Change$/).click();
  await pick(page, /In 90 days/);
  expect((await saved(page)).projects.find((one) => one.id === "launch")!.by).toBe(addDays(today(), 90));
  await button(page, /^By .+\. Change$/).click();
  await pick(page, "No date");
  await expect(button(page, "By when?")).toBeVisible();
  await button(page, "By when?").click();
  await pick(page, "Choose a day");
  await expect(page.getByRole("grid").or(page.getByRole("dialog")).first()).toBeVisible();
});

test("the main path works with the keyboard alone", async ({ page }) => {
  await open(page, "/projects", "empty");
  const reach = async (name: string | RegExp) => {
    for (let i = 0; i < 60; i++) {
      const found = button(page, name);
      if ((await found.count()) && (await found.first().evaluate((el) => el === document.activeElement))) return;
      await page.keyboard.press("Tab");
    }
    throw new Error(`Tab never got to ${name}`);
  };
  const write = async (text: string) => {
    await page.keyboard.type(text);
    await page.keyboard.press("Enter");
  };
  await field(page, /What do I really want/).focus();
  await write("Create the wedding of a lifetime");
  await expect(at(page, "why")).toBeFocused();
  await write("A remarkable start to our marriage");
  for (const text of THOUGHTS) await write(text);
  await page.keyboard.press("Shift+Tab");
  await reach("Gather these");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-settling]")).toHaveCount(0);
  const ask = field(page, /^What do I want from these/);
  await expect(ask).toHaveCount(2);
  for (let i = 0; i < 40 && !(await ask.first().evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await write("Everyone eats well");
  await write("We're all at the table");
  await expect(ask).toBeFocused();
  await write("Getting there is easy");
  await write("Nobody starts the day lost");
  // The cursor lands on the Result it just made
  await expect(keys(page).filter({ hasText: "Getting there is easy" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(button(page, "Make Getting there is easy a must")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(button(page, "A must: Getting there is easy. Make it optional")).toBeFocused();
  await reach("I got the big Result");
  await page.keyboard.press("Enter");
  await expect(button(page, "Keep going")).toBeFocused();
  await page.keyboard.press("Enter");
  await reach("Keep this plan");
  await page.keyboard.press("Enter");
  await expect(button(page, "Use it again")).toBeVisible();
});

test("very long words, a full project and a full list fit at every size", async ({ page }) => {
  const long = "I want to build a place where people who've never felt at home anywhere can walk in, sit down with strangers, and leave knowing somebody by name";
  const word = "Supercalifragilisticexpialidocious".repeat(4);
  const data = sampleData();
  data.projects.push(newProject({ id: "long", categoryId: "craft", result: long, purpose: `${long} ${word}`, by: addDays(today(), 400) }), ...Array.from({ length: 9 }, (_, i) => newProject({ id: `p${i}`, result: i % 2 ? word : long })));
  data.blocks.push(...Array.from({ length: 15 }, (_, i) => newBlock({ projectId: "long", categoryId: "craft", result: i % 2 ? word : long, purpose: word, must: i < 2, actions: [newAction(word)] })), newBlock({ projectId: "long", resting: true, actions: [newAction(word), newAction(long)] }));
  await open(page, "/projects/long", data);
  await expect(keys(page)).toHaveCount(15);
  await fitsAcross(page);
  await page.goto("/projects");
  await fitsAcross(page);
});

test("with motion off, gathering and reaching still work", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/projects/wedding", withThoughts());
  await button(page, "Gather these").click();
  await expect(field(page, /^What do I want from these/)).toHaveCount(2);
  await field(page, /^What do I want from these/).first().click();
  await page.keyboard.type("Everyone eats well");
  await page.keyboard.press("Enter");
  await button(page, "That's a Result").click();
  await button(page, "I got the big Result").click();
  await button(page, "Keep going").click();
  await expect(page.getByText("You got this today.")).toBeVisible();
});

test("after the why, it asks once which part of life it's for, and one press answers", async ({ page }) => {
  const data = withThoughts();
  data.categories = [newCategory({ id: "family", name: "Family" }), newCategory({ id: "body", name: "Health", color: "teal" })];
  data.projects[0].purpose = "";
  await open(page, "/projects/wedding", data);
  const ask = page.getByText("Which part of life is this for?");
  await expect(ask).toBeHidden();
  await at(page, "why").click();
  await page.keyboard.type("A remarkable start");
  // Not while they're writing
  await expect(ask).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(ask).toBeVisible();
  const next = page.getByRole("region", { name: "Next" });
  await next.getByRole("button", { name: "Health" }).click();
  await expect(ask).toBeHidden();
  expect((await saved(page)).projects[0].categoryId).toBe("body");
  await undo(page);
  await expect(ask).toBeVisible();
  await next.getByRole("button", { name: "Not now" }).click();
  await page.reload();
  await expect(at(page, "why")).toHaveValue("A remarkable start");
  await expect(ask).toBeHidden();
});

test("without any parts of life yet, the common ones are offered", async ({ page }) => {
  await open(page, "/projects/wedding", withThoughts());
  await page.getByRole("region", { name: "Next" }).getByRole("button", { name: "Relationship" }).click();
  const data = await saved(page);
  expect(data.categories.find((one) => one.id === data.projects[0].categoryId)?.name).toBe("Relationship");
});

test("after gathering, the groups come first, and one of them waits for words", async ({ page }) => {
  await open(page, "/projects/wedding", withThoughts());
  await button(page, "Gather these").click();
  await expect(field(page, /^What do I want from these/)).toHaveCount(2);
  const places = await page.locator("[data-drop]").evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.drop));
  expect(places.at(-1)).toBe("loose");
  await expect(page.locator("[data-drop] h3 .animate-pulse")).toHaveCount(1);
  // From the loose ones, left is the last group and right the first
  await button(page, "Call Kathy. Change the words").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(`[data-drop="${places[1]}"]`).getByText("Call Kathy")).toBeVisible();
});

test("work that someone else has doesn't ask for time. It says who has it, and leads to the check-in.", async ({ page }) => {
  const data = withThoughts([]);
  data.seen.push("part-wedding");
  data.people = [{ id: "ana", name: "Ana" }];
  const mine = newAction("Taste the cake", { must: true, minutes: 30 });
  const hers = newAction("Order the flowers", { must: true, minutes: 90, status: "leveraged" });
  data.blocks = [newBlock({ id: "k0", projectId: "wedding", result: "Everyone eats well", purpose: "We're all at the table.", actions: [mine, hers] })];
  data.handoffs = [{ id: "h", personId: "ana", blockId: "k0", actionId: hers.id, why: "", due: null, checkIns: [{ id: "c", day: addDays(today(), 1), done: false }], status: "agreed", createdOn: today() }];
  await open(page, "/projects/wedding", data);
  const next = page.getByRole("region", { name: "Next" });
  // Only the half hour that's still theirs, not Ana's hour and a half
  await expect(next).toContainText("It needs time.");
  await expect(next.getByRole("button", { name: /, 30m$/ })).toBeVisible();

  data.blocks[0].actions[0].status = "done";
  await page.evaluate((text) => localStorage.setItem("rpm-data", text), JSON.stringify(data));
  await page.reload();
  await expect(next).toContainText("What's left is with Ana. Check in tomorrow.");
  await expect(button(page, "With Ana")).toBeVisible();
  await expect(button(page, "No time yet: Everyone eats well. Give it time")).toBeHidden();
  await next.getByRole("button", { name: "See how it's going" }).click();
  await expect(page.getByRole("dialog")).toContainText("Order the flowers");
});

test("a kept plan can be copied as plain words", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const data = withThoughts([]);
  data.plans = [{ id: "plan", name: "The perfect dinner", purpose: "Everybody stays longer.", categoryId: "", createdOn: today(), results: [{ result: "The food is easy", purpose: "I'm at the table too.", must: true, actions: [{ text: "Ask Luis to bring dessert", must: false, minutes: 0 }] }] }];
  await open(page, "/projects", data);
  await button(page, "More for The perfect dinner").click();
  await pick(page, /^Copy this plan/);
  await expect(page.getByText("Copied. Paste it wherever you like.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("The perfect dinner\nWhy: Everybody stays longer.\n\n1. The food is easy (a must)\n   Why: I'm at the table too.\n   - Ask Luis to bring dessert");
});
