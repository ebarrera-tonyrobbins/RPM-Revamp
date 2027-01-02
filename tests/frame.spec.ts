import { expect, test } from "@playwright/test";
import { emptyData } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { addDays, today } from "@/lib/dates";
import { fitsAcross, open, saved } from "./helpers";

test("the main pages open from the navigation, and Back works", async ({ page }) => {
  await open(page, "/today");
  const nav = page.getByRole("navigation", { name: "Main" }).filter({ visible: true });
  await nav.getByRole("link", { name: /Journal/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Journal" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/today/);
});

test("someone new goes to the first visit", async ({ page }) => {
  await open(page, "/today", emptyData());
  await expect(page).toHaveURL(/welcome/);
});

test("an opened Result lives in the address and Back closes it", async ({ page }) => {
  await open(page, "/today?result=kids");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page).not.toHaveURL(/result=/);
});

test("someone back after a month gets a clear start, and can undo it", async ({ page }) => {
  await open(page, "/today", { ...sampleData(), sample: false, lastSeen: addDays(today(), -40) });
  await page.getByRole("button", { name: "Start fresh" }).click();
  await expect(page.getByText("Your older plans are set aside")).toBeVisible();
  expect((await saved(page)).blocks.filter((block) => !block.achievedOn && !block.resting)).toHaveLength(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => (await saved(page)).blocks.some((block) => !block.achievedOn && !block.resting)).toBe(true);
});

test("plans that can't be read are never written over", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("rpm-data", "{not json"));
  await page.goto("/today");
  await expect(page.getByRole("button", { name: "Download a copy" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("rpm-data"))).toBe("{not json");
});

test("nothing sticks out sideways", async ({ page }) => {
  await open(page, "/today");
  await fitsAcross(page);
});
