import { expect, test, type Page } from "@playwright/test";
import { emptyData, item, newCategory, newProject } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { addDays, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

const field = (page: Page, name: string | RegExp) => page.getByRole("textbox", { name, exact: typeof name === "string" });
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const part = (page: Page, name: string) => page.getByRole("heading", { level: 3 }).getByRole("button", { name, exact: true });
const choose = async (page: Page, menu: string | RegExp, name: string | RegExp) => {
  await button(page, menu).click();
  await page.getByRole("menuitem", { name }).or(page.getByRole("menuitemradio", { name })).first().click();
};
const names = async (page: Page, area = "Personal") => (await saved(page)).categories.filter((one) => one.area === area && !one.archived).map((one) => one.name);
const category = async (page: Page, id: string) => (await saved(page)).categories.find((one) => one.id === id)!;

test("a vision and a purpose are written right there, and stay after a reload", async ({ page }) => {
  await open(page, "/life", "empty");
  await button(page, /^Start with “A life where”/).click();
  await expect(field(page, "Vision")).toBeFocused();
  await page.keyboard.type("nobody rushes");
  await page.keyboard.press("Enter");
  await expect(field(page, "Purpose")).toBeFocused();
  await page.keyboard.type("Because time is all we have");
  await page.keyboard.press("Enter");
  await page.reload();
  await expect(field(page, "Vision")).toHaveValue("A life where nobody rushes");
  await expect(field(page, "Purpose")).toHaveValue("Because time is all we have");
  await expect(button(page, /^Start with/)).toBeHidden();
});

test("the first words alone aren't kept as a vision", async ({ page }) => {
  await open(page, "/life", "empty");
  await button(page, /^Start with/).click();
  await field(page, "Vision").blur();
  await expect(field(page, "Vision")).toHaveValue("");
  await expect(button(page, /^Start with “A life where”/)).toBeVisible();
});

test("parts of life are added from nothing, one after the other by keyboard", async ({ page }) => {
  await open(page, "/life", "empty");
  await button(page, "My own").first().click();
  const name = field(page, "Name of this part of life");
  await expect(name).toBeFocused();
  await page.keyboard.type("Garden");
  await page.keyboard.press("Enter");
  await expect(part(page, "Garden")).toBeVisible();
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("");
  await page.keyboard.type("Music");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(name).toBeHidden();
  await page.reload();
  await expect(part(page, "Music")).toBeVisible();
  expect(await names(page)).toEqual(["Garden", "Music"]);
  const [first, second] = (await saved(page)).categories;
  expect(first.color).not.toBe(second.color);
});

test("a common part starts with one tap, and gets a name with more life in it", async ({ page }) => {
  await open(page, "/life", "empty");
  await button(page, "Family").click();
  expect(await names(page)).toEqual(["Family"]);
  await expect(field(page, "Name of this part of life")).toBeFocused();
  await button(page, "Keeper of the Family Flame").click();
  await field(page, "Name of this part of life").press("Escape");
  await expect(part(page, "Keeper of the Family Flame")).toBeVisible();
  await button(page, "Add a part").click();
  await expect(button(page, "Health")).toBeVisible();
  await expect(button(page, "Family")).toBeHidden();
  await button(page, "Health").click();
  await field(page, "Name of this part of life").press("Escape");
  expect(await names(page)).toEqual(["Keeper of the Family Flame", "Health"]);
});

test("a part is renamed in its place, and an emptied name comes back", async ({ page }) => {
  await open(page, "/life");
  await choose(page, "More for Soulmate", "Rename");
  const name = field(page, "Name of this part of life");
  await expect(name).toBeFocused();
  await name.fill("");
  await name.press("Escape");
  await expect(part(page, "Soulmate")).toBeVisible();
  await choose(page, "More for Soulmate", "Rename");
  await name.fill("Best Friends for Life");
  await name.press("Enter");
  await expect(part(page, "Best Friends for Life")).toBeFocused();
});

test("a new name and color show everywhere", async ({ page }) => {
  await open(page, "/life/love");
  await field(page, "Name of this part of life").fill("Dance Partners");
  await choose(page, /^Color: Rose/, /^Sky/);
  await expect(button(page, "Color: Sky")).toBeVisible();
  await page.goto("/today?result=john");
  const label = page.getByRole("dialog").getByRole("button", { name: "Category: Dance Partners" });
  await expect(label).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveClass(/life-sky/);
});

test("roles, three to thrive and outcomes are filled in by keyboard", async ({ page }) => {
  await open(page, "/life/craft");
  await button(page, "Add a role").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.type("Guide");
  await page.keyboard.press("Enter");
  await expect(field(page, "Role 3")).toBeFocused();
  await page.keyboard.type("Builder");
  await page.keyboard.press("Enter");
  // An empty line steps back to the one before it
  await page.keyboard.press("Backspace");
  await expect(field(page, "Role 3")).toBeFocused();
  await expect(field(page, "Role 4")).toBeHidden();

  await button(page, /^Which three things/).focus();
  await page.keyboard.press("Enter");
  for (const focus of ["Practice", "Feedback", "Rest"]) {
    await page.keyboard.type(focus);
    await page.keyboard.press("Enter");
  }
  // Three, not more
  await expect(button(page, "Add a focus")).toBeHidden();
  await button(page, /^What am I committed to/).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.type("Teach my first class");
  await page.reload();
  const craft = await category(page, "craft");
  expect(craft.roles.map((one) => one.text)).toEqual(["Lifelong student", "Guide", "Builder"]);
  expect(craft.thrive.map((one) => one.text)).toEqual(["Practice", "Feedback", "Rest"]);
  expect(craft.oneYear.map((one) => one.text)).toEqual(["Teach my first class"]);
  await expect(field(page, "Outcome 1 in 90 days")).toHaveValue("Teach my first class");
});

test("an emptied line goes away, and Undo brings its words back", async ({ page }) => {
  await open(page, "/life/family");
  await field(page, "Role 2").fill("");
  await field(page, "Role 2").blur();
  await expect(field(page, "Role 2")).toBeHidden();
  await button(page, "Undo").click();
  await expect(field(page, "Role 2")).toHaveValue("Memory maker");
});

test("the three to thrive change order from their menu", async ({ page }) => {
  await open(page, "/life/family");
  await field(page, "Focus 3").focus();
  await choose(page, "More for Saturday adventures", "Move up");
  expect((await category(page, "family")).thrive.map((one) => one.text)).toEqual(["Dinner together, phones away", "Saturday adventures", "One-on-one time with each of them"]);
});

test("an outcome becomes a project, and then says so", async ({ page }) => {
  await open(page, "/life/family");
  await choose(page, /^More for Two family trips/, /^Turn into a project/);
  await expect(page).toHaveURL(/\/projects\/.+/);
  const made = (await saved(page)).projects.at(-1)!;
  expect(made).toMatchObject({ categoryId: "family", result: "Two family trips we'll talk about for years" });
  await page.goBack();
  await expect(button(page, "Now a project")).toBeVisible();
  await button(page, "Now a project").click();
  await expect(page).toHaveURL(new RegExp(`/projects/${made.id}`));
});

test("an outcome becomes a Result with its words, and Undo takes it back", async ({ page }) => {
  await open(page, "/life/family");
  await choose(page, /^More for A weekly date/, /^Turn into a Result/);
  const sheet = page.getByRole("dialog", { name: "A weekly date with each of the kids" });
  await expect(sheet).toBeVisible();
  await button(page, "Undo").click();
  await expect(sheet).toBeHidden();
  await expect(button(page, "Now a Result")).toBeHidden();
  expect((await saved(page)).blocks.some((one) => one.result.startsWith("A weekly date"))).toBe(false);
});

test("a part is put away with everything in it, and comes back", async ({ page }) => {
  const data = sampleData();
  data.blocks = data.blocks.filter((block) => block.categoryId !== "love");
  await open(page, "/life", data);
  await choose(page, "More for Soulmate", /^Put it away/);
  // Nothing is going on in it, so there's nothing to ask
  await expect(part(page, "Soulmate")).toBeHidden();
  await button(page, "Undo").click();
  await expect(part(page, "Soulmate")).toBeVisible();
  await choose(page, "More for Soulmate", /^Put it away/);
  await page.reload();
  await button(page, "Put away, 1").click();
  // It isn't empty, so it can't be deleted
  await expect(button(page, "Delete Soulmate")).toBeHidden();
  await button(page, "Bring back Soulmate").click();
  await expect(part(page, "Soulmate")).toBeVisible();
  expect(await category(page, "love")).toMatchObject({ archived: false, vision: "A marriage that keeps surprising us both." });
});

test("putting a part away asks about what's open in it, and all of it goes and comes back together", async ({ page }) => {
  const data = sampleData();
  data.projects.push(newProject({ id: "trip", categoryId: "love", result: "Two weeks in Portugal", purpose: "Just us." }));
  data.slots.push({ id: "s", kind: "block", blockId: "john", title: "", day: addDays(today(), 1), start: 600, length: 60 });
  await open(page, "/life", data);
  await choose(page, "More for Soulmate", /^Put it away/);
  const ask = page.getByRole("dialog", { name: "A Result and a project are still open here" });
  await expect(ask).toContainText("Two weeks in Portugal");
  // Closing it changes nothing
  await page.keyboard.press("Escape");
  await expect(part(page, "Soulmate")).toBeVisible();
  await choose(page, "More for Soulmate", /^Put it away/);
  await button(page, "Set aside too").click();
  await expect(part(page, "Soulmate")).toBeHidden();
  let now = await saved(page);
  expect(now.blocks.find((block) => block.id === "john")?.resting).toBe(true);
  expect(now.slots.filter((slot) => slot.blockId === "john" && (slot.day ?? "") > today())).toHaveLength(0);
  // One Undo brings everything back
  await button(page, "Undo").click();
  await expect(part(page, "Soulmate")).toBeVisible();
  now = await saved(page);
  expect(now.blocks.find((block) => block.id === "john")?.resting).toBe(false);
  expect(now.slots.some((slot) => slot.id === "s")).toBe(true);

  await choose(page, "More for Soulmate", /^Put it away/);
  await button(page, "Set aside too").click();
  await page.goto("/projects");
  await expect(page.getByText("Two weeks in Portugal")).toBeHidden();
  await button(page, "Set aside, 1").click();
  await expect(button(page, "Bring back Two weeks in Portugal")).toBeVisible();
  await page.goto("/life");
  await button(page, "Put away, 1").click();
  await button(page, "Bring back Soulmate").click();
  expect((await saved(page)).blocks.find((block) => block.id === "john")?.resting).toBe(false);
  await page.goto("/projects");
  await expect(page.getByText("Two weeks in Portugal").first()).toBeVisible();
  await expect(button(page, "Set aside, 1")).toBeHidden();
});

test("what's open can also stay in the plan when its part is put away", async ({ page }) => {
  await open(page, "/life/love");
  await choose(page, "More for Soulmate", /^Put it away/);
  await button(page, "Keep it open").click();
  await expect(page).toHaveURL(/\/life$/);
  const now = await saved(page);
  expect(now.categories.find((one) => one.id === "love")?.archived).toBe(true);
  expect(now.blocks.find((block) => block.id === "john")?.resting).toBe(false);
});

test("the question stays while a vision begins, with one way in at a time and a real one to read", async ({ page }) => {
  await open(page, "/life", "empty");
  const question = page.getByText("What do I ultimately want my life to look like?");
  await button(page, /^Start with/).click();
  // The very first letter counts
  await page.keyboard.type("nobody");
  await expect(question).toBeVisible();
  await expect(page.getByText(/How would you feel on an ordinary day/)).toBeVisible();
  await button(page, "Ask me something else").click();
  await expect(page.getByText(/Who would notice first/)).toBeVisible();
  await expect(page.getByText(/How would you feel/)).toBeHidden();
  await button(page, "Show me a real one").click();
  await expect(page.getByText(/I am a shining example of what’s possible/)).toBeVisible();
  // The cursor never left
  await expect(field(page, "Vision")).toBeFocused();
  await page.keyboard.type(" rushes");
  await expect(field(page, "Vision")).toHaveValue("A life where nobody rushes");
  await page.keyboard.press("Enter");
  await expect(question).toBeHidden();
  await page.keyboard.type("Because");
  await expect(page.getByText("Why does that matter? What will it give me?")).toBeVisible();
  await expect(field(page, "Purpose")).toHaveValue("Because");
});

test("the ways into a vision can be reached by keyboard, and stay out of the way with coaching off", async ({ page }) => {
  const data = { ...emptyData(), welcomed: true };
  data.categories = [newCategory({ id: "fam", name: "Family" })];
  await open(page, "/life/fam", data);
  await field(page, "Vision").focus();
  await page.keyboard.type("Us");
  await page.keyboard.press("Tab");
  await expect(button(page, "Ask me something else")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Who would notice first/)).toBeVisible();
  data.settings.coaching = "off";
  await page.evaluate((text) => localStorage.setItem("rpm-data", text), JSON.stringify(data));
  await page.reload();
  await field(page, "Vision").focus();
  await page.keyboard.type("Us");
  await expect(page.getByText("What do I ultimately want this to look like?")).toBeVisible();
  await expect(button(page, "Ask me something else")).toBeHidden();
});

