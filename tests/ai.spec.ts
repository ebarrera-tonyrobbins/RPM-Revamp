import { expect, test } from "@playwright/test";
import { emptyData, newBlock, newThought } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";
import { pretendClaude, withAi } from "./pretend-claude";

const names = async (page: Parameters<typeof saved>[0]) => (await saved(page)).groups.map((group) => group.name);
const birthday = { name: "My sister's birthday", joins: null, category: 0, area: null, thoughts: [0, 6] };

test("nothing is sent until the person says yes, and no means no", async ({ page }) => {
  const asked = await pretendClaude(page, { groups: () => ({ groups: [birthday] }) });
  await open(page, "/week");
  await expect(page.getByRole("group", { name: "Help from AI" })).toBeVisible();
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect.poll(async () => (await names(page)).length).toBeGreaterThan(0);
  expect(asked).toEqual([]);
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "No thanks" }).click();
  await expect(page.getByRole("group", { name: "Help from AI" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Gather these" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Help from AI" })).toHaveCount(0);
  expect((await saved(page)).settings.ai).toBe(false);
});

test("without a key it isn't even offered", async ({ page }) => {
  const asked = await pretendClaude(page, {}, "noKey");
  await open(page, "/week", withAi());
  await expect(page.getByRole("button", { name: "Gather these" })).toBeVisible();
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect.poll(async () => (await names(page)).length).toBeGreaterThan(0);
  expect(asked).toEqual([]);
});

test("Claude gathers and names, and wrong numbers in its answer do no harm", async ({ page }) => {
  await pretendClaude(page, {
    groups: () => ({
      groups: [birthday, { name: "Again", joins: null, category: 99, area: null, thoughts: [0, 6, 400, -1] }, { name: "The house", joins: null, category: null, area: "Home", thoughts: [2, 5, 5] }, { name: "Alone", joins: null, category: null, area: null, thoughts: [3] }],
    }),
  });
  await open(page, "/week", "sample");
  await page.getByRole("button", { name: "Yes, help me" }).click();
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect(page.getByText("2 things stand out.")).toBeVisible();
  const data = await saved(page);
  expect(data.groups.map((group) => group.name)).toEqual(["My sister's birthday", "The house", "Everything else"]);
  expect(data.thoughts.filter((thought) => thought.groupId).length).toBe(7);
  await page.getByRole("button", { name: "About: How these were sorted" }).click();
  await expect(page.getByText("Claude, an AI, read your thoughts")).toBeVisible();
});

test("when Claude fails, or takes too long for someone, the simple rules do it", async ({ page }) => {
  let answer: "fail" | "never" = "fail";
  const asked = await pretendClaude(page, { groups: () => answer });
  await open(page, "/week", withAi());
  await page.getByRole("button", { name: "Gather these" }).click();
  await expect.poll(() => names(page)).toContain("Home");
  await page.getByRole("button", { name: "Undo" }).click();
  answer = "never";
  await page.getByRole("button", { name: "Gather these" }).click();
  await page.getByRole("button", { name: "Don't wait" }).click();
  await expect.poll(() => names(page)).toContain("Home");
  await expect(page.getByRole("button", { name: "Don't wait" })).toHaveCount(0);
  expect(asked.length).toBe(2);
});

