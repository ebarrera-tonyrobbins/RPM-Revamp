"use client";

import { useState, type FormEvent } from "react";
import { useWait } from "@/components/shared/ai";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { ask, offered, useAi } from "@/lib/ai/client";
import type { Block } from "@/lib/data/types";
import { duration } from "@/lib/dates";
import { mustMinutes, openMusts } from "./day";

/** In the order they have: what fits in the time that's left */
export function thatFit(blocks: Block[], room: number): string[] {
  let left = room;
  return blocks.flatMap((block) => {
    const need = mustMinutes([block]);
    if (need > left) return [];
    left -= need;
    return [block.id];
  });
}

/** When even the musts are too much. They say how the day is, and get a suggestion they can still change. */
export function WhatFits({ blocks, room, onKeep }: { /** Results with a must, most important first */ blocks: Block[]; room: number; onKeep: (ids: string[]) => void }) {
  const { on } = useAi();
  const { during } = useWait();
  const [day, setDay] = useState("");
  const [busy, setBusy] = useState(false);
  const [because, setBecause] = useState("");
  const tight = room > 0 && mustMinutes(blocks) > room;
  const fit = thatFit(blocks, room);
  if (blocks.length < 2) return null;

  const byRules = () => {
    onKeep(fit);
    setBecause(fit.length ? `This is what fits in ${duration(room)}, starting from the top.` : `Nothing here fits in ${duration(room)}. Everything gets another day.`);
  };
  const look = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const results = blocks.map((block) => ({ result: block.result, purpose: block.purpose, musts: openMusts(block).map(({ text, minutes }) => ({ text, minutes })) }));
    const answer = await during((signal) => ask("rough", { day, minutes: Math.min(Math.max(room, 0), 1440), results }, { signal }));
    setBusy(false);
    if (!answer) return byRules();
    onKeep([...new Set(answer.stays)].flatMap((at) => blocks[at]?.id ?? []));
    setBecause(offered([answer.because], day)[0] ?? "");
  };

  return (
    <div className="text-body">
      {on ? (
        <form onSubmit={look} className="flex items-end gap-2">
          <TextField className="min-w-0 flex-1" label="How is the day?" placeholder="I'm ill, and I've got about an hour" value={day} enterKeyHint="go" onChange={(e) => setDay(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={busy}>
            {busy ? "Looking…" : "See what fits"}
          </Button>
        </form>
      ) : (
        tight && (
          <Button size="sm" variant="secondary" onClick={byRules}>
            Keep only what fits in {duration(room)}
          </Button>
        )
      )}
      {because && (
        <p role="status" key={because} className="settle mt-3 text-pretty">
          {because} <span className="text-muted">Nothing has changed yet. Move anything you see differently.</span>
        </p>
      )}
    </div>
  );
}
