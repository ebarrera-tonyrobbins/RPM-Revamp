import { expect, test } from "@playwright/test";
import { newBlock, newAction, newThought } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { captureThing, find, makeFinder } from "@/screens/search/find";
import { whenOf } from "@/screens/search/find/days";
import { makeIndex, search, typos } from "@/screens/search/find/match";
import { addDays, format, fromDay, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

/* ---- Finding, without a screen ---- */
test.describe("finding", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "No screen involved, once is enough"));
  const titles = (text: string, entries: string[]) => search(makeIndex(entries.map((title, i) => ({ id: `${i}`, title }))), text).map((one) => one.entry.title);

  test("forgives accents, capitals, apostrophes and word order", () => {
    const list = ["Book the Café José for Zoë's birthday", "Call the plumber"];
    expect(titles("cafe jose", list)).toEqual([list[0]]);
    expect(titles("ZOES café", list)).toEqual([list[0]]);
    expect(titles("birthday book", list)).toEqual([list[0]]);
  });
  test("finds while a word is half typed, and every word has to fit", () => {
    expect(titles("plu", ["Call the plumber", "Plan"])).toEqual(["Call the plumber"]);
    expect(titles("call dentist", ["Call the plumber"])).toEqual([]);
  });
  test("forgives small typos, but only when nothing fits as it is", () => {
    expect(titles("plumebr", ["Call the plumber"])).toEqual(["Call the plumber"]);
    expect(titles("anniversery", ["Our anniversary dinner"])).toEqual(["Our anniversary dinner"]);
    expect(titles("form", ["Fill in the form", "Visit the farm"])).toEqual(["Fill in the form"]);
    expect(titles("cat", ["Bat"])).toEqual([]);
    expect(typos("recieve", "receive")).toBe(1);
  });
  test("a name counts more than a why", () => {
    const index = makeIndex([
      { id: "why", title: "Sell the boat", why: "More time for music" },
      { id: "name", title: "Play music every day" },
    ]);
    expect(search(index, "music").map((one) => one.entry.id)).toEqual(["name", "why"]);
  });
  test("words in other alphabets work too", () => expect(titles("море", ["Поехать на море", "Call"])).toEqual(["Поехать на море"]));

  const now = "2027-01-02"; // a Saturday
  const days = (text: string) => whenOf(text, now).map((when) => `${when.span} ${when.day}`);
  test("understands days the way people say them", () => {
    expect(days("today")).toEqual(["day 2027-01-02"]);
    expect(days("tomorrow")).toEqual(["day 2027-01-03"]);
    expect(days("tuesday")).toEqual(["day 2027-01-05"]);
    expect(days("next tuesday")).toEqual(["day 2027-01-05"]);
    expect(days("last friday")).toEqual(["day 2026-12-25", "day 2027-01-01"]);
    expect(days("March 3")).toEqual(["day 2027-03-03", "day 2026-03-03"]);
    expect(days("3rd of march 2027")).toEqual(["day 2027-03-03"]);
    expect(days("3 mar")[0]).toBe("day 2027-03-03");
    expect(days("3/3")[0]).toBe("day 2027-03-03");
    expect(days("dec 30")[0]).toBe("day 2026-12-30");
    expect(days("2027-02-14")).toEqual(["day 2027-02-14"]);
    expect(days("in 3 days")).toEqual(["day 2027-01-05"]);
    expect(days("in two weeks")).toEqual(["day 2027-01-16"]);
    expect(days("next week")).toEqual(["week 2027-01-04"]);
    expect(days("march")).toEqual(["month 2027-03-01"]);
  });
  test("other words aren't days", () => {
    for (const text of ["", "feb 30", "marathon", "call mom", "5", "next", "monkey business", "in", "a day at the beach"]) expect(days(text), text).toEqual([]);
  });
  test("next Friday, said on a Monday, offers both", () => {
    expect(whenOf("next friday", "2027-01-04").map((when) => when.day)).toEqual(["2027-01-15", "2027-01-08"]);
  });

  const at = makeFinder(sampleData(), today());
  const first = (text: string) => find(at, text)[0];
  test("finds every kind of thing", () => {
    expect(first("connect kids")).toMatchObject({ kind: "Result", line: expect.stringContaining("made for") });
    expect(first("made for")).toMatchObject({ act: { do: "result", id: "kids" } });
    expect(first("pancakes")).toMatchObject({ kind: "Action", act: { do: "result", id: "kids" } });
    expect(first("raise 100,000")).toMatchObject({ kind: "Project" });
    expect(first("raise 100000")).toMatchObject({ kind: "Project" });
    expect(first("soulmate").kind).toMatch(/Part of life|Role/);
    expect(first("memory maker")).toMatchObject({ kind: "Role" });
    expect(first("andre")).toMatchObject({ kind: "Person" });
    expect(find(at, "ana").map((one) => one.kind)).toEqual(expect.arrayContaining(["Person", "With others"]));
  });
  test("answers questions, and does things", () => {
    expect(first("what is a result")).toMatchObject({ kind: "Learn RPM", act: { path: "/learn/result" } });
    expect(first("how do I delegate").act).toEqual({ do: "go", path: "/learn/leverage" });
    expect(first("what is block time").act).toEqual({ do: "go", path: "/learn/block-time" });
    expect(first("plan my week").act).toEqual({ do: "go", path: "/week/plan" });
    expect(first("close the day").act).toEqual({ do: "close" });
    expect(first("dark mode").act).toEqual({ do: "theme", to: "dark" });
    expect(first("capture buy milk").act).toEqual({ do: "capture", text: "buy milk" });
  });
  test("a day shows what's on it", () => {
    const soon = first("today");
    expect(soon.title).toContain(format(today(), { weekday: "long" }));
    expect(soon.line).toContain("Connect with my kids");
  });
  test("odd words never break it", () => {
    for (const text of ["(", "[a-z", "\\", "   ", "“”", "%", "a", "the the", "🙂", "x".repeat(4000)]) expect(Array.isArray(find(at, text))).toBe(true);
    expect(captureThing("  hi ").act).toEqual({ do: "capture", text: "hi" });
  });
  test("stays quick with thousands of things", () => {
    const data = sampleData();
    const words = "garden client report summer budget school music doctor travel kitchen letter coach market dinner winter".split(" ");
    const some = (i: number) => `${words[i % 15]} ${words[(i * 7) % 13]} ${words[(i * 3) % 11]} x${i.toString(36)}`;
    for (let i = 0; i < 1500; i++) data.blocks.push(newBlock({ result: some(i), purpose: some(i + 3), actions: [newAction(some(i + 1)), newAction(some(i + 2)), newAction(some(i + 5))] }));
    for (let i = 0; i < 3000; i++) data.thoughts.push(newThought(some(i)));
    const start = performance.now();
    const finder = makeFinder(data, today());
    const made = performance.now();
    for (const text of ["g", "garden", "garden client", "gardne cliemt", "zzzzzzzz"]) find(finder, text);
    const done = performance.now();
    expect(made - start).toBeLessThan(1000);
    expect((done - made) / 5).toBeLessThan(120);
    console.log(`index ${Math.round(made - start)}ms, search ${Math.round((done - made) / 5)}ms`);
  });
});

