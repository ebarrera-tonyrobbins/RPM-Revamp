"use client";

import { useEffect, useRef } from "react";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const step = (from: number, to: number, x: number) => ease(Math.min(Math.max((x - from) / (to - from), 0), 1));
const dot = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** Soft, cloud-like noise from 0 to 1 */
function cloud(x: number, y: number) {
  let sum = 0;
  for (let i = 0, size = 0.55; i < 4; i++, size /= 2, x *= 2.1, y *= 2.1) {
    const [a, b] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [ease(x - a), ease(y - b)];
    sum += size * mix(mix(dot(a, b), dot(a + 1, b), u), mix(dot(a, b + 1), dot(a + 1, b + 1), u), v);
  }
  return sum;
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The same width where words start to keep to the left (md: in Tailwind), so the light and the words always agree on who goes where */
const WIDE = "(width >= 48rem)";

/** words: where they begin, from 0 to 1, when they come up so high that the light has to make room */
function paint(canvas: HTMLCanvasElement, up: number, full: boolean, wide: boolean, words: number, colors: number[][]) {
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  if (!context || !width || !height) return;
  const [shade, deep, glow, light] = colors;
  const reach = full ? 1.25 : 0.34 + up * 0.5;
  /** Narrow: the light comes from the top right. Wide: from the right. Words start at the left, and lower down on a phone. */
  const tall = height / width > 1.6;
  const end = Math.min(0.4, words);
  const across = tall ? 0.72 : 0.58;
  /** How much light falls on a point. Text always sits where there is little. */
  const fall = (u: number, v: number) => {
    const bend = cloud(u * 1.6 + 3, v * 1.2 + 7) - 0.5;
    const streak = cloud(u * 2.4 + bend, v * 0.7 + 20) - 0.5;
    const [x, y] = wide || full ? [(u - 0.96) * 1.15, (v - 0.62) * 0.75] : [(u - 0.98) * 0.6, (v + 0.02) * (tall ? 0.9 : 1.1)];
    const near = 1 - Math.hypot(x + bend * 0.5, y + bend * 0.35) / reach;
    const safe = full ? 1 : wide ? step(0.56, 0.86, u) * step(0, 0.3, v) : 1 - step(0.38, 1, Math.hypot((1 - u) / across, v / end));
    return [Math.min(Math.max(near * 1.05 + streak * 0.9, 0), 1) * safe, bend, streak];
  };

  // Painted tiny and stretched, which makes the light as soft as an out-of-focus photo
  const small = document.createElement("canvas");
  [small.width, small.height] = [72, 54];
  const pen = small.getContext("2d")!;
  const image = pen.createImageData(72, 54);
  for (let row = 0; row < 54; row++)
    for (let column = 0; column < 72; column++) {
      const [u, v] = [column / 71, row / 53];
      const [lit, bend, streak] = fall(u, v);
      const base = Math.min(Math.max(0.55 + bend * 1.1 + streak * 0.8 - (1 - u) * 0.15, 0), 1);
      for (let i = 0; i < 3; i++) {
        const dark = mix(shade[i], deep[i], base);
        image.data[(row * 72 + column) * 4 + i] = lit < 0.5 ? mix(dark, glow[i], ease(lit * 2)) : mix(glow[i], light[i], ease(lit * 2 - 1));
      }
      image.data[(row * 72 + column) * 4 + 3] = 255;
    }
  pen.putImageData(image, 0, 0);
  context.imageSmoothingQuality = "high";
  context.drawImage(small, 1, 1, 70, 52, 0, 0, width, height);

  // Points of light gather where it's brightest
  const gap = 6;
  context.fillStyle = `rgb(${light.join(" ")})`;
  for (let y = gap; y < height; y += gap)
    for (let x = gap; x < width; x += gap) {
      const [u, v] = [x / width, y / height];
      const [lit] = fall(u, v);
      if (lit < 0.1) continue;
      const shape = step(0.5, 0.68, cloud(u * 5 + 40, v * 4 + 11));
      const size = shape * Math.min(lit * 1.8, 1) * 2.2 * (0.55 + dot(x, y) * 0.45);
      if (size < 0.5) continue;
      context.globalAlpha = Math.min(0.25 + lit, 0.9);
      context.fillRect(x - size / 2, y - size / 2, size, size);
    }
  context.globalAlpha = 1;
}

/**
 * The light behind a part of life, in its own color. It opens as you get closer to what you want: up goes from 0 to 1.
 * full lets the light fill everything, for moments where the words sit on paper instead.
 * When words can get long enough to reach the light, mark what holds them with data-words. On a phone the light then ends above it.
 */
export function Atmosphere({ up, full = false }: { up: number; full?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const shown = useRef("");
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const wide = window.matchMedia(WIDE);
    const words = canvas.parentElement?.querySelector("[data-words]");
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const begin = words && height ? Math.round(((words as HTMLElement).offsetTop / height) * 100) / 100 : 1;
      const style = getComputedStyle(canvas);
      const colors = ["shade", "deep", "glow", "light"].map((name) => style.getPropertyValue(`--life-${name}`).trim());
      const next = [Math.round(width), Math.round(height), up, full, wide.matches, begin, ...colors].join();
      if (next === shown.current) return;
      shown.current = next;
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      paint(canvas, up, full, wide.matches, begin, colors.map(rgb));
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(canvas);
    if (words) watch.observe(words);
    wide.addEventListener("change", draw);
    return () => {
      watch.disconnect();
      wide.removeEventListener("change", draw);
    };
  });
  return <canvas ref={ref} aria-hidden="true" className="atmosphere" />;
}
