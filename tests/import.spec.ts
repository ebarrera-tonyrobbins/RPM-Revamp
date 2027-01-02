import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { emptyData, newBlock, newCategory } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";
import { addDays, today } from "@/lib/dates";
import { bringIn, exportAll, exportReadable, isTrouble, readText, sortOut, usualChoices } from "@/lib/transfer";
import { aSmallFile, tenYears } from "./files/import/make";
import { fitsAcross, open, saved } from "./helpers";

const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first().click();
const sample = (name: string) => readFileSync(`tests/files/import/${name}`, "utf8");
const title = (page: Page, text: string | RegExp) => expect(page.getByRole("heading", { name: text }).first()).toBeVisible();
/** Chooses a file the way a person does, with the words given here in it */
async function choose(page: Page, content: unknown, name = "my-plans.json") {
  const text = typeof content === "string" ? content : JSON.stringify(content);
  await page.getByLabel("Choose your file").setInputFiles({ name, mimeType: "text/plain", buffer: Buffer.from(text) });
}
const own = (): Data => ({ ...emptyData(), welcomed: true });
/** A file brought into some data without the page, the usual way */
function into(data: Data, content: unknown, change: Partial<ReturnType<typeof usualChoices>> = {}) {
  const found = readText(typeof content === "string" ? content : JSON.stringify(content));
  if (isTrouble(found)) throw new Error(found.title);
  const sorted = sortOut(data, found);
  return { sorted, ...bringIn(sorted, { ...usualChoices(sorted), ...change }, "my-plans.json") };
}

test("from the first visit: choose, look, bring in, and on to the week", async ({ page }) => {
  await open(page, "/import", emptyData());
  await press(page, "Back to the start");
  await expect(page).toHaveURL(/\/welcome\?path=rpm/);

  await page.goto("/import");
  await choose(page, aSmallFile());
  await title(page, /^Your plans, back to/);
  await expect(page.getByRole("heading", { name: "The Studio" })).toBeVisible();
  await expect(page.getByText("Find a room with good light and no neighbors")).toBeVisible();
  // Nothing is added by looking
  expect((await saved(page)).categories).toHaveLength(0);

  await press(page, "Bring in my plans");
  await title(page, "Your plans are here, Maya.");
  const data = await saved(page);
  expect(data.welcomed).toBe(true);
  expect(data.vision).toContain("full of music");
  expect(data.blocks.filter((one) => !one.resting && !one.achievedOn).map((one) => one.result)).toContain("Sort out the papers in the blue box");
  expect(data.blocks.filter((one) => one.resting).map((one) => one.result).sort()).toEqual(["Run the lake loop without stopping", "Theo loves reading"]);
  expect(data.wins.map((one) => one.text)).toContain("A spring concert nobody forgets");
  expect(data.handoffs).toHaveLength(1);
  await press(page, "Plan my week");
  await expect(page).toHaveURL(/\/week\/plan/);
});

test("nothing is scheduled without a yes, and nothing comes in late", async ({ page }) => {
  const quiet = into(own(), aSmallFile()).data;
  expect(quiet.slots).toHaveLength(0);
  expect(Object.keys(quiet.weeks)).toHaveLength(0);
  expect(Object.keys(quiet.days)).toHaveLength(0);
  expect(quiet.blocks.filter((one) => one.by && one.by < today())).toHaveLength(0);

  await open(page, "/import", own());
  await choose(page, aSmallFile());
  const times = page.getByRole("switch", { name: "Put them on my calendar" });
  await expect(times).not.toBeChecked();
  await times.click();
  await expect(page.getByText("They go on your calendar.")).toBeVisible();
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  const { slots } = await saved(page);
  expect(slots.map((one) => one.day).sort()).toEqual([addDays(today(), 2), addDays(today(), 5)]);
});

test("Undo gives back the preview and leaves nothing behind", async ({ page }) => {
  await open(page, "/import", own());
  await choose(page, aSmallFile());
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  await press(page, "Undo");
  await title(page, /^Your plans, back to/);
  const data = await saved(page);
  expect([data.categories, data.blocks, data.wins, data.imports].map((one) => one.length)).toEqual([0, 0, 0, 0]);
});

