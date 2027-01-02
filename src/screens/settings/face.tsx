"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/shared/icon";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { useData } from "@/lib/data/store";
import { change } from "./change";
import { photoOf, shrink, withPhoto } from "./photo";

const ROUND = "press relative flex size-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-white/16 text-heading font-medium ring-1 ring-white/30 ring-inset hover:bg-white/24";

/** Their photo, or the first letter of their name. Pressing it is how you change it. */
export function Face() {
  const { settings } = useData();
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState(false);
  const photo = photoOf(settings);
  const choose = () => input.current?.click();
  const take = async (file?: File) => {
    if (!file) return;
    try {
      const next = await shrink(file);
      setProblem(false);
      change(withPhoto(next));
    } catch {
      setProblem(true);
    }
  };
  const letter = [...settings.name.trim()][0]?.toUpperCase();
  return (
    <div className="flex items-center gap-4">
      <input ref={input} type="file" accept="image/*" hidden aria-label="Your photo" onChange={(e) => (void take(e.target.files?.[0]), (e.target.value = ""))} />
      {photo ? (
        <DropdownMenu
          aria-label="Your photo"
          items={[
            { label: "Choose another photo", icon: <Icon name="upload" />, onSelect: choose },
            { label: "Remove the photo", icon: <Icon name="trash" />, onSelect: () => change(withPhoto(""), "Your photo is removed") },
          ]}
          trigger={({ triggerProps }) => (
            <button type="button" {...triggerProps} aria-label="Your photo. Change it" className={ROUND}>
              {/* eslint-disable-next-line @next/next/no-img-element -- it lives in this browser, so there's nothing to optimize */}
              <img src={photo} alt="" className="size-full object-cover" />
            </button>
          )}
        />
      ) : (
        <button type="button" aria-label="Add a photo" title="Add a photo" onClick={choose} className={ROUND}>
          {letter ?? <Icon name="person" size={24} />}
        </button>
      )}
      {problem && (
        <p role="status" className="max-w-60 text-label text-pretty">
          This picture can&rsquo;t be opened here. Try a JPG or a PNG.
        </p>
      )}
    </div>
  );
}
