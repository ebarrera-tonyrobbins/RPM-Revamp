import { expect, test, type Page } from "@playwright/test";
import { addDays, today } from "@/lib/dates";
import { sampleData } from "@/lib/data/sample";
import { fitsAcross, open, saved } from "./helpers";
import { manyHands } from "./many-hands";

const press = (page: Page, name: RegExp | string) => page.getByRole("button", { name }).first().click();
const sheet = (page: Page) => page.getByRole("dialog").last();
const action = async (page: Page, blockId: string, id: string) => (await saved(page)).blocks.find((one) => one.id === blockId)?.actions.find((one) => one.id === id)?.status;
const handAction = async (page: Page) => {
  await open(page, "/learn?result=john");
  await press(page, /^More for Cook/);
  await page.getByRole("menuitem", { name: /Hand it to someone/ }).click();
};

test("an action is handed over with its why and check-ins, and the message can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await handAction(page);
  const dialog = sheet(page);
  await expect(dialog.getByText("Nothing gets sent. Next, you get a message to copy.")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Hand it over" })).toBeDisabled();
  await dialog.getByRole("button", { name: "Dana" }).click();
  const why = dialog.getByRole("textbox", { name: "Why does it matter?" });
  await expect(why).toHaveValue("He's been carrying a lot. I want him to know I see it.");
  await why.fill("You make the one he grew up with.");
  // A second day to check in
  await dialog.getByRole("button", { name: "Another day" }).click();
  await page.getByRole("menuitem", { name: /In a week/ }).click();
  await dialog.getByRole("button", { name: "Hand it to Dana" }).click();
  await expect.poll(() => action(page, "john", "chicken")).toBe("leveraged");
  const made = (await saved(page)).handoffs.find((one) => one.actionId === "chicken")!;
  expect(made).toMatchObject({ personId: "dana", why: "You make the one he grew up with.", status: "asked" });
  expect(made.checkIns.map((check) => check.day))// It's for tonight, so checking in later than today would be too late
    .toEqual([today(), addDays(today(), 7)]);

  const message = dialog.getByRole("textbox", { name: "Your message to Dana" });
  await expect(message).toHaveValue(/This is what I'm after: Make John feel special tonight\.[\s\S]*You make the one he grew up with\.[\s\S]*Cook his favorite chicken dish/);
  await message.fill("Dana, would you cook for John tonight?");
  await dialog.getByRole("button", { name: "Copy the message" }).click();
  await expect(page.getByText("Copied. Now send it to Dana yourself.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Dana, would you cook for John tonight?");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Asking Dana" })).toBeVisible();
});

test("a whole Result goes to someone new, by keyboard", async ({ page }) => {
  const data = sampleData();
  data.people = [];
  data.handoffs = [];
  data.blocks.find((one) => one.id === "sales")!.actions.forEach((one) => (one.status = "open"));
  await open(page, "/leverage", data);
  const start = page.getByRole("button", { name: "Hand something over" });
  await start.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "Lock in a venue we're proud of" }).press("ArrowRight");
  await page.getByRole("menuitem", { name: "The whole Result" }).press("Enter");
  await expect(page.getByRole("textbox", { name: "Someone new" })).toBeFocused();
  await page.keyboard.type("Rosa");
  await page.keyboard.press("Enter");
  const give = page.getByRole("button", { name: "Hand it to Rosa" });
  await expect(give).toBeEnabled();
  await give.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Your message to Rosa" })).toHaveValue(/Lock in a venue we're proud of[\s\S]*- Visit the two finalists/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Lock in a venue we're proud of" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Asking Rosa")).toBeVisible();
  await press(page, "They said yes");
  await expect(page.getByText(/^With Rosa\. Next check-in/)).toBeVisible();
});

test("the focus goes back to where the sheet was opened from, also over a Result", async ({ page }) => {
  await open(page, "/learn?result=sales");
  const from = page.getByRole("button", { name: "With Ana" });
  await from.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Send the updated proposal, with Ana" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(from).toBeFocused();
});