test("rename, join and leave out, and a reload keeps those choices", async ({ page }) => {
  const mine = own();
  mine.categories = [newCategory({ id: "mine", name: "Health", color: "teal", vision: "My own words" })];
  await open(page, "/import", mine);
  await choose(page, aSmallFile());

  const name = page.getByRole("textbox", { name: "Name of Mother of the Year" });
  await name.fill("The best mom in town");
  await name.press("Enter");
  await press(page, "More for Body of an Athlete");
  await page.getByRole("menuitem", { name: "Join with another one" }).click();
  await page.getByRole("menuitem", { name: "Health" }).or(page.getByRole("menuitemradio", { name: "Health" })).or(page.getByRole("menuitemcheckbox", { name: "Health" })).first().click();
  await expect(page.getByText("Body of an Athlete becomes part of it.")).toBeVisible();
  await press(page, "More for The Studio");
  await page.getByRole("menuitem", { name: /^Leave it out/ }).click();
  await expect(page.getByText("The Studio stays in your file, with everything in it.")).toBeVisible();

  await page.waitForTimeout(400);
  await page.reload();
  await expect(name).toHaveValue("The best mom in town");
  await expect(page.getByText("The Studio stays in your file, with everything in it.")).toBeVisible();
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  const data = await saved(page);
  const names = data.categories.map((one) => one.name);
  expect(names).toContain("The best mom in town");
  expect(names).not.toContain("The Studio");
  expect(names).not.toContain("Body of an Athlete");
  expect(data.categories.find((one) => one.id === "mine")?.vision).toBe("My own words");
  expect(data.blocks.find((one) => one.result === "Feel light and strong again")?.categoryId).toBe("mine");
  expect(data.blocks.some((one) => one.result.startsWith("Find a room"))).toBe(false);
});

test("one Result can stay in the file or wait", async ({ page }) => {
  await open(page, "/import", own());
  await choose(page, aSmallFile());
  await press(page, /^Mother of the Year: 1 Result/);
  await press(page, /^Where “A Saturday the kids talk about all week” goes/);
  await page.getByText("Stays in your file", { exact: true }).last().click();
  await press(page, /^Where “Theo loves reading” goes/);
  await page.getByText("Ready to choose", { exact: true }).last().click();
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  const { blocks } = await saved(page);
  expect(blocks.some((one) => one.result.startsWith("A Saturday"))).toBe(false);
  expect(blocks.find((one) => one.result === "Theo loves reading")?.resting).toBe(false);
});

test("the same file twice adds nothing", async ({ page }) => {
  const first = into(own(), aSmallFile()).data;
  await open(page, "/import", first);
  await choose(page, aSmallFile());
  await title(page, "Everything in this file is already here.");
  await expect(page.getByRole("button", { name: "Go to This Week" })).toBeVisible();
  const again = into(first, aSmallFile());
  expect([again.record.count, again.sum.updated]).toEqual([0, 0]);
  expect(again.data.imports).toHaveLength(1);
});

test("what changed is shown, and when both sides changed theirs stays until they choose", async ({ page }) => {
  const first = into(own(), aSmallFile()).data;
  const mine = first.blocks.find((one) => one.result.startsWith("Find a room"))!;
  mine.purpose = "So nobody has to whisper.";
  const later = aSmallFile();
  later.blocks[0].purpose = "It has to feel like home.";
  later.blocks[2].result = "Feel light, strong and rested";
  await open(page, "/import", first);
  await choose(page, later);
  await title(page, "Different here and in the file");
  const which = (name: RegExp) => page.getByRole("radiogroup", { name });
  await expect(which(/Find a room/).getByRole("radio", { name: "Keep mine" })).toBeChecked();
  await expect(which(/Feel light/).getByRole("radio", { name: "Use the file's" })).toBeChecked();
  await press(page, "Bring in what's new");
  await expect(page.getByText("Your plans are in")).toBeVisible();
  const { blocks } = await saved(page);
  expect(blocks.find((one) => one.id === mine.id)?.purpose).toBe("So nobody has to whisper.");
  expect(blocks.some((one) => one.result === "Feel light, strong and rested")).toBe(true);
  expect(blocks).toHaveLength(first.blocks.length);
});

