/*
 * Checks the finished app without a connection: npm run build, npm start -- -p 3250, then
 *   node --import tsx tests/offline.mjs 3250
 * The normal tests use the development version, which doesn't keep pages on purpose.
 */
import { chromium } from "@playwright/test";
import { sampleData } from "../src/lib/data/sample.ts";

const base = `http://localhost:${process.argv[2] ?? 3250}`;
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const said = [];
page.on("console", (message) => message.type() === "error" && said.push(message.text()));
page.on("pageerror", (error) => said.push(String(error)));
const data = sampleData();
await page.addInitScript((text) => localStorage.getItem("rpm-data") ?? localStorage.setItem("rpm-data", text), JSON.stringify(data));
await page.goto(`${base}/today`);
await page.locator("h1").first().waitFor();
console.log("with a connection:", said.length ? said.splice(0) : "no errors");
const project = data.projects[0].id;
const category = data.categories[0].id;
const last = `/life/${data.categories.at(-1).id}`;
for (let i = 0; i < 60 && !(await page.evaluate(async (path) => Boolean(await caches.match(path)), last)); i++) await page.waitForTimeout(500);
await page.waitForTimeout(1500);
console.log("kept:", await page.evaluate(async () => (await (await caches.open("rpm-app-1")).keys()).length));
await context.setOffline(true);

let wrong = 0;
const check = async (what) => {
  const ok = await page.locator("h1").first().waitFor({ timeout: 8000 }).then(() => true, () => false);
  const line = await page.getByText("You're offline.").first().isVisible();
  if (!ok || !line) wrong++;
  console.log(ok && line ? "ok   " : "WRONG", what, page.url().replace(base, ""));
};
for (const path of ["/", "/today", "/week", "/week/plan", "/week/calendar?view=day", "/projects", `/projects/${project}`, "/life", `/life/${category}`, "/journal", "/leverage", "/learn", "/settings", "/import"]) {
  await page.goto(base + path).catch((error) => console.log(error.message.split("\n")[0]));
  await check("opened:");
}
await page.goto(`${base}/today`);
for (const name of [/Week/, /Projects/, /Life/, /Journal/, /Today/]) {
  await page.getByRole("link", { name }).filter({ visible: true }).first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(800);
  await check(`tapped ${name}:`);
}
await page.goto(`${base}/life`);
await page.locator("main").getByText(data.categories[0].name, { exact: true }).first().click();
await page.waitForURL(`**/life/${category}`).catch(() => wrong++);
await check("tapped one part of life:");
await browser.close();
process.exitCode = wrong ? 1 : 0;