test("another day to check in, from the calendar", async ({ page }) => {
  await open(page, "/learn?result=sales");
  await press(page, "With Ana");
  const word = sheet(page).getByRole("button", { name: "Another day" });
  await word.click();
  await page.getByRole("menuitem", { name: /^Another day/ }).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(word).toBeFocused();
  expect((await saved(page)).handoffs[0].checkIns.map((check) => check.day)).toEqual([today(), addDays(today(), 7)]);
});

test("what's being filled in survives closing and a reload", async ({ page }) => {
  await handAction(page);
  await sheet(page).getByRole("button", { name: "Andre" }).click();
  await page.getByRole("textbox", { name: "Why does it matter?" }).fill("Half a why");
  await page.reload();
  await press(page, /^More for Cook/);
  await page.getByRole("menuitem", { name: /Hand it to someone/ }).click();
  await expect(page.getByRole("textbox", { name: "Why does it matter?" })).toHaveValue("Half a why");
  await expect(sheet(page).getByRole("button", { name: "Andre", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("undoing a hand-off brings back everything that was filled in", async ({ page }) => {
  await handAction(page);
  await sheet(page).getByRole("button", { name: "Andre" }).click();
  await page.getByRole("textbox", { name: "Why does it matter?" }).fill("You cook better than I do.");
  await press(page, "Hand it to Andre");
  await expect(page.getByRole("textbox", { name: "Your message to Andre" })).toBeVisible();
  await press(page, "Undo");
  await expect(page.getByRole("textbox", { name: "Why does it matter?" })).toHaveValue("You cook better than I do.");
  await expect(page.getByRole("button", { name: "Hand it to Andre" })).toBeEnabled();
  await expect.poll(() => action(page, "john", "chicken")).toBe("open");
});

test("someone can finish before the day to check in", async ({ page }) => {
  const data = sampleData();
  data.handoffs[0].checkIns[0].day = addDays(today(), 4);
  await open(page, "/leverage", data);
  await press(page, "Check in now");
  await press(page, "Done");
  await expect.poll(() => action(page, "sales", "proposal")).toBe("done");
});

test("a check-in that goes well is one tap, and Undo takes it back", async ({ page }) => {
  await open(page, "/leverage");
  await expect(page.getByText("Ask Ana: “Do you have everything you need?”")).toBeVisible();
  await press(page, "Going well");
  await expect(page.getByText("Ask Ana:")).toBeHidden();
  expect((await saved(page)).handoffs[0].checkIns[0].done).toBe(true);
  await press(page, "Undo");
  await expect(page.getByText("Ask Ana:")).toBeVisible();
});

test("needs me: what they need goes into the plan, and there's a check-in tomorrow", async ({ page }) => {
  await open(page, "/leverage");
  await press(page, "Needs me");
  const field = page.getByRole("textbox", { name: "What does Ana need from you?" });
  await expect(field).toBeFocused();
  await field.fill("The final numbers");
  await page.reload();
  await expect(field).toHaveValue("The final numbers");
  await page.keyboard.press("Enter");
  const data = await saved(page);
  expect(data.blocks.find((one) => one.id === "sales")!.actions.at(-1)!.text).toBe("For Ana: The final numbers");
  expect(data.handoffs[0].checkIns.filter((check) => !check.done).map((check) => check.day)).toEqual([addDays(today(), 1)]);
  await expect(page.getByText("With Ana. Next check-in tomorrow")).toBeVisible();
});

test("done: the action is done, and the person is thanked", async ({ page }) => {
  await open(page, "/leverage");
  await press(page, "Done");
  await expect(page.getByText("Ana did it").first()).toBeVisible();
  await expect.poll(() => action(page, "sales", "proposal")).toBe("done");
  await press(page, "Thank Ana");
  await expect(page.getByRole("textbox", { name: "Tell Ana what it meant" })).toHaveValue(/thank you[\s\S]*It lets the team walk into the pitch feeling ready\./);
  await press(page, "It isn't done yet");
  await expect.poll(() => action(page, "sales", "proposal")).toBe("leveraged");
  expect((await saved(page)).handoffs).toHaveLength(1);
});

test("a whole Result that came back is only reached when its owner says so", async ({ page }) => {
  const data = sampleData();
  data.handoffs = [{ id: "w", personId: "dana", blockId: "venue", actionId: null, why: "You have an eye for rooms.", due: null, checkIns: [{ id: "x", day: addDays(today(), -2), done: false }], status: "agreed", createdOn: today() }];
  await open(page, "/leverage", data);
  await press(page, "Done");
  expect((await saved(page)).blocks.find((one) => one.id === "venue")!.achievedOn).toBeNull();
  await press(page, "I got this Result");
  await expect(page.getByRole("dialog", { name: "You got your Result" })).toBeVisible();
  expect((await saved(page)).blocks.find((one) => one.id === "venue")!.achievedOn).toBe(today());
});

test("taking it back opens the action again, and Undo gives it back", async ({ page }) => {
  await open(page, "/learn?result=sales");
  await press(page, "With Ana");
  await press(page, "Take it back");
  await expect.poll(() => action(page, "sales", "proposal")).toBe("open");
  expect((await saved(page)).handoffs).toHaveLength(0);
  await press(page, "Undo");
  await expect.poll(() => action(page, "sales", "proposal")).toBe("leveraged");
  expect((await saved(page)).handoffs).toHaveLength(1);
});

test("a hand-off can change: who, why and when", async ({ page }) => {
  await open(page, "/learn?result=sales");
  await press(page, "With Ana");
  await page.getByRole("textbox", { name: /^Why it matters/ }).fill("You know this client best.");
  await press(page, "With Ana. Change");
  await page.getByRole("menuitemradio", { name: "Dana" }).click();
  await press(page, "Don't check in today");
  await expect(page.getByRole("textbox", { name: "Your message to Dana" })).toHaveValue(/Hi Dana,[\s\S]*You know this client best\./);
  await page.reload();
  expect((await saved(page)).handoffs[0]).toMatchObject({ personId: "dana", why: "You know this client best.", checkIns: [] });
});

test("people are renamed, and removed only when nothing is with them", async ({ page }) => {
  await open(page, "/leverage");
  await press(page, "Ana. Rename");
  await expect(page.getByRole("menuitem", { name: "Remove" })).toHaveCount(0);
  await page.getByRole("menuitem", { name: "Rename" }).click();
  await page.getByRole("textbox", { name: "Name" }).fill("Ana María");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Check in with Ana María")).toBeVisible();
  await press(page, "Dana. Rename or remove");
  await page.getByRole("menuitem", { name: "Remove" }).click();
  await expect.poll(async () => (await saved(page)).people.map((one) => one.name)).toEqual(["Ana María", "Andre"]);
  await press(page, "Undo");
  await expect(page.getByRole("button", { name: "Dana. Rename or remove" })).toBeVisible();
});

test("eight people with forty things, and a day that passed is neutral", async ({ page }) => {
  await open(page, "/leverage", manyHands());
  await expect(page.getByText("Check in when you can").first()).toBeVisible();
  await expect(page.getByText(/overdue|late/i)).toHaveCount(0);
  await press(page, "More check-ins");
  await press(page, "Check in with Dana about Call the first five donors");
  await expect(page.getByRole("heading", { name: "Call the first five donors" })).toBeVisible();
  await expect(page.getByText(/^Ask Dana:/)).toBeVisible();
  await fitsAcross(page);
});

test("nothing sticks out of the sheet, however long the words", async ({ page }) => {
  const data = sampleData();
  data.people[0].name = "Anastasia Wolfeschlegelsteinhausenbergerdorff";
  data.handoffs[0].why = "It matters. ".repeat(60);
  data.blocks.find((one) => one.id === "sales")!.actions.find((one) => one.id === "proposal")!.text = "Supercalifragilistic".repeat(8);
  await open(page, "/leverage", data);
  await fitsAcross(page);
  await page.goto("/learn?result=sales");
  await press(page, /^With Anastasia/);
  for (const width of [768, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const out = await sheet(page).evaluate((el) => [...el.querySelectorAll(".overflow-y-auto")].map((one) => one.scrollWidth - one.clientWidth));
    expect(Math.max(...out)).toBeLessThanOrEqual(0);
  }
});

test("a message in someone's own words is still there tomorrow", async ({ page }) => {
  await open(page, "/learn?result=sales");
  await press(page, "With Ana");
  const message = page.getByRole("textbox", { name: "Your message to Ana" });
  await message.fill("Ana, could you look at this one?");
  await page.evaluate(() => sessionStorage.setItem("seeded", "yes"));
  expect((await saved(page)).handoffs[0].message).toBe("Ana, could you look at this one?");
  await press(page, "Start over");
  await expect(message).toHaveValue(/^Hi Ana,/);
});

test("a whole Result with someone else stops asking for this person's time, and comes back whole", async ({ page }) => {
  const data = sampleData();
  data.handoffs = [];
  const time = data.slots.filter((slot) => slot.blockId === "john" && slot.kind === "block");
  expect(time.length).toBeGreaterThan(0);
  await open(page, "/learn?result=john", data);
  await page.getByRole("button", { name: "More for this Result" }).click();
  await page.getByRole("menuitem", { name: /Hand/ }).first().click();
  await sheet(page).getByRole("button", { name: "Dana" }).click();
  await press(page, "Hand it to Dana");
  await press(page, "Free that time");
  await expect.poll(async () => (await saved(page)).slots.some((slot) => slot.blockId === "john" && slot.kind === "block")).toBe(false);
  await page.goto("/week");
  await expect(page.getByText("Asking Dana").first()).toBeVisible();
  await page.goto("/leverage");
  await press(page, /^Open$/);
  await press(page, "Take it back");
  await expect.poll(async () => (await saved(page)).slots.filter((slot) => slot.blockId === "john" && slot.kind === "block").length).toBe(time.length);
});

test("Today leads to a check-in, and not to work someone else has", async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${today()}T12:00:00`));
  const data = sampleData();
  data.handoffs = [{ id: "h", personId: "dana", blockId: "john", actionId: null, why: "", due: null, checkIns: [], status: "agreed", createdOn: today() }];
  data.days[today()] = { ...data.days[today()], blockIds: ["john"] };
  data.slots = data.slots.filter((slot) => slot.blockId === "john");
  await open(page, "/today", data);
  await expect(page.getByText("With Dana").first()).toBeVisible();
  await expect(page.getByText(/You, as/)).toHaveCount(0);
  await expect(page.getByText(/Musts take/)).toHaveCount(0);
  await press(page, "Check in");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("part of it came back: that's done, and what's left is still with them", async ({ page }) => {
  await open(page, "/leverage");
  await press(page, "Part of it");
  await page.getByRole("textbox", { name: "What's left with Ana?" }).fill("The price page");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "The price page" })).toBeVisible();
  const after = await saved(page);
  const actions = after.blocks.find((one) => one.id === "sales")!.actions;
  expect(actions.find((one) => one.id === "proposal")!.status).toBe("done");
  expect(actions.find((one) => one.text === "The price page")).toMatchObject({ status: "leveraged" });
  await press(page, "Undo");
  await expect(page.getByRole("heading", { name: "Send the updated proposal" })).toBeVisible();
});

test("nobody is asked to check in on a Result that's set aside", async ({ page }) => {
  const data = sampleData();
  data.blocks.find((one) => one.id === "sales")!.resting = true;
  await open(page, "/leverage", data);
  await expect(page.getByText(/^Ask Ana/)).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Set aside" })).toBeVisible();
});