test("taking it out later keeps what they worked on, and can be undone", async ({ page }) => {
  const data = into(own(), aSmallFile()).data;
  data.blocks.find((one) => one.result.startsWith("A Saturday"))!.purpose = "My own reason now";
  data.blocks.push(newBlock({ id: "mine", result: "My own", categoryId: data.categories[1].id }));
  await open(page, "/import", data);
  await title(page, "Brought in before");
  await press(page, /^Take out my-plans.json/);
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("A Saturday the kids talk about all week")).toBeVisible();
  await dialog.getByRole("button", { name: "Take them out" }).click();
  await expect(page.getByText(/things taken out/)).toBeVisible();
  const left = await saved(page);
  expect(left.blocks.map((one) => one.result).sort()).toEqual(["A Saturday the kids talk about all week", "My own"]);
  expect(left.categories.map((one) => one.name).sort()).toEqual(["Body of an Athlete", "Mother of the Year"]);
  expect([left.wins.length, left.imports.length, left.vision]).toEqual([0, 0, ""]);
  await press(page, "Undo");
  await expect.poll(async () => (await saved(page)).blocks.length).toBe(data.blocks.length);
});

test("taking it out with everything leaves only what was theirs", async ({ page }) => {
  const data = into(own(), aSmallFile()).data;
  data.blocks[0].purpose = "Changed";
  await open(page, "/import", data);
  await press(page, /^Take out my-plans.json/);
  await page.getByRole("dialog").getByText(/^Take (these|it) out too$/).click();
  await page.getByRole("dialog").getByRole("button", { name: "Take them out" }).click();
  await expect.poll(async () => (await saved(page)).blocks.length).toBe(0);
  expect((await saved(page)).categories).toHaveLength(0);
});

test("the invented plans make room", async ({ page }) => {
  await open(page, "/import");
  await choose(page, aSmallFile());
  await expect(page.getByText("The invented plans go away when yours come in.")).toBeVisible();
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  const data = await saved(page);
  expect(data.sample).toBe(false);
  expect(data.categories.map((one) => one.name).sort()).toEqual(["Body of an Athlete", "Mother of the Year", "Not sorted yet", "Old Band Days", "The Studio"]);
});

test("a table from a spreadsheet, with accents, other letters and semicolons", async ({ page }) => {
  await open(page, "/import", own());
  await choose(page, sample("actions.csv"), "actions.csv");
  await expect(page.getByText("让每个孩子找到自己的声音")).toBeVisible();
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  const { blocks, categories } = await saved(page);
  expect(categories.map((one) => one.name)).toEqual(["Mère de l'année", "工作室"]);
  const saturday = blocks.find((one) => one.result.startsWith("Un samedi"))!;
  expect(saturday.actions.map((one) => [one.text, one.must, one.minutes, one.status])).toEqual([
    ["Préparer des crêpes avec Théo", true, 45, "open"],
    ["Trouver le cerf-volant", false, 15, "done"],
    ["Appeler Zoë", false, 10, "open"],
  ]);
  expect(blocks.find((one) => one !== saturday)!.actions[0]).toMatchObject({ text: "练习合唱 🎵", minutes: 90, must: true });
});

test("a table with one line for each block", () => {
  const { data } = into(own(), sample("blocks.csv"));
  const saturday = data.blocks.find((one) => one.result.startsWith("A Saturday"))!;
  expect(saturday.actions.map((one) => [one.text, one.must, one.minutes])).toEqual([
    ["Let Theo choose the breakfast", true, 30],
    ["Find the big kite", false, 15],
  ]);
  expect(data.blocks.some((one) => one.result === 'Feel "light" and strong again')).toBe(true);
  expect(data.projects.map((one) => one.result)).toEqual(["Open the second room"]);
  expect(data.wins).toMatchObject([{ text: "A spring concert nobody forgets", day: "2026-04-18" }]);
});

test("a broken table brings what it can and names the rest", async ({ page }) => {
  await open(page, "/import", own());
  await choose(page, sample("broken.csv"), "broken.csv");
  await title(page, "What we couldn't read");
  await expect(page.getByText("It's empty: no Result, no purpose and no actions.")).toBeVisible();
  await expect(page.getByText("“31/31/2026” isn't a date we can read, so it came without one.")).toBeVisible();
  await expect(page.getByText("A quotation mark there never closes.")).toBeVisible();
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  expect((await saved(page)).blocks).toHaveLength(4);
});

