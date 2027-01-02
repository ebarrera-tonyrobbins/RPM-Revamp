"use client";

import { useRef, useState } from "react";
import { Fold } from "@/components/shared/fold";
import { useDraft } from "@/components/shared/use-draft";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/text-area";
import { useData } from "@/lib/data/store";
import { Before } from "./before";
import { Light } from "./light";
import type { Open } from "./use-file";

/** Choose a file, drop it, or paste what's in it. A problem is told in the same place, with what to do next. */
export function Choose({ file, over }: { file: Open; over: boolean }) {
  const data = useData();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useDraft("import-paste");
  const [pasting, setPasting] = useState(Boolean(text));
  const { trouble, reading } = file;
  const pick = () => input.current?.click();

  return (
    <>
      <input
        ref={input}
        type="file"
        aria-label="Choose your file"
        accept=".json,.csv,.tsv,.txt,application/json,text/csv,text/plain"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const chosen = e.target.files?.[0];
          // The same file can be chosen again after it was fixed
          e.target.value = "";
          if (chosen) void file.choose(chosen);
        }}
      />
      <div role={trouble && !over && !reading ? "alert" : undefined}>
        <Light
          label="Your file"
          news={Boolean(trouble) && !reading}
          up={over ? 1 : reading ? 0.7 : 0.35}
          title={over ? "Let go, and we'll look inside." : reading ? "Reading your file…" : (trouble?.title ?? "Your plans come with you.")}
          actions={
            <>
              <Button size="lg" onClick={pick} disabled={reading}>
                {trouble ? "Choose another file" : "Choose a file"}
              </Button>
              {!pasting && (
                <Button size="lg" variant="ghost" onClick={() => setPasting(true)} disabled={reading}>
                  Paste text instead
                </Button>
              )}
            </>
          }
        >
          {!over && !reading && <p>{trouble?.text ?? <><span className="pointer-coarse:hidden">Drop your file here, or choose it. </span>You see everything first, and nothing is added until you say so.</>}</p>}
        </Light>
      </div>

      {pasting && (
        <form
          className="settle mt-8 flex flex-col items-start gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) void file.paste(text, () => setText(""));
          }}
        >
          <TextArea
            className="w-full"
            label="Paste what's in your file"
            autoFocus
            minRows={5}
            maxRows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onSubmitShortcut={(value) => value.trim() && void file.paste(value, () => setText(""))}
          />
          <div className="flex gap-2">
            <Button type="submit" variant="secondary" disabled={!text.trim() || reading}>
              Look inside
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setText("");
                setPasting(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="mt-8 flex flex-col gap-10 md:mt-10">
        <Fold label="Where do I get my file?">
          <dl className="flex max-w-[38rem] flex-col gap-5 text-body text-pretty">
            <div>
              <dt className="font-medium">From the RPM app</dt>
              <dd className="mt-0.5 text-muted">It can save your blocks as a file that ends in .csv. Your Results, purposes and actions are in there. People, captured items and your calendar come along once the RPM team gives you a full file, ending in .json.</dd>
            </div>
            <div>
              <dt className="font-medium">From here</dt>
              <dd className="mt-0.5 text-muted">A file you saved from Settings has everything in it, and comes back exactly as it was.</dd>
            </div>
            <div>
              <dt className="font-medium">Who sees it</dt>
              <dd className="mt-0.5 text-muted">Nobody. It&apos;s read right here in your browser and isn&apos;t sent anywhere.</dd>
            </div>
          </dl>
        </Fold>
        {data.imports.length > 0 && !data.sample && <Before />}
      </div>
    </>
  );
}