test("a Result that's really a task gets a question, and words only when asked for", async ({ page }) => {
  const asked = await pretendClaude(page, {
    check: ({ result }) => (result.includes("Calm") ? { kind: "result", question: null } : { kind: "task", question: "What would a new kitchen light give you?" }),
    draft: ({ wants }) => ({ drafts: wants === "result" ? ["Calm, bright evenings in the kitchen", "As Tony Robbins says, light it up", "A kitchen we love to cook in"] : ["Because this is where we all end up at night."] }),
    why: () => ({ questions: ["Who sits in that kitchen with you?"] }),
    actions: () => ({ actions: [{ text: "Ask Dana who fixed hers", minutes: 10 }, { text: "Buy a warm bulb", minutes: 20 }] }),
  });
  const data = withAi();
  data.blocks.push(newBlock({ id: "light", result: "", actions: [], createdOn: today() }));
  await open(page, "/week?result=light", data);
  const sheet = page.getByRole("dialog");
  const result = sheet.getByRole("textbox", { name: /^Result/ });
  await result.fill("Get the kitchen light sorted");
  expect(asked).toEqual([]);
  await result.blur();
  await expect(sheet.getByText("What would a new kitchen light give you?")).toBeVisible();
  await sheet.getByRole("button", { name: "Show me a few ways to say it" }).click();
  await expect(sheet.getByText(/Tony/)).toHaveCount(0);
  expect((await saved(page)).blocks.find((block) => block.id === "light")?.result).toBe("Get the kitchen light sorted");
  await sheet.getByRole("button", { name: "Calm, bright evenings in the kitchen" }).click();
  await expect(result).toHaveValue("Calm, bright evenings in the kitchen");
  await expect(sheet.getByText("What would a new kitchen light give you?")).toHaveCount(0);

  await sheet.getByRole("button", { name: "Help me find it" }).click();
  await expect(sheet.getByText("Who is this for?")).toBeVisible();
  await sheet.getByRole("button", { name: "Ask me something else" }).click();
  await expect(sheet.getByText("Who sits in that kitchen with you?")).toBeVisible();
  await sheet.getByRole("button", { name: "Show me a few ways to say it" }).click();
  await fitsAcross(page);
  await sheet.getByRole("button", { name: "Because this is where" }).click();

  await sheet.getByRole("button", { name: "Show me more ways" }).click();
  await sheet.getByRole("button", { name: "Add to the plan: Ask Dana who fixed hers, 10m" }).click();
  await expect.poll(async () => (await saved(page)).blocks.find((block) => block.id === "light")).toMatchObject({ purpose: "Because this is where we all end up at night.", actions: [{ text: "Ask Dana who fixed hers", minutes: 10, must: false }] });
});

test("the why can be found without AI too", async ({ page }) => {
  await pretendClaude(page, {}, "noKey");
  const data = sampleData();
  data.blocks.push(newBlock({ id: "light", result: "Calm evenings in the kitchen" }));
  await open(page, "/week?result=light", data);
  await page.getByRole("button", { name: "Help me find it" }).click();
  await expect(page.getByText("Who is this for?")).toBeVisible();
  await page.getByRole("button", { name: "Ask me something else" }).click();
  await expect(page.getByText("What would it give you?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show me a few ways to say it" })).toHaveCount(0);
});

const RANT = "so yeah the thing with Leo's teacher is still on my mind and I have to see her before Friday and mom sounded really tired on the phone";

test("a long breath in Capture is split by meaning, and can be put back", async ({ page }) => {
  await pretendClaude(page, { split: () => ({ thoughts: ["See Leo's teacher before Friday", "Mom sounded really tired on the phone"] }) });
  await open(page, "/week", withAi({ ...emptyData(), welcomed: true }));
  await page.keyboard.press("c");
  await page.getByRole("textbox", { name: "What's on your mind?" }).fill(`${RANT}\n`);
  await expect(page.getByText("Claude read that as 2 thoughts.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Thought 1" })).toHaveValue("See Leo's teacher before Friday");
  await page.getByRole("button", { name: "Put it back" }).click();
  await expect(page.getByRole("textbox", { name: "Thought 1" })).not.toHaveValue("See Leo's teacher before Friday");
});

test("made-up thoughts are not used", async ({ page }) => {
  const asked = await pretendClaude(page, { split: () => ({ thoughts: ["Buy a yacht", "Move to Portugal", "Learn the violin"] }) });
  await open(page, "/week", withAi({ ...emptyData(), welcomed: true }));
  await page.keyboard.press("c");
  await page.getByRole("textbox", { name: "What's on your mind?" }).fill(`${RANT}\n`);
  await expect.poll(() => asked.length).toBe(1);
  await page.waitForTimeout(300);
  await expect(page.getByText("yacht")).toHaveCount(0);
});