const WRONG: [string, string | Buffer, string, string | RegExp][] = [
  ["empty.json", "", "This file is empty", /Make the file again/],
  ["blank.csv", "  \n ", "There's nothing in it", /Make it again/],
  ["half.json", JSON.stringify(aSmallFile()).slice(0, 900), "This file stops in the middle", /Download it again/],
  ["odd.json", '{"blocks": [}, {]}', "This file is damaged", /Make the file again/],
  ["recipes.json", '{"recipes": [{"name": "Soup"}]}', "There are no plans in it", /Choose the file/],
  ["newer.json", JSON.stringify({ ...aSmallFile(), version: 9 }), "This file is newer than this page", /Reload the page/],
  ["shopping.csv", "Milk,Eggs\n2,12", "We can't tell which part is the Result", /Add that line at the top/],
  ["plans.xlsx", "PK\u0003\u0004", "This is a spreadsheet file", /Save it as CSV/],
  ["plans.zip", "PK\u0003\u0004", "This file is packed", /open it first/],
  ["plans.pdf", "%PDF-1.7", "This is a PDF", /\.json or \.csv/],
  ["photo.png", Buffer.from([137, 80, 78, 71, 0, 1, 2, 3, 0, 9]), "This isn't a file with plans", /Choose the file/],
];
test("every wrong file says what it is and what to do next", async ({ page }) => {
  await open(page, "/import", own());
  for (const [name, content, says, next] of WRONG) {
    await page.getByLabel("Choose your file").setInputFiles({ name, mimeType: "application/octet-stream", buffer: Buffer.from(content) });
    const alert = page.getByRole("alert").filter({ hasText: says });
    await expect(alert, name).toBeVisible();
    await expect(alert).toContainText(next);
    await expect(page.getByRole("button", { name: "Choose another file" })).toBeEnabled();
  }
  // And the right one still works after that
  await choose(page, aSmallFile());
  await title(page, /^Your plans, back to/);
});

