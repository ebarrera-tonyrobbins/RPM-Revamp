"use client";

import type { ReactNode } from "react";
import type { Block } from "@/lib/data/types";
import { colorOf, handedOver, nameOfBlock, withWhom } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { CategoryLabel } from "./category";
import { useUi } from "./ui-context";

/** A Result in a list. Its why is always right under it. */
export function ResultRow({ block, aside, children, onOpen }: { block: Block; /** To the right, like a button */ aside?: ReactNode; /** A last quiet line */ children?: ReactNode; onOpen?: () => void }) {
  const data = useData();
  const ui = useUi();
  const handoff = block.achievedOn ? undefined : handedOver(data, block.id);
  return (
    <div className={`${colorOf(data, block.categoryId)} flex items-start gap-3`}>
      <button type="button" onClick={onOpen ?? (() => ui.openResult(block.id))} className="press -m-2 min-w-0 flex-1 cursor-pointer rounded-control p-2 text-left hover:bg-subtle">
        <span dir="auto" className={`block text-body font-medium text-pretty wrap-anywhere ${block.achievedOn ? "text-muted" : ""}`}>{nameOfBlock(block)}</span>
        <span dir="auto" className="mt-0.5 block text-label text-pretty wrap-anywhere text-muted">{block.purpose || "Why is it a must? Open it and say so."}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption wrap-anywhere text-muted">
          <CategoryLabel id={block.categoryId} />
          {handoff && <span>{withWhom(data, handoff)}</span>}
          {children}
        </span>
      </button>
      {aside && <div className="flex shrink-0 items-center gap-1">{aside}</div>}
    </div>
  );
}