test("a new part of life asks for its vision and purpose first, and the rest is one press away", async ({ page }) => {
  const data = { ...emptyData(), welcomed: true };
  data.categories = [newCategory({ id: "fam", name: "Family" })];
  await open(page, "/life/fam", data);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["What I'm after now"]);
  await button(page, /^Roles, resources and outcomes/).click();
  await button(page, "Who would I ideally like to be?").click();
  await page.keyboard.type("Memory maker");
  await field(page, "Role 1").blur();
  await button(page, /^Start with “I am”/).click();
  await page.keyboard.type("there when it counts");
  await page.keyboard.press("Enter");
  await page.keyboard.type("They grow up once");
  // Nothing moves while the light is being written on
  await expect(button(page, /^Roles, resources and outcomes/)).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(button(page, /^Roles, resources and outcomes/)).toBeHidden();
  await expect(page.getByRole("heading", { level: 2, name: "In 90 days" })).toBeVisible();
  await expect(field(page, /^Role/).first()).toHaveValue("Memory maker");
});

test("what's alive in a part comes right under its light", async ({ page }) => {
  await open(page, "/life/family");
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("What I'm after now");
});

test("a part with something in it can be deleted, and its Results go where they choose", async ({ page }) => {
  await open(page, "/life/love");
  await choose(page, "More for Soulmate", "Delete");
  const ask = page.getByRole("dialog", { name: "Where should its Results go?" });
  await ask.getByRole("button", { name: "World-Class Energy" }).click();
  await expect(page).toHaveURL(/\/life$/);
  await expect(part(page, "Soulmate")).toBeHidden();
  let now = await saved(page);
  expect(now.blocks.find((block) => block.id === "john")?.categoryId).toBe("body");
  expect(now.wins.filter((win) => win.categoryId === "love")).toHaveLength(0);
  await button(page, "Undo").click();
  await expect(part(page, "Soulmate")).toBeVisible();
  // Or what's open goes too, and what was lived stays
  const moments = now.wins.length;
  await choose(page, "More for Soulmate", "Delete");
  await ask.getByRole("button", { name: /^Delete what's open too/ }).click();
  now = await saved(page);
  expect(now.blocks.some((block) => block.id === "john")).toBe(false);
  expect(now.wins).toHaveLength(moments);
  await button(page, "Undo").click();
  await expect(part(page, "Soulmate")).toBeVisible();
  expect((await saved(page)).blocks.some((block) => block.id === "john")).toBe(true);
});

test("a part with nothing going on in it is deleted without a question, and that can be undone", async ({ page }) => {
  const data = sampleData();
  data.categories.push(newCategory({ id: "bare", name: "Sailing" }));
  await open(page, "/life", data);
  await choose(page, "More for Sailing", "Delete");
  await expect(part(page, "Sailing")).toBeHidden();
  await button(page, "Undo").click();
  await expect(part(page, "Sailing")).toBeVisible();
});

test("two parts of life become one, with both of their words", async ({ page }) => {
  await open(page, "/life");
  const before = await saved(page);
  const of = (id: string) => before.categories.find((one) => one.id === id)!;
  await button(page, "More for Soulmate").click();
  await page.getByRole("menuitem", { name: "Put together with" }).click();
  await page.getByRole("menuitem", { name: "Keeper of the Family Flame" }).click();
  await expect(part(page, "Soulmate")).toBeHidden();
  const one = await category(page, "family");
  expect(one.vision).toBe(`${of("family").vision} ${of("love").vision}`);
  expect(one.roles.map((role) => role.text)).toEqual([...of("family").roles, ...of("love").roles].map((role) => role.text));
  const now = await saved(page);
  expect(now.blocks.find((block) => block.id === "john")?.categoryId).toBe("family");
  expect([...now.blocks, ...now.projects, ...now.wins, ...now.thoughts, ...now.groups].some((each) => each.categoryId === "love")).toBe(false);
  await button(page, "Undo").click();
  await expect(part(page, "Soulmate")).toBeVisible();
  expect(await category(page, "family")).toEqual(of("family"));
});

test("two with the same name are fine, and can be put together", async ({ page }) => {
  const data = sampleData();
  data.categories.push(newCategory({ id: "two", name: "soulmate", vision: "More of us" }));
  await open(page, "/life", data);
  const offer = page.getByRole("group", { name: "Two called Soulmate" });
  await expect(offer).toHaveCount(1);
  await offer.getByRole("button", { name: "Put them together" }).click();
  await expect(offer).toHaveCount(0);
  expect((await category(page, "love")).vision).toContain("More of us");
  await button(page, "Undo").click();
  await offer.getByRole("button", { name: "Keep both" }).click();
  await page.reload();
  await expect(part(page, "soulmate")).toBeVisible();
  await expect(offer).toHaveCount(0);
});

test("an outcome still knows its project after its words change", async ({ page }) => {
  await open(page, "/life/family");
  await choose(page, "More for A weekly date with each of the kids", /^Turn into a project/);
  await expect(page).toHaveURL(/\/projects\/.+/);
  await page.goto("/life/family");
  await page.getByRole("textbox").and(page.locator(":text-is('A weekly date with each of the kids')")).fill("Time alone with each of them");
  await button(page, "Now a project").click();
  await expect(page).toHaveURL(/\/projects\/.+/);
});

test("an older outcome that became a project by its words remembers it from then on", async ({ page }) => {
  const data = sampleData();
  const family = data.categories.find((one) => one.id === "family")!;
  family.ninetyDays = [{ id: "o", text: "A weekly date" }];
  data.projects.push(newProject({ id: "dates", categoryId: "family", result: "A weekly date" }));
  await open(page, "/life/family", data);
  await expect(button(page, "Now a project")).toBeVisible();
  await page.getByRole("textbox").and(page.locator(":text-is('A weekly date')")).fill("Time alone");
  await expect(button(page, "Now a project")).toBeVisible();
  expect((await category(page, "family")).ninetyDays[0]).toMatchObject({ text: "Time alone", became: { kind: "project", id: "dates" } });
});

test("an outcome remembers its day, asks once its time has passed, and can be reached", async ({ page }) => {
  const data = sampleData();
  const family = data.categories.find((one) => one.id === "family")!;
  family.oneYear = [{ id: "trip", text: "A summer by the sea", from: addDays(today(), -40) }];
  family.ninetyDays = [
    { id: "a", text: "Dinner at six", from: addDays(today(), -120) },
    { id: "b", text: "A new tent", from: addDays(today(), -100) },
    { id: "old", text: "From before days were kept" },
  ];
  await open(page, "/life/family", data);
  await expect(page.getByText(/^Since /)).toHaveCount(2);
  const ask = page.getByRole("group", { name: /^Still what you want/ });
  // One question at a time
  await expect(ask).toHaveCount(1);
  await expect(ask).toContainText("Still what you want?");
  await ask.getByRole("button", { name: "Yes, still" }).click();
  expect((await category(page, "family")).ninetyDays[0].from).toBe(today());
  await expect(ask).toHaveAccessibleName("Still what you want? A new tent");
  await ask.getByRole("button", { name: "I got this" }).click();
  await expect(page.getByText("Got it today")).toBeVisible();
  const win = (await saved(page)).wins.find((one) => one.text === "A new tent");
  expect(win).toMatchObject({ kind: "win", categoryId: "family", day: today() });
  await button(page, "Undo").click();
  expect((await saved(page)).wins.some((one) => one.text === "A new tent")).toBe(false);
  await ask.getByRole("button", { name: "Let it go" }).click();
  await expect(ask).toHaveCount(0);

  // From the menu too, and back again
  await choose(page, "More for A summer by the sea", /^I got this/);
  await page.reload();
  await choose(page, "More for A summer by the sea", "Open it again");
  expect((await saved(page)).wins.some((one) => one.text === "A summer by the sea")).toBe(false);
});

test("wins on a part's page are the Journal's, and lead to their day", async ({ page }) => {
  const data = sampleData();
  const day = addDays(today(), -3);
  data.wins = [{ id: "w", day, kind: "moment", text: "We danced in the kitchen", categoryId: "love", blockId: null }];
  const john = data.blocks.find((block) => block.id === "john")!;
  john.achievedOn = addDays(today(), -2);
  await open(page, "/life/love", data);
  // A reached Result that has no win of its own is in the Journal, so it's here too
  await expect(button(page, new RegExp(`^${john.result.slice(0, 12)}`))).toBeVisible();
  await button(page, /^We danced in the kitchen/).click();
  await expect(page).toHaveURL(new RegExp(`/journal\\?day=${day}`));
});

test("an emptied name comes back on the part's own page too", async ({ page }) => {
  await open(page, "/life/love");
  const name = field(page, "Name of this part of life");
  await name.fill("Soul");
  await name.press("Enter");
  await name.fill("");
  expect((await category(page, "love")).name).toBe("Soul");
  await name.blur();
  await expect(name).toHaveValue("Soul");
  // Letter by letter, all of it comes back
  await name.focus();
  await page.keyboard.press("End");
  for (let i = 0; i < 4; i++) await page.keyboard.press("Backspace");
  await name.blur();
  await expect(name).toHaveValue("Soul");
  await page.reload();
  await expect(name).toHaveValue("Soul");
});

test("parts change order from the menu, with the arrow keys and by dragging", async ({ page }, info) => {
  await open(page, "/life");
  await choose(page, "More for Keeper of the Family Flame", "Move down");
  expect((await names(page)).slice(0, 2)).toEqual(["World-Class Energy", "Keeper of the Family Flame"]);
  await part(page, "Keeper of the Family Flame").focus();
  await page.keyboard.press("ArrowUp");
  await expect(part(page, "Keeper of the Family Flame")).toBeFocused();
  expect((await names(page))[0]).toBe("Keeper of the Family Flame");

  await part(page, "World-Class Energy").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !document.getAnimations().some((one) => one.id === "settle"));
  const from = (await part(page, "World-Class Energy").boundingBox())!;
  const to = (await part(page, "Keeper of the Family Flame").boundingBox())!;
  const a = { x: from.x + 30, y: from.y + 12 };
  const b = { x: to.x + 30, y: to.y + 12 };
  if (info.project.name === "desktop") {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 10 });
    await page.mouse.up();
  } else {
    const touch = await page.context().newCDPSession(page);
    const send = (type: "touchStart" | "touchMove" | "touchEnd", at?: { x: number; y: number }) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
    await send("touchStart", a);
    await page.waitForTimeout(350);
    for (let i = 1; i <= 10; i++) await send("touchMove", { x: a.x, y: a.y + ((b.y - a.y) * i) / 10 });
    await send("touchEnd");
  }
  await expect.poll(async () => (await names(page))[0]).toBe("World-Class Energy");
  // Letting go isn't a click
  await expect(page).toHaveURL(/\/life$/);
});