test("the first visit, with Claude reading along", async ({ page }) => {
  const asked = await pretendClaude(page, {
    split: () => ({ thoughts: ["See Leo's teacher before Friday", "Mom sounded really tired on the phone", "Find a doctor for my knee"] }),
    groups: ({ thoughts }) => ({ groups: [{ name: "Leo and Mom", joins: null, category: 0, area: null, thoughts: thoughts.flatMap((text, i) => (text.includes("knee") ? [] : [i])) }] }),
  });
  await page.goto("/welcome");
  const data = { ...emptyData(), words: `${RANT}\nmy knee, find a doctor for it` };
  data.categories = [{ ...sampleData().categories[0], id: "one", name: "Family", vision: "Calm evenings", purpose: "They grow up fast" }];
  await open(page, "/welcome?at=words", withAi(data));
  await page.getByRole("button", { name: "That's everything" }).click();
  await expect(page.getByRole("region", { name: "Leo and Mom" })).toBeVisible({ timeout: 12_000 });
  expect(asked.map((one) => one.step)).toEqual(["split", "groups"]);
  expect((await saved(page)).thoughts.length).toBe(3);
});

test("a rough day: Claude suggests what stays, and nothing changes until they say so", async ({ page }) => {
  const asked = await pretendClaude(page, { rough: ({ results }) => ({ stays: [results.length - 1, 77], because: "One gentle thing is enough for today." }) });
  await page.clock.setFixedTime(new Date(`${today()}T09:00:00`));
  await open(page, "/today", withAi());
  const before = (await saved(page)).slots;
  await page.getByRole("button", { name: /smaller|rough/i }).first().click();
  await page.getByRole("textbox", { name: "How is the day?" }).fill("I have a fever");
  await page.keyboard.press("Enter");
  await expect(page.getByText("One gentle thing is enough for today.")).toBeVisible();
  expect(asked[0].input).toMatchObject({ day: "I have a fever" });
  expect((await saved(page)).slots).toEqual(before);
  await fitsAcross(page);
  await page.getByRole("button", { name: "Keep the musts" }).click();
  await expect.poll(async () => (await saved(page)).days[today()].rough).toBe(true);
});

test("what moments have in common comes with the moments", async ({ page }) => {
  await pretendClaude(page, { patterns: () => ({ patterns: [{ say: "The good evenings were the unplanned ones.", from: [0, 1, 2, 999] }, { say: "Nothing to show for this.", from: [999] }] }) });
  const data = withAi();
  for (let i = 0; i < 8; i++) data.wins.push({ id: `w${i}`, day: today(), kind: "moment", text: `We laughed about it, number ${i}`, categoryId: "family", blockId: null });
  await open(page, "/journal?back=season", data);
  await page.getByRole("button", { name: "Look with me" }).click();
  await expect(page.getByText("The good evenings were the unplanned ones.")).toBeVisible();
  await expect(page.getByText("Nothing to show for this.")).toHaveCount(0);
});

test("projects gather with Claude too", async ({ page }) => {
  const asked = await pretendClaude(page, { groups: ({ thoughts }) => ({ groups: [{ name: "Food", joins: null, category: null, area: null, thoughts: thoughts.map((_, i) => i).slice(0, 2) }] }) });
  const data = withAi();
  const project = data.projects[0];
  project.ideas = ["Ask Ana about plates", "Something with the old piano", "Who opens the door"].map((text) => ({ ...newBlock().actions[0], id: text, text, must: false, minutes: 30, status: "open" as const, doneOn: null }));
  data.thoughts = [newThought("Unrelated")];
  await open(page, `/projects/${project.id}`, data);
  await page.getByRole("button", { name: "Gather these" }).first().click();
  await expect.poll(() => asked.length).toBe(1);
  expect(asked[0].input).toMatchObject({ project: expect.stringContaining(project.result) });
});
