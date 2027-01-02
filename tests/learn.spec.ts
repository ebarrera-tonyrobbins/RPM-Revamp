import { expect, test, type Page } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { sampleData } from "@/lib/data/sample";
import { TIPS, type TipId } from "@/lib/learn/tips";
import { fitsAcross, open, saved } from "./helpers";
import { findTopic, sourceOf, TOPICS, topicOfTip } from "@/lib/learn/topics";

/* ---- What it says, checked against the course ---- */
test.describe("the words", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "No screen involved, once is enough"));
  const COURSE = "course/transcripts/01-time-of-your-life";
  const two = (n: string) => n.padStart(2, "0");
  const fileOf = (track: string) => {
    const [day, number] = track.split(".");
    const folder = `${COURSE}/session-${two(day)}`;
    return existsSync(folder) ? readdirSync(folder).find((name) => name.startsWith(`${two(number)}-`)) && `${folder}/${readdirSync(folder).find((name) => name.startsWith(`${two(number)}-`))}` : undefined;
  };
  const WORKBOOK = "course/reading/time-of-your-life/workbook";
  const pages = readdirSync(WORKBOOK)
    .filter((name) => name.endsWith(".md"))
    .map((name) => readFileSync(`${WORKBOOK}/${name}`, "utf8"))
    .join("\n");

  test("every quote is word for word in the track it names", () => {
    for (const topic of TOPICS)
      if (topic.quote) {
        const body = readFileSync(fileOf(topic.quote.track)!, "utf8").split(/^---$/m).slice(1).join(" ").replace(/\s+/g, " ");
        expect(body, topic.id).toContain(topic.quote.words);
        expect(topic.tracks, topic.id).toContain(topic.quote.track);
      }
  });
  test("every track and workbook page exists", () => {
    for (const topic of TOPICS) {
      for (const track of topic.tracks) expect(fileOf(track), `${topic.id} ${track}`).toBeTruthy();
      for (const page of topic.pages ?? []) expect(pages, `${topic.id} p. ${page}`).toContain(`— p. ${page} —`);
    }
    for (const [id, tip] of Object.entries(TIPS))
      for (const [, day, tracks] of tip.source.matchAll(/Day (\d+) tracks? ([\d, and]+)/g)) for (const track of tracks.match(/\d+/g)!) expect(fileOf(`${day}.${track}`), `${id} ${day}.${track}`).toBeTruthy();
  });
  test("plain words: short, no em dashes, no shouting", () => {
    for (const topic of TOPICS) {
      const all = [topic.title, topic.answer, ...topic.text, topic.ours ?? ""].join(" ");
      expect(all, topic.id).not.toMatch(/[—–!]/);
      expect(all.split(/\s+/).length, topic.id).toBeLessThan(215);
    }
    for (const tip of Object.values(TIPS)) expect(tip.text.join(" ").split(/\s+/).length, tip.title).toBeLessThan(50);
  });
  test("every tip has a page that tells more", () => {
    for (const id of Object.keys(TIPS) as TipId[]) expect(topicOfTip(id), id).toBeTruthy();
    expect(new Set(TOPICS.map((topic) => topic.id)).size).toBe(TOPICS.length);
  });
  test("sources read like a sentence", () => {
    expect(sourceOf(findTopic("three-questions")!)).toBe("Time of Your Life, Day 1 tracks 8 and 10, and workbook pages 10 and 60");
    expect(sourceOf(findTopic("ahead")!)).toBe("Time of Your Life, Day 8 track 9");
  });
});

