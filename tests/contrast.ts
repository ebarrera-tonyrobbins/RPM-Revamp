import type { Page } from "@playwright/test";

/**
 * How well the words on a light can be read, measured from what's really on screen. Two pictures, with and without the words,
 * show where the letters are and what's behind them. Gives back the words that are too faint: 4.5 to 1, or 3 to 1 when they're big.
 */
export async function faint(page: Page, within = ".lit") {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const fullPage = !(await page.locator("dialog[open]").count());
  // The bar at the bottom of a phone floats over the middle of a full picture
  await page.evaluate(() => document.querySelectorAll<HTMLElement>("body *").forEach((el) => getComputedStyle(el).position === "fixed" && !(el instanceof HTMLDialogElement) && (el.style.visibility = "hidden")));
  const withWords = (await page.screenshot({ fullPage, scale: "css", animations: "disabled" })).toString("base64");
  const hide = await page.addStyleTag({ content: "*, *::placeholder { color: transparent !important; caret-color: transparent !important; transition: none !important; text-decoration-color: transparent !important }" });
  const without = (await page.screenshot({ fullPage, scale: "css", animations: "disabled" })).toString("base64");
  await hide.evaluate((el) => (el as Element).remove());
  // The words fade back in, however short that is
  await page.waitForTimeout(120);
  return page.evaluate(
    async ({ pictures, within, fullPage }) => {
      const [words, ground] = await Promise.all(
        pictures.map(async (data) => {
          const image = await createImageBitmap(new Blob([Uint8Array.from(atob(data), (one) => one.charCodeAt(0))], { type: "image/png" }));
          const pen = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          pen.drawImage(image, 0, 0);
          return pen.getImageData(0, 0, image.width, image.height);
        }),
      );
      const bright = (rgb: number[]) => rgb.map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)).reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      const pen = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
      const read = (color: string) => {
        pen.clearRect(0, 0, 1, 1);
        pen.fillStyle = color;
        pen.fillRect(0, 0, 1, 1);
        return [...pen.getImageData(0, 0, 1, 1).data];
      };
      const found: { text: string; ratio: number; least: number }[] = [];
      const top = fullPage ? window.scrollY : 0;
      const CELL = 6;
      const check = (text: string, rects: DOMRect[], style: CSSStyleDeclaration, color: string) => {
        const [r, g, b, a] = read(color);
        const size = parseFloat(style.fontSize);
        const least = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
        let worst = 99;
        for (const box of rects)
          for (let y = Math.max(0, Math.floor(box.top + top)); y < Math.min(box.bottom + top, ground.height); y += CELL)
            for (let x = Math.max(0, Math.floor(box.left)); x < Math.min(box.right, ground.width); x += CELL) {
              // Only where there's really a part of a letter
              let [inked, count] = [0, 0];
              const sum = [0, 0, 0];
              for (let dy = 0; dy < CELL && y + dy < ground.height; dy++)
                for (let dx = 0; dx < CELL && x + dx < ground.width; dx++) {
                  const at = ((y + dy) * ground.width + x + dx) * 4;
                  if (Math.abs(words.data[at] - ground.data[at]) + Math.abs(words.data[at + 1] - ground.data[at + 1]) + Math.abs(words.data[at + 2] - ground.data[at + 2]) > 4) inked++;
                  for (let i = 0; i < 3; i++) sum[i] += ground.data[at + i];
                  count++;
                }
              if (inked < 3) continue;
              const back = sum.map((n) => n / count);
              const front = [r, g, b].map((n, i) => (n * a) / 255 + back[i] * (1 - a / 255));
              const [light, dark] = [bright(front), bright(back)].sort((m, n) => n - m);
              worst = Math.min(worst, (light + 0.05) / (dark + 0.05));
            }
        if (worst < 99) found.push({ text: text.trim().slice(0, 50), ratio: Math.round(worst * 100) / 100, least });
      };
      // With a dialog open, only what's in it can be seen
      const root = [...document.querySelectorAll("dialog[open]")].at(-1) ?? document;
      const places = [...root.querySelectorAll(within), ...(root instanceof Element && root.matches(within) ? [root] : [])];
      for (const place of places) {
        const walk = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const parent = walk.currentNode.parentElement!;
          const text = walk.currentNode.textContent ?? "";
          if (!text.trim() || parent.closest("textarea, style, .sr-only") || !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
          const range = document.createRange();
          range.selectNodeContents(walk.currentNode);
          check(text, [...range.getClientRects()], getComputedStyle(parent), getComputedStyle(parent).color);
        }
        for (const field of place.querySelectorAll("textarea, input"))
          if ((field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement) && !field.closest(".sr-only") && field.checkVisibility()) check(field.value || field.placeholder, [field.getBoundingClientRect()], getComputedStyle(field), field.value ? getComputedStyle(field).color : getComputedStyle(field, "::placeholder").color);
      }
      return { all: found.sort((m, n) => m.ratio / m.least - n.ratio / n.least), low: found.filter((one) => one.ratio < one.least) };
    },
    { pictures: [withWords, without], within, fullPage },
  );
}