/* ---- On the screen ---- */
const field = "Search your plans, or ask how something works";

test("opens with the keyboard, finds while typing, and opens the Result itself", async ({ page }) => {
  await open(page, "/today");
  await page.keyboard.press("/");
  await expect(page.getByLabel(field)).toBeFocused();
  // Something useful is there before typing
  await expect(page.getByRole("group", { name: "This week's top Results" }).getByRole("option").first()).toContainText("Connect with my kids");
  await page.keyboard.type("major prog");
  await expect(page.getByRole("option").first()).toContainText("Make major progress");
  await expect(page.getByRole("option").first()).toContainText("more patience");
  await fitsAcross(page);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: /Make major progress/ })).toBeVisible();
  await expect(page.getByLabel(field)).toHaveCount(0);
});

test("arrows move, Escape closes, and the words are still there next time", async ({ page }) => {
  await open(page, "/week");
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("kids");
  await expect(page.getByRole("option").nth(1)).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("option").last()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel(field)).toHaveCount(0);
  await page.keyboard.press("/");
  await expect(page.getByLabel(field)).toHaveValue("kids");
  await page.keyboard.type("venue");
  await expect(page.getByLabel(field)).toHaveValue("venue");
});

test("goes to a day, and to a thing in its place", async ({ page }) => {
  await open(page, "/today");
  await page.keyboard.press("/");
  await page.keyboard.type("in 3 days");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/today\\?day=${addDays(today(), 3)}`));
  await expect(page.getByRole("heading", { level: 1 }).filter({ visible: true })).toContainText(fromDay(addDays(today(), 3)).toLocaleDateString("en-US", { weekday: "long" }));
  await page.keyboard.press("/");
  await page.keyboard.type("memory maker");
  await expect(page.getByRole("option").first()).toContainText("Memory maker");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/life\/family/);
  await expect(page.locator("li:focus, button:focus").filter({ visible: true })).toBeVisible();
  // It's at hand next time
  await page.keyboard.press("/");
  await expect(page.getByRole("group", { name: "Opened lately" })).toContainText("Memory maker");
});

test("everything opens in its own place, and the eye lands on it", async ({ page }) => {
  const data = sampleData();
  data.thoughts.push(newThought("Learn to juggle", { resting: true }));
  data.plans.push({ id: "p", name: "The offsite everyone loved", purpose: "", categoryId: "team", results: [{ result: "A place by the sea", purpose: "", must: true, actions: [] }], createdOn: today() });
  await open(page, "/journal", data);
  const spot = (words: string) => page.locator(":focus").filter({ hasText: words }).or(page.locator(`:focus[aria-label*="${words}"]`)).first();
  const to = async (typed: string, url: RegExp, words: string) => {
    await page.keyboard.press("/");
    await page.keyboard.type(typed);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(url);
    await expect(spot(words)).toBeInViewport();
  };
  await to("leadership course", /\/journal\?day=/, "Finished the leadership course");
  await to("garage", /\/week$/, "Clean out the garage");
  await to("juggle", /\/week$/, "Learn to juggle");
  await to("chapter a night", /\/today\?day=/, "Read one chapter a night");
  await to("offsite", /\/projects$/, "The offsite everyone loved");
  await to("dana", /\/leverage$/, "Dana");
  await to("harbor", /\/week\/calendar\?view=day/, "Visit the Harbor Room");
});

test("nothing found: it says so, keeps the words, and can undo", async ({ page }) => {
  await open(page, "/today");
  await page.keyboard.press("/");
  await page.keyboard.type("xylophone lessons for Zed");
  await expect(page.getByText("Nothing with those words yet.").filter({ visible: true }).first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Kept for this week")).toBeVisible();
  expect((await saved(page)).thoughts.some((one) => one.text === "xylophone lessons for Zed")).toBe(true);
  await page.reload();
  expect((await saved(page)).thoughts.some((one) => one.text === "xylophone lessons for Zed")).toBe(true);
  await page.keyboard.press("/");
  await page.keyboard.type("capture feed the cat");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Undo" }).click();
  expect((await saved(page)).thoughts.some((one) => one.text === "feed the cat")).toBe(false);
});

test("does things: dark mode, and closing the day", async ({ page }) => {
  await open(page, "/today");
  await page.keyboard.press("/");
  await page.keyboard.type("dark");
  await page.getByRole("option", { name: /Use dark mode/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.keyboard.press("/");
  await page.keyboard.type("close day");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("the magnifier opens it, and an empty start has places to go", async ({ page }) => {
  await open(page, "/week", "empty");
  await page.getByRole("button", { name: "Search" }).filter({ visible: true }).click();
  await expect(page.getByRole("option", { name: /Learn RPM/ })).toBeVisible();
  await fitsAcross(page);
});
