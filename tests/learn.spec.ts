import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { TIPS, type TipId } from "@/lib/learn/tips";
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
