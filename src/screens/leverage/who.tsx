"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useData } from "@/lib/data/store";

/** Choose someone, or type a new name. Enter is enough. */
export function Who({ id, chosen, onChoose }: { /** Of the name field */ id: string; /** A name, so someone new doesn't have to be saved yet */ chosen: string; onChoose: (name: string) => void }) {
  const { people } = useData();
  const [text, setText] = useState("");
  const names = people.map((person) => person.name.trim()).filter(Boolean);
  const all = !chosen || names.includes(chosen) ? names : [...names, chosen];
  const add = (e: FormEvent) => {
    e.preventDefault();
    const name = text.trim();
    if (!name) return;
    onChoose(names.find((one) => one.toLowerCase() === name.toLowerCase()) ?? name);
    setText("");
  };
  return (
    <div className="flex flex-col gap-3">
      {all.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {all.map((name) => (
            <li key={name} className="max-w-full">
              <button
                type="button"
                aria-pressed={name === chosen}
                onClick={() => onChoose(name === chosen ? "" : name)}
                className={`press min-h-11 max-w-full cursor-pointer truncate rounded-full px-4 text-label md:min-h-9 ${name === chosen ? "bg-life font-medium text-white" : "shadow-[inset_0_0_0_1px_var(--aui-border)] hover:bg-subtle"}`}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="flex items-center gap-2">
        <TextField dir="auto" id={id} className="flex-1" aria-label="Someone new" placeholder={names.length ? "Someone new" : "Their name"} autoComplete="off" value={text} enterKeyHint="done" onChange={(e) => setText(e.target.value)} />
        {text.trim() && (
          <Button type="submit" variant="secondary">
            Add
          </Button>
        )}
      </form>
    </div>
  );
}