test("paste, with the keyboard alone", async ({ page }) => {
  await open(page, "/import", own());
  const other = page.getByRole("button", { name: "Paste text instead" });
  await other.focus();
  await page.keyboard.press("Enter");
  const box = page.getByRole("textbox", { name: "Paste what's in your file" });
  await expect(box).toBeFocused();
  await page.keyboard.insertText("just some words");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert").filter({ hasText: "We can't tell which part is the Result" })).toBeVisible();
  // What they pasted is still there to fix
  await expect(box).toHaveValue("just some words");
  await box.fill("Category,Result\nThe Studio,Find a quiet room");
  await box.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Find a quiet room")).toBeVisible();
  // The next thing to do is one Tab away
  await expect(page.getByRole("heading", { name: "These are your plans." })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Plan my week" })).toBeFocused();
  await page.goto("/import");
  await expect(box).toBeHidden();
});

test("drop a file anywhere", async ({ page }) => {
  await open(page, "/import", own());
  const files = await page.evaluateHandle((text) => {
    const data = new DataTransfer();
    data.items.add(new File([text], "dropped.json", { type: "application/json" }));
    return data;
  }, JSON.stringify(aSmallFile()));
  await page.dispatchEvent("main", "dragover", { dataTransfer: files });
  await title(page, "Let go, and we'll look inside.");
  await page.dispatchEvent("main", "drop", { dataTransfer: files });
  await expect(page.getByText("dropped.json")).toBeVisible();
});

test("ten years come in fast and are really saved", async ({ page }) => {
  await open(page, "/import", own());
  const began = Date.now();
  await choose(page, tenYears());
  await title(page, /^Your plans, back to/);
  expect(Date.now() - began).toBeLessThan(6000);
  await press(page, "Bring in my plans");
  await title(page, "Your plans are here.");
  await page.reload();
  await title(page, "Your plans are here.");
  const data = await saved(page);
  expect(data.wins.length).toBeGreaterThan(4000);
  expect(data.blocks.filter((one) => !one.resting)).toHaveLength(12);
});

test("when the browser has no room for it, it says so and brings the newest", async ({ page }) => {
  await open(page, "/import", own());
  // Most of the space is already taken
  await page.evaluate(() => localStorage.setItem("something-else", "x".repeat(4_300_000)));
  await choose(page, tenYears());
  await expect(page.getByText("Your browser doesn't have room for all of it.", { exact: false })).toBeVisible();
  await press(page, "Bring in my plans");
  await title(page, "Your plans are here.");
  await page.reload();
  const { wins } = await saved(page);
  expect(wins.length).toBeGreaterThan(100);
  expect(wins.length).toBeLessThan(1000);
  expect(wins.every((one) => one.day >= addDays(today(), -366))).toBe(true);
});

test("everything saved here comes back exactly as it was", async ({ page }) => {
  const mine: Data = { ...sampleData(), sample: false };
  mine.settings.photo = "data:image/png;base64,iVBORw0KGgo=";
  Object.assign(mine.handoffs[0], { message: "Ana,\ncould you?", thanks: "Thank you, Ana.", keepsTime: true });
  mine.handoffs.push({ ...mine.handoffs[0], id: "whole", blockId: "john", actionId: null, keepsTime: undefined, freed: [{ id: "was", kind: "block", blockId: "john", title: "", day: today(), start: 1080, length: 90 }] });
  delete mine.handoffs.at(-1)!.keepsTime;
  Object.assign(mine.categories[0].oneYear[0], { from: addDays(today(), -40), became: { kind: "project", id: mine.projects[0].id } });
  Object.assign(mine.categories[0].ninetyDays[0], { from: addDays(today(), -60), gotOn: today() });
  mine.projects[0].resting = true;
  const file = exportAll(mine);
  expect(file).toMatchObject({ name: `rpm-plans-${today()}.json`, type: "application/json" });
  // The lines inside a category get new ids. Everything else is the same, letter by letter.
  const plain = (data: Data) => ({ ...data, imports: null, lastSeen: null, knowsRpm: null, categories: data.categories.map((one) => JSON.parse(JSON.stringify(one, (key, value) => (Array.isArray(value) ? value.map((item) => ({ ...item, id: undefined })) : value)))) });
  const back = into(own(), file.text).data;
  expect(plain(back)).toEqual(plain(mine));
  // And a second time around
  expect(plain(into(own(), exportAll(back).text).data)).toEqual(plain(mine));

  await open(page, "/import", own());
  await choose(page, file.text, file.name);
  await title(page, /^Everything you saved on/);
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  expect(plain(await saved(page))).toEqual(plain(mine));
});

test("the page to read has their words in it, and nothing that could run", () => {
  const mine = sampleData();
  mine.blocks[0].purpose = "<script>alert(1)</script> & more";
  const { text, type, name } = exportReadable(mine);
  expect([type, name]).toEqual(["text/html", `rpm-plans-${today()}.html`]);
  for (const one of mine.categories) expect(text).toContain(one.name.replace(/&/g, "&amp;").replace(/'/g, "&#39;").split("&")[0]);
  expect(text).not.toContain("<script>alert");
  expect(text).toContain("&lt;script&gt;");
});

test("the examples in the format's own page can be read", () => {
  const page = readFileSync("docs/import-format.md", "utf8");
  const example = (kind: string) => [...page.matchAll(new RegExp(`\`\`\`${kind}\n([\\s\\S]*?)\`\`\``, "g"))].map((one) => one[1]);
  const full = into(own(), example("json")[0]);
  expect(full.sorted.found.unread.concat(full.sorted.found.notes)).toEqual([]);
  expect([full.data.blocks.length, full.data.projects.length, full.data.people.length, full.data.handoffs.length, full.data.thoughts.length, full.data.wins.length]).toEqual([1, 1, 1, 1, 1, 1]);
  const [cell, lines] = example("csv").map((text) => into(own(), text).data.blocks.map((one) => [one.result, one.actions.map((action) => [action.text, action.must, action.minutes, action.status])]));
  expect(cell).toEqual(lines);
  expect(cell[0][1]).toHaveLength(2);
});

test("it fits at every width, also with very long words", async ({ page }) => {
  const long = aSmallFile();
  long.categories[0].name = "Keeper of every birthday, school play and late-night talk in this loud and lovely house";
  long.categories[1].name = "Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen";
  long.blocks[1].result = "A".repeat(160);
  long.people = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, name: i % 9 ? `Person ${i}` : "Maximiliana Featherstonehaugh-Montgomery the Third" }));
  await open(page, "/import", own());
  await fitsAcross(page);
  await choose(page, long);
  await title(page, /^Your plans, back to/);
  await fitsAcross(page);
  await press(page, "Bring in my plans");
  await title(page, /^Your plans are here/);
  await fitsAcross(page);
});
