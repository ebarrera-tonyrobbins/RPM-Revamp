import { expect, test, type Page } from "@playwright/test";
import { emptyData } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { faint } from "./contrast";
import { open } from "./helpers";

/* Easy to read, easy to touch, easy to hear. Measured on the real screen, at the widths where it used to go wrong. */

const LONG = "Connect with my kids and have fun with them, and keep going with everything else we talked about on the long drive home last weekend, so nobody forgets any of it from the first page to the very last one";
const long = (): Data => {
  const data = sampleData();
  for (const one of [...data.blocks, ...data.projects]) one.result = LONG;
  return data;
};
const still = (page: Page) => page.emulateMedia({ reducedMotion: "reduce" });
/** The light is painted again after a change of width */
const at = async (page: Page, width: number, height: number) => {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(350);
};

test.describe("words on the light", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "The test sets its own widths"));

  for (const path of ["/today", "/week", "/projects", "/projects/launch", "/life", "/life/family", "/learn", "/learn/result", "/leverage", "/import", "/settings", "/settings/account", "/journal", "/today?result=kids"])
    test(`are easy to read on ${path}, at every width`, async ({ page }) => {
      await still(page);
      await open(page, path);
      for (const width of [320, 390, 560, 600, 720, 767, 768, 1024]) {
        await at(page, width, 900);
        const { all, low } = await faint(page);
        expect(all.length, `words at ${width}`).toBeGreaterThan(0);
        expect(low, `at ${width}`).toEqual([]);
      }
    });

  test("stay easy to read in a Result with 200 letters", async ({ page }) => {
    await still(page);
    await open(page, "/today", long());
    for (const [width, height] of [[720, 900], [768, 1024], [390, 844], [320, 640]]) {
      await at(page, width, height);
      expect((await faint(page)).low, `at ${width}`).toEqual([]);
    }
  });

  for (const color of ["coral", "teal", "rose", "gold", "blue", "violet", "sky"] as const)
    test(`are easy to read when a Result is reached, in ${color}`, async ({ page }) => {
      await still(page);
      const data = color === "rose" || color === "gold" ? long() : sampleData();
      data.categories.forEach((one) => (one.color = color));
      if (color === "rose" || color === "sky") data.settings.theme = "dark";
      await open(page, "/learn?result=kids", data);
      await page.getByRole("button", { name: "I got this Result" }).click();
      await expect(page.getByRole("dialog", { name: "You got your Result" })).toBeVisible();
      for (const [width, height] of [[768, 1024], [844, 390], [390, 844], [320, 640]]) {
        await at(page, width, height);
        const words = page.locator("[data-words]");
        for (const where of ["top", "end"]) {
          await words.evaluate((el, where) => (el.scrollTop = where === "top" ? 0 : el.scrollHeight), where);
          const { all, low } = await faint(page);
          expect(all.length).toBeGreaterThan(0);
          expect(low, `${where} at ${width}`).toEqual([]);
        }
        // All of it can be reached
        await words.evaluate((el) => (el.scrollTop = 0));
        await expect(page.getByText("You did it")).toBeInViewport();
      }
    });

  test("are easy to read when a whole project is reached", async ({ page }) => {
    await still(page);
    await open(page, "/projects/launch", long());
    await page.getByRole("button", { name: "I got the big Result" }).click();
    for (const [width, height] of [[768, 1024], [844, 390], [390, 844], [320, 640]]) {
      await at(page, width, height);
      expect((await faint(page)).low, `at ${width}`).toEqual([]);
    }
  });
});

test.describe("with a thumb", () => {
  test.use({ hasTouch: true, isMobile: true, reducedMotion: "reduce" } as object);
  test.beforeEach(({}, info) => test.skip(info.project.name !== "phone", "Mice are precise"));

  /** What a finger really gets, from the middle of each control outward, and who gets less than 44 pixels */
  const tight = (page: Page) =>
    page.evaluate(() => {
      const root = [...document.querySelectorAll("dialog[open]")].at(-1) ?? document;
      const found: string[] = [];
      for (const el of root.querySelectorAll<HTMLElement>("button, a[href], input, textarea, select")) {
        if (!el.checkVisibility({ visibilityProperty: true }) || el.closest(".sr-only") || (el as HTMLButtonElement).disabled) continue;
        el.scrollIntoView({ block: "center" });
        const box = el.getBoundingClientRect();
        if (box.width < 2) continue;
        const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
        const mine = (x: number, y: number) => {
          const hit = document.elementFromPoint(x, y);
          return Boolean(hit && (el.contains(hit) || hit.closest("label")?.contains(el)));
        };
        if (!mine(x, y)) continue;
        const reach = (dx: number, dy: number) => {
          let n = 0;
          while (n < 30 && mine(x + dx * (n + 1), y + dy * (n + 1))) n++;
          return n;
        };
        const [wide, high] = [reach(-1, 0) + reach(1, 0) + 1, reach(0, -1) + reach(0, 1) + 1];
        // Half a pixel can go to a neighbor
        if (wide < 43 || high < 43) found.push(`${wide}x${high} ${el.getAttribute("aria-label") ?? el.textContent}`);
      }
      return found;
    });

  for (const path of ["/today", "/today?result=kids", "/projects/launch", "/life/family", "/journal", "/leverage", "/settings", "/week?day=2027-09-27"])
    test(`everything takes 44 pixels on ${path}`, async ({ page }) => {
      await open(page, path);
      for (const [width, height] of [[390, 844], [320, 640], [844, 390], [1024, 768]]) {
        await at(page, width, height);
        expect(await tight(page), `at ${width}`).toEqual([]);
      }
    });

  test("the first choice takes 44 pixels too", async ({ page }) => {
    await open(page, "/welcome", emptyData());
    const own = page.getByRole("button", { name: "name your own" });
    const box = await own.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(43.5);
  });

  test("an hour and a half fits in the narrowest field", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "/learn?result=kids");
    await page.getByRole("button", { name: "Another time" }).click();
    await page.locator(".ui-sel__trigger").click();
    await page.getByRole("option", { name: "1h 30m" }).click();
    const value = page.locator(".ui-sel__value");
    await expect(value).toHaveText("1h 30m");
    expect(await value.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  });
});

