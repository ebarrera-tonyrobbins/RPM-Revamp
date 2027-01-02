import { expect, type Page } from "@playwright/test";
import { emptyData } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";

/** Tests always start at the same hour, so they mean the same at midnight. AT=21:00 tries another one. */
const AT = process.env.AT ?? "10:00";

/** Opens a page with data already in the browser. It's only put there once, so a reload shows what was really saved. */
export async function open(page: Page, path: string, data: "sample" | "empty" | Data = "sample") {
  const start = data === "sample" ? sampleData() : data === "empty" ? { ...emptyData(), welcomed: true } : data;
  await page.addInitScript((at) => {
    // A test that sets its own clock keeps it
    if ("__pwClock" in window) return;
    const Real = Date;
    const [hours, minutes] = at.split(":").map(Number);
    // The same for the whole test, also after a reload, so time goes on like it does for a person
    const kept = sessionStorage.getItem("test-shift");
    const shift = kept ? Number(kept) : new Real().setHours(hours, minutes, 0, 0) - Real.now();
    sessionStorage.setItem("test-shift", String(shift));
    window.Date = new Proxy(Real, {
      construct: (target, args, as) => Reflect.construct(target, args.length ? args : [Real.now() + shift], as),
      apply: () => new Real(Real.now() + shift).toString(),
      get: (target, key) => (key === "now" ? () => Real.now() + shift : Reflect.get(target, key)),
    });
  }, AT);
  await page.addInitScript((text) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("rpm-data", text);
      sessionStorage.setItem("seeded", "yes");
    }
  }, JSON.stringify(start));
  await page.goto(path);
  await expect(page.locator("h1").first()).toBeVisible();
}

/** What the browser has saved right now */
export const saved = (page: Page): Promise<Data> => page.evaluate(() => JSON.parse(localStorage.getItem("rpm-data") ?? "null"));

/** Nothing may stick out sideways */
export async function fitsAcross(page: Page) {
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra, `sticks out ${extra}px at ${width}`).toBeLessThanOrEqual(0);
  }
}