test("a part moves between personal and professional", async ({ page }) => {
  await open(page, "/life");
  await choose(page, "More for Financial Freedom", "Move to Professional");
  await expect(page.getByRole("region", { name: "Professional" }).getByRole("button", { name: "Financial Freedom", exact: true })).toBeVisible();
  expect(await names(page, "Professional")).toContain("Financial Freedom");
});

test("what lives in a part leads to its place", async ({ page }) => {
  await open(page, "/life/team");
  await button(page, /^Help my team close/).click();
  await expect(page.getByRole("dialog", { name: /^Help my team close/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await button(page, /^Raise \$100,000/).click();
  await expect(page).toHaveURL(/\/projects\/launch/);
  await page.goBack();
  await button(page, /^Andre closed his first/).click();
  await expect(page).toHaveURL(/\/journal/);
});

test("quiet parts say so once, and new ones never do", async ({ page }) => {
  const data = sampleData();
  data.categories.push(newCategory({ id: "new", name: "Sailing" }));
  await open(page, "/life", data);
  await expect(page.getByText("Nothing planned here lately")).toHaveCount(1);
  await page.goto("/life/new");
  await expect(page.getByText("Nothing planned here yet", { exact: false })).toBeVisible();
});

test("very long words and many of everything fit at every width", async ({ page }) => {
  const long = "Unbelievablyextraordinarilylongwordwithoutanyspaces";
  const data = sampleData();
  const family = data.categories[0];
  data.vision = family.vision = `${long} ${"and a life that keeps going ".repeat(14)}`;
  family.name = `${long}${long}`;
  family.roles = Array.from({ length: 12 }, (_, i) => item(i === 4 ? `${long}${long}` : `Role number ${i}`));
  family.oneYear = [item(`${long}${long}`)];
  await open(page, "/life", data);
  await fitsAcross(page);
  await page.goto("/life/family");
  await expect(field(page, "Role 12")).toBeVisible();
  await fitsAcross(page);
});

test("line breaks in a vision stay, and Shift and Enter makes one", async ({ page }) => {
  await open(page, "/life");
  const vision = page.getByRole("textbox", { name: "Vision" }).first();
  await vision.fill("We laugh every day.\n\nNobody is in a hurry.");
  await vision.press("End");
  await vision.press("Shift+Enter");
  await page.keyboard.type("And there's music.");
  await page.reload();
  await expect(vision).toHaveValue("We laugh every day.\n\nNobody is in a hurry.\nAnd there's music.");
});