for (const theme of ["light", "dark"] as const)
  test(`a field has an edge you can see in ${theme}`, async ({ page }) => {
    const data = sampleData();
    data.settings.theme = theme;
    await open(page, "/learn?result=kids", data);
    const ratio = await page.getByRole("textbox", { name: "New action" }).evaluate((el) => {
      const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const bright = (color: string) => {
        pen.fillStyle = color;
        pen.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
      };
      const edge = bright(getComputedStyle(el.closest(".ui-tf__box")!).boxShadow.match(/^rgba?\([^)]*\)/)![0]);
      const style = getComputedStyle(document.documentElement);
      return Math.min(...["--aui-surface", "--rpm-page", "--aui-overlay"].map((name) => bright(style.getPropertyValue(name).trim())).map((ground) => Math.max(edge, ground) / Math.min(edge, ground)));
    });
    expect(ratio).toBeGreaterThanOrEqual(3);
  });

test("Hebrew and Arabic read from the right, in fields and in lists", async ({ page }) => {
  const data = sampleData();
  const kids = data.blocks.find((one) => one.id === "kids")!;
  Object.assign(kids, { result: "להתחבר עם הילדים שלי", purpose: "הם מגיעים לכל מה שיש בי" });
  kids.actions[0].text = "אמא, להתקשר";
  data.thoughts[0].text = "اتصل بأمي";
  data.thoughts[0].day = null;
  await open(page, "/learn?result=kids", data);
  for (const words of [kids.result, kids.purpose, kids.actions[0].text]) {
    const field = page.getByRole("dialog").getByRole("textbox").filter({ hasText: words }).first();
    await expect(field).toHaveCSS("direction", "rtl");
    await expect(field).toHaveCSS("text-align", "start");
  }
  const fresh = page.getByRole("textbox", { name: "New action" });
  await expect(fresh).toHaveCSS("direction", "ltr");
  await fresh.fill("שלום");
  await expect(fresh).toHaveCSS("direction", "rtl");
  await page.goto("/week");
  const week = page.getByRole("region", { name: "3 to Thrive" });
  await expect(week.getByText(kids.result)).toHaveCSS("direction", "rtl");
  await expect(page.getByText("اتصل بأمي").first()).toHaveCSS("direction", "rtl");
});

test("a project and a part of life are in the title by name, and a project has a real heading", async ({ page }) => {
  await open(page, "/projects/launch");
  const project = sampleData().projects.find((one) => one.id === "launch")!;
  await expect(page).toHaveTitle(`${project.result}, RPM`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: project.result })).toBeVisible();
  await page.getByRole("textbox", { name: /^Result: what do I/ }).fill("A new name");
  await expect(page).toHaveTitle("A new name, RPM");
  // The name goes away with the page, and comes back with it
  await page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).getByRole("link", { name: /Journal/ }).click();
  await expect(page).toHaveTitle("Journal, RPM");
  await page.goBack();
  await expect(page).toHaveTitle("A new name, RPM");
  const family = sampleData().categories.find((one) => one.id === "family")!;
  await page.goto("/life/family");
  await expect(page).toHaveTitle(`${family.name}, RPM`);
});

test("every action and outcome says which one it is", async ({ page }) => {
  await open(page, "/learn?result=kids");
  const { length } = sampleData().blocks.find((one) => one.id === "kids")!.actions;
  for (let i = 1; i <= length; i++) await expect(page.getByRole("textbox", { name: `Action ${i} of ${length}`, exact: true })).toBeVisible();
  await page.goto("/life/family");
  await expect(page.getByRole("textbox", { name: "Outcome 1 in a year", exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Outcome 1 in 90 days", exact: true })).toBeVisible();
});

test("a help tip is read out when it opens, and the focus goes back after", async ({ page }) => {
  await open(page, "/week");
  const mark = page.getByRole("button", { name: /^About:/ }).first();
  await mark.focus();
  await page.keyboard.press("Enter");
  const tip = page.getByRole("dialog");
  await expect(tip).toBeFocused();
  await expect(tip).toHaveAccessibleName(/\w/);
  await expect(tip).toHaveAccessibleDescription(/\w{3}.* From /);
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(mark).toBeFocused();
});

test("a name of 200 letters without a space stays inside Today", async ({ page }) => {
  const data = sampleData();
  const name = "Wolfeschlegelsteinhausenbergerdorff".repeat(6).slice(0, 200);
  data.people.forEach((one) => (one.name = name));
  data.settings.name = name;
  data.handoffs.forEach((one) => one.checkIns.forEach((check) => (check.day = today())));
  const first = data.handoffs[0];
  for (const block of data.blocks) data.handoffs.push({ ...first, id: `all-${block.id}`, blockId: block.id, actionId: null, status: "agreed", checkIns: [] });
  await open(page, "/today", data);
  for (const path of ["/today", "/week", "/leverage"]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});
