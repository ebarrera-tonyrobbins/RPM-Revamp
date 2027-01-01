"use client";

import { useLayoutEffect, useRef } from "react";
import { Star } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { type Action, type Block, type Chunk } from "@/lib/rpm";

const GLIDE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function GroupStep({ chunks, onChange, onStart }: { chunks: Chunk[]; onChange: (chunks: Chunk[]) => void; onStart: (chunk: Chunk) => void }) {
  const board = useRef<HTMLDivElement>(null);
  /** Where each thought was last drawn, so it can glide to its new place */
  const places = useRef(new Map<string, DOMRect>());

  // First visit: thoughts start as one pile in the middle, then glide into groups. Later: a moved thought glides over.
  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const first = places.current.size === 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const middle = root.getBoundingClientRect();
    const next = new Map<string, DOMRect>();
    root.querySelectorAll<HTMLElement>("[data-thought]").forEach((el, i) => {
      const box = el.getBoundingClientRect();
      next.set(el.dataset.thought!, box);
      if (still) return;
      const from = first
        ? { left: middle.left + (middle.width - box.width) / 2, top: middle.top + i * 44 }
        : places.current.get(el.dataset.thought!);
      if (!from || (Math.abs(from.left - box.left) < 1 && Math.abs(from.top - box.top) < 1)) return;
      const start = `translate(${from.left - box.left}px, ${from.top - box.top}px)`;
      el.animate(
        first ? [{ transform: start }, { transform: start, offset: 0.4 }, { transform: "none" }] : [{ transform: start }, { transform: "none" }],
        { duration: first ? 1500 : 320, delay: first ? i * 60 : 0, easing: GLIDE, fill: "backwards" },
      );
    });
    if (first && !still) {
      root.querySelectorAll<HTMLElement>("[data-frame]").forEach((el) => {
        el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 1500, fill: "backwards" });
      });
    }
    places.current = next;
  }, [chunks]);

  const move = (item: Action, to: string) =>
    onChange(
      chunks
        .map((chunk) => {
          const items = chunk.items.filter((other) => other.id !== item.id);
          return { ...chunk, items: chunk.id === to ? [...items, item] : items };
        })
        .filter((chunk) => chunk.items.length > 0),
    );

  return (
    <div ref={board} className="flex flex-wrap justify-center gap-4">
      {chunks.map((chunk) => (
        <div key={chunk.id} className={`relative flex w-full flex-col rounded-card p-6 sm:w-75 ${chunks.length === 4 ? "lg:w-62" : ""}`}>
          <div data-frame className="absolute inset-0 rounded-card bg-surface shadow-xl" />
          <h2 data-frame className="relative text-title font-semibold">
            {chunk.title}
          </h2>
          <ul className="relative my-4 flex flex-1 flex-col gap-1">
            {chunk.items.map((item) => (
              <li key={item.id} data-thought={item.id} className="z-10 flex min-h-10 items-center gap-2 rounded-small bg-subtle pl-3 text-label">
                <span className="min-w-0 flex-1 py-2 wrap-anywhere">{item.text}</span>
                {chunks.length > 1 && (
                  <DropdownMenu
                    align="end"
                    title="Move to"
                    items={chunks.filter((other) => other.id !== chunk.id).map((other) => ({ label: other.title, onSelect: () => move(item, other.id) }))}
                    trigger={({ triggerProps }) => (
                      <Button size="sm" variant="ghost" {...triggerProps} aria-label={`Move ${item.text}`}>
                        Move
                      </Button>
                    )}
                  />
                )}
              </li>
            ))}
          </ul>
          <div data-frame className="relative">
            <Button onClick={() => onStart(chunk)} aria-label={`Start with ${chunk.title}`}>
              Start here
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Star the few actions that matter most */
export function MustList({ draft, onChange }: { draft: Block; onChange: (draft: Block) => void }) {
  const toggle = (id: string) =>
    onChange({ ...draft, actions: draft.actions.map((action) => (action.id === id ? { ...action, must: !action.must } : action)) });
  return (
    <ul className="flex flex-col gap-2">
      {draft.actions.map((action) => (
        <li key={action.id}>
          <button
            type="button"
            aria-pressed={action.must}
            onClick={() => toggle(action.id)}
            className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-control border px-4 py-3 text-left text-body outline-offset-2 outline-ink transition-colors focus-visible:outline-2 ${
              action.must ? "border-life bg-life font-semibold text-white" : "border-line bg-surface hover:border-line-strong"
            }`}
          >
            <span className="min-w-0 flex-1 wrap-anywhere">{action.text}</span>
            <span className={`flex items-center gap-1 text-label ${action.must ? "" : "text-muted"}`}>
              <Star filled={action.must} /> Must
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
