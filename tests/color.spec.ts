import { expect, test } from "@playwright/test";

const LIFE = ["dusk", "coral", "teal", "rose", "gold", "blue", "violet", "sky"];

for (const theme of ["light", "dark"])
  test(`text is easy to read in ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Colors are the same on a phone");
    await page.goto("/welcome");
    const low = await page.evaluate(
      ({ life, dark }) => {
        document.documentElement.classList.toggle("dark", dark);
        const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const light = (color: string) => {
          pen.fillStyle = color;
          pen.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const el = document.body.appendChild(document.createElement("div"));
        const read = (value: string) => {
          el.style.color = value;
          return getComputedStyle(el).color;
        };
        const found: string[] = [];
        const check = (name: string, text: string, ground: string, least = 4.5) => {
          const [a, b] = [light(read(text)), light(read(ground))].sort((x, y) => y - x);
          const ratio = (a + 0.05) / (b + 0.05);
          if (ratio < least) found.push(`${name} ${ratio.toFixed(2)}`);
        };
        for (const ground of ["--rpm-page", "--aui-surface"])
          for (const text of ["--aui-ink", "--aui-muted", "--aui-placeholder"]) check(`${text} on ${ground}`, `var(${text})`, `var(${ground})`);
        check("muted on subtle", "var(--aui-muted)", "var(--aui-subtle)");
        check("must star", "var(--rpm-must)", "var(--rpm-page)", 3);
        check("strong border", "var(--aui-border-strong)", "var(--aui-surface)", 3);
        for (const one of life) {
          el.className = `life-${one}`;
          check(`white on ${one}`, "#ffffff", "var(--life-deep)");
          for (const ground of ["--rpm-page", "--aui-surface", "--life-soft"]) check(`${one} ink on ${ground}`, "var(--life-ink)", `var(${ground})`);
        }
        return found;
      },
      { life: LIFE, dark: theme === "dark" },
    );
    expect(low).toEqual([]);
  });
