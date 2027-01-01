"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cloud, dot, mix, rgb, step } from "./atmosphere";
import { Icon } from "./bits";

const WIDE = 300;
const SKY = ["#a9c3d0", "#d5dedb", "#f3e6d0"].map(rgb);
const MIST = rgb("#eee6d8");
/** Far to near: where the ridge sits, how tall it is, how busy its outline is, and how much of the life color it takes */
const RIDGES = [
  { top: 0.6, tall: 0.16, busy: 2.2, near: 0.12 },
  { top: 0.69, tall: 0.15, busy: 3.1, near: 0.3 },
  { top: 0.79, tall: 0.15, busy: 2.4, near: 0.58 },
  { top: 0.9, tall: 0.16, busy: 3.6, near: 0.9 },
];

/** Misty hills in washes of color, like a watercolor. The nearest hills take the color of the part of life. */
function paint(canvas: HTMLCanvasElement, deep: number[]) {
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  if (!context || !width || !height) return;
  const tall = Math.round((WIDE * height) / width);
  const small = document.createElement("canvas");
  [small.width, small.height] = [WIDE, tall];
  const pen = small.getContext("2d")!;
  const image = pen.createImageData(WIDE, tall);
  // Hills keep their shape on a narrow screen instead of being squeezed
  const span = Math.min(width / 1100, 1.4);
  const far = rgb("#9fb6c1");
  const ridges = Array.from({ length: WIDE }, (_, column) =>
    RIDGES.map(({ top, tall: rise, busy }, i) => top - (cloud((column / WIDE) * span * busy + i * 17 + 5, i * 9) - 0.5) * rise * 2),
  );
  for (let row = 0; row < tall; row++)
    for (let column = 0; column < WIDE; column++) {
      const [u, v] = [column / WIDE, row / tall];
      const wash = cloud(u * span * 4 + 2, v * 5 + 30) - 0.5;
      const pool = cloud(u * span * 13, v * 15 + 60) - 0.5;
      const down = Math.min(Math.max(v / 0.62 + wash * 0.7, 0), 1) * 2;
      const color = [0, 1, 2].map((i) => (down < 1 ? mix(SKY[0][i], SKY[1][i], down) : mix(SKY[1][i], SKY[2][i], down - 1)));
      RIDGES.forEach(({ near }, r) => {
        const edge = ridges[column][r];
        const inside = step(-0.006, 0.006 + (1 - near) * 0.02, v - edge + pool * 0.012);
        if (!inside) return;
        // Color gathers along the top of each hill and thins into mist below it
        const mist = step(0, 0.2, v - edge) * (0.75 - near * 0.4);
        for (let i = 0; i < 3; i++) {
          const hill = mix(far[i], mix(deep[i], far[i], 0.25), near) * (1 + pool * 0.3 + wash * 0.25);
          color[i] = mix(color[i], mix(hill, MIST[i], mist), inside * 0.94);
        }
      });
      const at = (row * WIDE + column) * 4;
      for (let i = 0; i < 3; i++) image.data[at + i] = color[i];
      image.data[at + 3] = 255;
    }
  pen.putImageData(image, 0, 0);
  context.imageSmoothingQuality = "high";
  context.drawImage(small, 1, 1, WIDE - 2, tall - 2, 0, 0, width, height);

  // The grain of the paper
  const tile = document.createElement("canvas");
  tile.width = tile.height = 160;
  const grain = tile.getContext("2d")!;
  const specks = grain.createImageData(160, 160);
  for (let i = 0; i < 160 * 160; i++) {
    const n = dot(i % 160, Math.floor(i / 160));
    specks.data.fill(n > 0.5 ? 255 : 60, i * 4, i * 4 + 3);
    specks.data[i * 4 + 3] = Math.abs(n - 0.5) * 34;
  }
  grain.putImageData(specks, 0, 0);
  context.fillStyle = context.createPattern(tile, "repeat")!;
  context.fillRect(0, 0, width, height);
}

/** A still place to think. The light gets warmer the more you share: up goes from 0 to 1. */
function Scene({ up }: { up: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const shown = useRef("");
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const deep = getComputedStyle(canvas).getPropertyValue("--life-deep").trim();
      // A phone's keyboard only changes the height, so the picture stays put while you type
      const next = [Math.round(width), deep].join();
      if (!width || next === shown.current) return;
      shown.current = next;
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      paint(canvas, rgb(deep));
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(canvas);
    return () => watch.disconnect();
  });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <canvas ref={ref} className="size-full" />
      <div className="quiet-sun" style={{ opacity: 0.15 + up * 0.85 }} />
    </div>
  );
}

