// Takes pictures of pages with the invented data.  node tests/look.mjs <folder> <path[@name]> [more paths]
// Options by environment: PORT, THEME=dark, WIDTHS=1440,390, FULL=1, DATA=empty
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const [folder, ...paths] = process.argv.slice(2);
const port = process.env.PORT ?? 3210;
const theme = process.env.THEME ?? "light";
const widths = (process.env.WIDTHS ?? "1440,390").split(",").map(Number);
mkdirSync(folder, { recursive: true });
const seed = execFileSync("npx", ["tsx", "-e", `import { sampleData } from "./src/lib/data/sample"; import { emptyData } from "./src/lib/data/make"; const d = process.env.DATA === "empty" ? { ...emptyData(), welcomed: true } : sampleData(); process.stdout.write(JSON.stringify(d))`], { encoding: "utf8" });
const data = JSON.parse(seed);
data.settings.theme = theme;
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(
  widths.map(async (width) => {
    const phone = width < 768;
    const context = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone });
    await context.addInitScript((text) => localStorage.getItem("rpm-data") ?? localStorage.setItem("rpm-data", text), JSON.stringify(data));
    for (const spec of paths) {
      const [path, name] = spec.split("@");
      const page = await context.newPage();
      page.on("console", (m) => m.type() === "error" && console.log(path, width, m.text().slice(0, 300)));
      page.on("pageerror", (e) => console.log(path, width, e.message));
      await page.goto(`http://localhost:${port}${path}`);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${folder}/${name ?? path.replace(/\W+/g, "-").slice(1)}-${theme}-${width}.png`, fullPage: process.env.FULL === "1" });
      await page.close();
    }
  }),
);
await browser.close();
