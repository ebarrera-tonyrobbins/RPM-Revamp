"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { makeResult, removeBlock } from "@/lib/data/actions";
import { findBlock } from "@/lib/data/select";
import { getData, quietly } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { MakeResult } from "./make-result";

/** Straight to a Result, without capturing anything first. It asks the question the course asks for a week. */
export function NewResult({ week, name }: { week: Day; /** "this week", in the middle of a sentence */ name: string }) {
  const [id, setId] = useState<string | null>(null);
  const start = () => {
    let made = "";
    quietly((draft) => void (made = makeResult(draft)));
    setId(made);
  };
  const close = () => {
    const block = findBlock(getData()!, id);
    setId(null);
    // Opened and left without a word
    if (block && !block.result.trim() && !block.purpose.trim() && !block.actions.length) quietly((draft) => removeBlock(draft, block.id));
  };
  return (
    <>
      <button type="button" aria-label={`Add a Result to ${name}`} onClick={start} className="press -mx-2 flex min-h-13 cursor-pointer items-center gap-2.5 rounded-control px-2 text-left text-body text-pretty text-muted hover:bg-subtle hover:text-ink">
        <Icon name="plus" />
        What&apos;s one of the most important Results for {name}?
      </button>
      {id && <MakeResult id={id} week={week} onClose={close} />}
    </>
  );
}
