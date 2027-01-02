"use client";

import { useId, useState } from "react";
import { CategoryPicker } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useDictation } from "@/components/shared/use-dictation";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { addWin } from "@/lib/data/actions";
import { colorOf, findCategory } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Day, Win } from "@/lib/data/types";
import { bigText, Face, useKept } from "../today/bits";
import { capital } from "../today/day";
import { dateOf, onDate } from "./entries";
import { PastDay } from "./past-day";
import { hasDraft } from "@/components/shared/use-draft";

const KEY = "journal";
/** Words that were being written when the page closed */
export const hasKept = () => hasDraft(KEY);

/** A win or a magic moment, written right on the light. It stays open, so the next one can follow. */
export function Write({ onDone }: { /** Leaves writing. Not there while the Journal is empty. */ onDone?: () => void }) {
  const data = useData();
  const now = useToday();
  const field = useId();
  const [text, setText] = useKept(KEY);
  const [picked, setPicked] = useState<Day | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const day = picked ?? now;
  const talk = useDictation((heard) => setText(text ? `${text} ${heard}` : capital(heard)));
  const question = `What was great ${onDate(day, now)}?`;
  // The very first one goes straight to the light, and then there is no field to go back to
  const back = () => requestAnimationFrame(() => (document.getElementById(field) ?? document.getElementById("journal-add"))?.focus());
  const keep = (kind: Win["kind"]) => {
    if (!text.trim()) return;
    update((draft) => addWin(draft, text.trim(), kind, { day, categoryId }), `${kind === "win" ? "Your win" : "Your moment"}${day === now ? "" : ` from ${dateOf(day, now).replace("Y", "y")}`} is kept`);
    setText("");
    back();
  };

  return (
    <div
      className={colorOf(data, categoryId)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && (e.target as HTMLElement).id === field) onDone?.();
      }}
    >
      <Face
        label={question}
        up={0.5}
        className="min-h-[22rem]!"
        small={
          <>
            <PastDay day={day} onChange={setPicked} onDone={back} />
            <CategoryPicker value={categoryId} allowNone onChange={(id) => (setCategoryId(id), back())}>
              <span className="truncate">{findCategory(data, categoryId)?.name || "Part of life"}</span>
              <Icon name="down" size={12} />
            </CategoryPicker>
          </>
        }
        actions={
          text.trim() ? (
            <>
              <Button size="lg" onClick={() => keep("moment")}>
                A magic moment
              </Button>
              <Button size="lg" variant="secondary" onClick={() => keep("win")}>
                A win
              </Button>
            </>
          ) : (
            onDone && (
              <Button variant="ghost" className="-ml-3.5!" onClick={onDone}>
                Done
              </Button>
            )
          )
        }
      >
        <div className="flex items-start gap-1 [--aui-placeholder:#fff]">
          <h2 className="min-w-0 flex-1">
            <InlineText id={field} autoFocus={Boolean(onDone)} label={question} placeholder={question} value={text} onChange={setText} onDone={() => keep("moment")} className={bigText(text || question)} />
          </h2>
          {talk.can && <IconButton variant="ghost" className="shrink-0" aria-pressed={talk.on} label={talk.on ? "Stop listening" : "Say it instead"} icon={<Icon name={talk.on ? "stop" : "mic"} size={18} />} onClick={talk.toggle} />}
        </div>
        {(talk.on || talk.problem) && (
          <p role="status" className="text-label">
            {talk.problem || talk.saying || "Listening"}
          </p>
        )}
        {!text.trim() && !talk.on && (
          <p className="text-label text-pretty">
            A win, or a moment you want to remember. <Tip id="moments" />
          </p>
        )}
      </Face>
    </div>
  );
}