/* ---- On the screen ---- */
test("the three questions are answered in their own words, and every page opens", async ({ page }) => {
  await open(page, "/learn");
  const light = page.getByRole("region", { name: "Your own three answers" });
  await expect(light).toContainText("Connect with my kids and have fun with them");
  await expect(light).toContainText("This is what I'm made for");
  await fitsAcross(page);
  await page.getByRole("button", { name: /^Time for a Result/ }).click();
  await expect(page).toHaveURL(/\/learn\/block-time$/);
  await expect(page.getByRole("heading", { level: 1, name: "Time for a Result" })).toBeVisible();
  await expect(page.getByText("From Time of Your Life, Day 6 tracks 3, 4 and 9")).toBeVisible();
  await page.getByRole("button", { name: /^You don't have to do it all yourself/ }).click();
  await expect(page.getByRole("heading", { level: 1 }).filter({ visible: true })).toHaveText("You don't have to do it all yourself");
  await page.getByRole("button", { name: "Hand it over" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("every page shows an example and one thing to do, with and without plans", async ({ page }) => {
  for (const data of ["sample", "empty"] as const) {
    await open(page, "/learn/three-questions", data);
    for (const topic of TOPICS) {
      await page.goto(`/learn/${topic.id}`);
      await expect(page.getByRole("heading", { level: 1, name: topic.title })).toBeVisible();
      await expect(page.locator(".lit button")).toHaveCount(1);
      await fitsAcross(page);
    }
  }
  await page.goto("/learn/nothing-like-this");
  await expect(page.getByText("This page isn't here.")).toBeVisible();
});

test("a why can be written right on the page, and it stays", async ({ page }) => {
  await open(page, "/learn/purpose");
  const why = page.getByLabel("Purpose: why is it a must?");
  await why.fill("They are little for such a short time");
  await page.reload();
  await expect(why).toHaveValue("They are little for such a short time");
  expect((await saved(page)).blocks.find((block) => block.id === "kids")!.purpose).toBe("They are little for such a short time");
  await page.locator("h1").click();
  await why.fill("Changed my mind");
  await page.locator("h1").click();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(why).toHaveValue("They are little for such a short time");
});

test("the vision can start here too", async ({ page }) => {
  await open(page, "/learn/vision", "empty");
  await page.getByLabel("My vision").click();
  await page.keyboard.type("A loud, warm house");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Because mine was quiet");
  await expect(page.getByLabel("My purpose")).toHaveValue("Because mine was quiet");
  expect(await saved(page)).toMatchObject({ vision: "A loud, warm house", purpose: "Because mine was quiet" });
});

/* ---- Tours. They need <Tour/> in the frame. ---- */
const line = (page: Page) => page.getByRole("region", { name: /week the RPM way|3 to Thrive|to-do into a Result|Star the few/ }).getByRole("status");
const start = async (page: Page, name: RegExp) => {
  await page.goto("/learn");
  await page.getByRole("button", { name }).click();
};

test("tour: see your week, and give a Result time", async ({ page }) => {
  await open(page, "/learn");
  await start(page, /^See your week the RPM way/);
  await expect(line(page)).toContainText("Start here");
  await expect(page).toHaveURL(/\/week$/);
  await fitsAcross(page);
  await page.getByRole("button", { name: "Go on" }).click();
  await expect(line(page)).toContainText("says why");
  // A reload goes on where they were
  await page.reload();
  await expect(line(page)).toContainText("says why");
  await page.getByRole("button", { name: "Go on" }).click();
  await expect(line(page)).toContainText("waits here");
  await page.getByRole("button", { name: "Go on" }).click();
  await expect(line(page)).toContainText("when it happens");
  const before = (await saved(page)).slots.length;
  // On a keyboard the cursor is already on the free day
  await expect(page.locator("button:focus")).toHaveAccessibleName(/^Give \S+ time for/);
  await page.keyboard.press("Enter");
  await expect(line(page)).toContainText("belongs to the Result now");
  expect((await saved(page)).slots.length).toBe(before + 1);
  await page.getByRole("region", { name: /week the RPM way/ }).getByRole("button", { name: "Done" }).click();
  await expect(line(page)).toHaveCount(0);
  await page.reload();
  await expect(line(page)).toHaveCount(0);
});

test("tour: find your 3 to Thrive", async ({ page }) => {
  const data = sampleData();
  const [monday] = Object.keys(data.weeks);
  data.weeks[monday].thrive = [];
  await open(page, "/week?tour=thrive", data);
  await expect(line(page)).toContainText("If you only got three");
  await page.getByRole("button", { name: "Choose them" }).click();
  for (const name of ["Connect with my kids", "Make John feel special", "Get ten lead donors"]) await page.getByRole("button", { name: new RegExp(`^Choose ${name}`) }).click();
  await expect(line(page)).toContainText("Would you be happy with only these");
  await page.getByRole("button", { name: "These are the ones" }).click();
  await expect(line(page)).toContainText("Press Done");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(line(page)).toContainText("give one of them time");
  expect((await saved(page)).weeks[monday].thrive).toEqual(["kids", "john", "donors"]);
  await page.getByRole("button", { name: "Skip this" }).click();
  await expect(line(page)).toContainText("These lead your week now");
});

test("tour: turn a to-do into a Result", async ({ page }) => {
  await open(page, "/week?tour=result");
  await expect(line(page)).toContainText("Call Mom about her birthday");
  await page.getByRole("button", { name: "More for Call Mom about her birthday" }).click();
  await page.getByRole("menuitem", { name: "Turn into a Result" }).click();
  await expect(line(page)).toContainText("What do you want to have");
  await page.getByLabel("Result: what do I really want from this?").fill("Mom feels loved on her birthday");
  await page.getByLabel("Result: what do I really want from this?").press("Enter");
  await expect(line(page)).toContainText("One honest line");
  await page.keyboard.type("She did this for me forty times");
  await page.getByRole("button", { name: "That's why" }).click();
  await page.getByRole("button", { name: /^Add to (this|next) week$/ }).click();
  await expect(line(page)).toContainText("Now you have something you want");
  expect((await saved(page)).blocks.some((block) => block.result === "Mom feels loved on her birthday" && block.actions.some((action) => action.text === "Call Mom about her birthday"))).toBe(true);
});

test("tour: star the few that matter most", async ({ page }) => {
  await open(page, "/week?tour=musts");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(line(page)).toContainText("Read your why first");
  await page.getByRole("button", { name: "Go on" }).click();
  await expect(line(page)).toContainText("Give it a star");
  await page.locator("button:focus").press("Enter");
  await expect(line(page)).toContainText("what the musts take");
  await page.getByRole("button", { name: "Good to know" }).click();
  await expect(line(page)).toContainText("still moves you closer");
});

test("a tour never blocks: leave it, or go elsewhere and come back", async ({ page }) => {
  await open(page, "/week?tour=week");
  await expect(line(page)).toBeVisible();
  await page.locator("h1").click();
  await page.keyboard.press("Escape");
  await expect(line(page)).toHaveCount(0);

  await page.goto("/week?tour=week");
  await expect(line(page)).toContainText("Start here");
  await page.getByRole("button", { name: "My Life", exact: true }).filter({ visible: true }).or(page.getByRole("link", { name: "My Life", exact: true }).filter({ visible: true })).first().click();
  await expect(line(page)).toContainText("goes on at This Week");
  await page.getByRole("button", { name: "Take me there" }).click();
  await expect(line(page)).toContainText("Start here");
  await page.getByRole("button", { name: "Leave the tour" }).click();
  await expect(line(page)).toHaveCount(0);
});

test("a tour without anything to show says what's needed, and goes on once that's done", async ({ page }) => {
  await open(page, "/week?tour=result", "empty");
  await expect(line(page)).toContainText("Write a few things down first");
  await page.getByRole("button", { name: "Write them down" }).click();
  await page.keyboard.type("Fix the bike");
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(line(page)).toContainText("“Fix the bike” is something to do");
});

test("no tour starts by itself", async ({ page }) => {
  await open(page, "/week");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.waitForTimeout(800);
  await expect(line(page)).toHaveCount(0);
  await page.goto("/week?tour=no-such-thing");
  await page.waitForTimeout(500);
  await expect(line(page)).toHaveCount(0);
});

test("a tip leads on to its page in Learn RPM", async ({ page }) => {
  await open(page, "/learn?result=kids");
  await page.getByRole("button", { name: "About: A menu, not a list" }).last().click();
  await page.getByRole("button", { name: "Read more" }).click();
  await expect(page).toHaveURL(/\/learn\/[a-z-]+$/i);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
