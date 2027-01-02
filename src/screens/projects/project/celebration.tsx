"use client";

import { useEffect, useRef } from "react";
import { Atmosphere } from "@/components/shared/atmosphere";
import { Button } from "@/components/ui/button";
import { colorOf } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { nameOfProject, partsOf } from "../data/read";
import { many } from "../words";

/** The same moment as a reached Result, in components/shared/celebration.tsx. That one only takes a Result, so a project has its own. */
export function Celebration({ project, onClose }: { project: Project; onClose: () => void }) {
  const data = useData();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  const left = partsOf(data, project).open.length;
  const name = nameOfProject(project);
  return (
    <dialog ref={dialog} onClose={onClose} aria-label="You got what you were after" className={`${colorOf(data, project.categoryId)} lit bloom fixed! inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 backdrop:bg-transparent`}>
      <Atmosphere up={1} />
      <div className="mx-auto flex h-full max-w-2xl flex-col justify-end gap-5 overflow-y-auto px-6 pt-16 pb-[calc(3rem+env(safe-area-inset-bottom))] md:mx-0 md:justify-center md:pl-[8vw]">
        <p className="settle text-title" style={{ animationDelay: "350ms" }}>
          {data.settings.name ? `You did it, ${data.settings.name}.` : "You did it."}
        </p>
        <h2 className={`settle ${name.length > 90 ? "text-result" : "text-display"} font-medium tracking-tight text-balance wrap-anywhere`} style={{ animationDelay: "450ms" }}>
          {name}
        </h2>
        {project.purpose && (
          <p className="settle max-w-prose text-title text-pretty wrap-anywhere" style={{ animationDelay: "600ms" }}>
            {project.purpose}
          </p>
        )}
        <div className="settle mt-4 flex flex-col items-start gap-4" style={{ animationDelay: "800ms" }}>
          {left > 0 && (
            <p className="text-label">
              {many(left, "Result")} {left === 1 ? "is" : "are"} left over, and that&apos;s fine. You got what you were after.
            </p>
          )}
          <Button size="lg" autoFocus onClick={() => dialog.current?.close()}>
            Keep going
          </Button>
        </div>
      </div>
    </dialog>
  );
}
