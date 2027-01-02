import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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