/** One question on the left, one card on the right. On a phone the question sits above the card. */
export function QuietPlace({
  up,
  life = "dusk",
  header,
  title,
  hint,
  note,
  wide = false,
  children,
}: {
  up: number;
  life?: string;
  header: ReactNode;
  title: string;
  hint?: string;
  note?: string;
  /** The question sits on top, and the content takes the full width */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`quiet life-${life}`}>
      <Scene up={up} />
      <header className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 sm:px-6">{header}</header>
      <main
        className={`mx-auto flex w-full flex-1 flex-col gap-6 px-4 pt-2 pb-4 sm:px-8 md:pb-10 ${
          wide ? "max-w-6xl justify-center" : "max-w-6xl md:grid md:grid-cols-[1fr_minmax(0,29rem)] md:items-center md:gap-14"
        }`}
      >
        <div key={title} className={`quiet-in max-md:px-1 ${wide ? "text-center" : "md:max-w-md md:pb-24"}`}>
          <h1 tabIndex={-1} className="text-display font-semibold tracking-tighter text-balance outline-none">
            {title}
          </h1>
          {hint && <p className="mt-3 text-title text-pretty">{hint}</p>}
          {note && <p className="mt-5 text-label max-md:mt-3">{note}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

/** The card you write on. What you've said stays on top, and there's one place to write at the bottom. */
export function QuietCard({ label, aside, children, foot }: { label: string; aside?: ReactNode; children?: ReactNode; foot?: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const tall = useRef(0);
  // The newest words stay in sight
  useEffect(() => {
    const box = body.current;
    if (!box || box.scrollHeight === tall.current) return;
    tall.current = box.scrollHeight;
    box.scrollTop = box.scrollHeight;
  });
  return (
    <section aria-label={label} className="quiet-card max-md:mt-auto">
      <div className="flex min-h-13 items-center justify-between gap-3 px-5 pt-2">
        <h2 className="text-label font-semibold">{label}</h2>
        {aside}
      </div>
      <div ref={body} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-3">
        <div className="mt-auto">{children}</div>
      </div>
      {foot && <div className="border-t border-line px-3 pt-2 pb-3">{foot}</div>}
    </section>
  );
}

/** Something you already said, in your own words. Press it to change it. */
export function Said({ tag, children, onEdit }: { tag: string; children: ReactNode; onEdit: () => void }) {
  return (
    <li className="quiet-in">
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Change: ${tag}, ${children}`}
        className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-baseline gap-2.5 rounded-control px-2 py-1.5 text-left text-body outline-ink hover:bg-subtle focus-visible:outline-2"
      >
        <span className="shrink-0 rounded-full bg-life-soft px-2.5 py-0.5 text-label font-medium text-life">{tag}</span>
        <span className="min-w-0 wrap-anywhere">{children}</span>
      </button>
    </li>
  );
}

export function Pill({ children, onClick, color }: { children: ReactNode; onClick: () => void; color?: string }) {
  return (
    <button type="button" onClick={onClick} className={`quiet-pill ${color ? `life-${color}` : ""}`}>
      {color && <span aria-hidden="true" className="size-2.5 rounded-full bg-life" />}
      {children}
    </button>
  );
}

/** One place to write. Return sends it. */
export function Composer({
  label,
  placeholder,
  value,
  onChange,
  onSend,
  children,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  children?: ReactNode;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  // Ready to type with a real keyboard. On a phone the keyboard waits until you tap.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true });
  }, [label]);
  const send = () => {
    if (value.trim()) onSend();
    field.current?.focus({ preventScroll: true });
  };
  const press = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send();
  };
  return (
    <>
      <div className="quiet-field" data-value={value || placeholder}>
        <textarea ref={field} rows={1} aria-label={label} placeholder={placeholder} enterKeyHint="send" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={press} />
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-wrap gap-1.5">{children}</div>
        <button type="button" aria-label="Send" disabled={!value.trim()} onClick={send} className="quiet-send">
          <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 13V3.5M3.8 7.5L8 3.3l4.2 4.2" />
          </svg>
        </button>
      </div>
    </>
  );
}

export type Thought = { id: string; text: string };

/** Everything you've set down so far, newest last */
export function Thoughts({ items, onRemove, empty }: { items: Thought[]; onRemove: (id: string) => void; empty: string }) {
  if (!items.length) return <p className="py-2 text-body text-muted">{empty}</p>;
  return (
    <ul aria-label="Out of your head">
      {items.map((item) => (
        <li key={item.id} className="quiet-in flex items-center gap-3">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-life" />
          <span className="min-w-0 flex-1 py-1.5 text-body wrap-anywhere">{item.text}</span>
          <IconButton size="sm" label={`Remove ${item.text}`} icon={<Icon name="close" size={14} />} onClick={() => onRemove(item.id)} />
        </li>
      ))}
    </ul>
  );
}

/** Gentle prompts for when nothing comes to mind, one at a time */
export function useNudge(nudges: string[]) {
  const [at, setAt] = useState(-1);
  return { nudge: at < 0 ? "" : `${nudges[at % nudges.length]}?`, next: () => setAt(at + 1), clear: () => setAt(-1) };
}
