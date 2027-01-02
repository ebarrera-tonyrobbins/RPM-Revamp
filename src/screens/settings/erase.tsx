"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { eraseAll, say, useData } from "@/lib/data/store";
import { OwnPage } from "./own-page";
import { CopyButton } from "./take-a-copy";
import { whatGoes } from "./words";

const WORD = "delete";

/** Half-written words are kept apart from the data, so they have to go too */
function forgetDrafts() {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith("rpm-")) sessionStorage.removeItem(key);
  } catch {
    // Without access there was nothing to keep them in
  }
}

/** The one thing in RPM that can't be undone. It says what goes, offers a copy, and asks for one word. */
export function EraseScreen() {
  const data = useData();
  const [word, setWord] = useState("");
  const sure = word.trim().toLowerCase() === WORD;
  const erase = async () => {
    forgetDrafts();
    await eraseAll();
    say("Everything is deleted");
  };
  return (
    <OwnPage title="Delete everything">
      <div className="max-w-[36rem]">
        <p className="text-heading font-medium tracking-tight text-pretty">This is the one thing in RPM you can&rsquo;t undo.</p>
        <section aria-labelledby="goes" className="mt-8">
          <h2 id="goes" className="text-label text-muted">
            What goes, from this browser
          </h2>
          <ul className="mt-2">
            {whatGoes(data).map((line) => (
              <li key={line} className="py-1 text-title text-pretty">
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-label text-pretty text-muted">Copies you&rsquo;ve taken stay with you. So do reminders you added to your own calendar.</p>
        </section>
        <section aria-labelledby="copy" className="mt-10">
          <h2 id="copy" className="text-title font-medium tracking-tight">
            Take a copy first
          </h2>
          <p className="mt-1 mb-4 text-body text-pretty text-muted">If you ever want your plans back, this file is the only way.</p>
          <CopyButton primary label="Take a full copy" />
        </section>
        <form
          className="mt-12 border-t border-line pt-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (sure) void erase();
          }}
        >
          <h2 className="text-title font-medium tracking-tight">Then, if you&rsquo;re sure</h2>
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <TextField
              size="lg"
              className="w-56 max-w-full"
              label={`Type the word ${WORD}`}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <Button type="submit" variant="destructive" disabled={!sure}>
              Delete everything
            </Button>
          </div>
        </form>
      </div>
    </OwnPage>
  );
}
