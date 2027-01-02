import { expect, test, type Page } from "@playwright/test";
import { item, newCategory } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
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
  await expect(field(page, "Outcome 1")).toHaveValue("Teach my first class");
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
  await open(page, "/life");
  await choose(page, "More for Soulmate", /^Put it away/);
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

test("only a part with nothing in it can be deleted, and that can be undone", async ({ page }) => {
  const data = sampleData();
  data.categories.push(newCategory({ id: "bare", name: "Sailing" }));
  await open(page, "/life", data);
  await button(page, "More for Soulmate").click();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeHidden();
  await page.keyboard.press("Escape");
  await choose(page, "More for Sailing", "Delete");
  await expect(part(page, "Sailing")).toBeHidden();
  await button(page, "Undo").click();
  await expect(part(page, "Sailing")).toBeVisible();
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
