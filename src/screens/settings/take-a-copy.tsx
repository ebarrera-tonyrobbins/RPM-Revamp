"use client";

import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { say, useData } from "@/lib/data/store";
import { format } from "@/lib/dates";
import { giveFile } from "./give-file";
import { Say } from "./part";
import { exportAll, exportReadable } from "./transfer";

/** Gives them everything they have, and says where it went */
export function CopyButton({ label, readable, primary }: { label: string; /** A file for people, not for RPM */ readable?: boolean; primary?: boolean }) {
  const data = useData();
  const give = () => {
    const copy = (readable ? exportReadable : exportAll)(data);
    giveFile(copy);
    say(`${copy.name} is with your downloads`);
  };
  return (
    <Button variant={primary ? "primary" : "secondary"} icon={<Icon name="download" />} onClick={give}>
      {label}
    </Button>
  );
}

export function TakeACopy() {
  const ui = useUi();
  const { imports } = useData();
  return (
    <>
      <Say>A full copy can come back into RPM, here or on another device. The one to read opens anywhere.</Say>
      <div className="flex flex-wrap gap-2">
        <CopyButton label="Take a full copy" />
        <CopyButton label="Take one to read" readable />
      </div>
      <div className="mt-3 flex flex-col items-start gap-3">
        <Say>Have a copy, or plans from somewhere else?</Say>
        <Button variant="secondary" icon={<Icon name="upload" />} onClick={() => ui.go("/import")}>
          Bring in your plans
        </Button>
        {imports.length > 0 && (
          <div className="mt-1 w-full">
            <h4 className="text-label text-muted">Brought in before</h4>
            <ul className="mt-1">
              {[...imports].reverse().map((one) => (
                <li key={one.id} className="flex flex-wrap justify-between gap-x-6 py-1.5 text-body">
                  <span className="min-w-0 wrap-anywhere">{one.source || "Your plans"}</span>
                  <span className="text-label text-muted">
                    {one.count === 1 ? "1 thing" : `${one.count} things`}, {format(one.on, { month: "long", day: "numeric", year: "numeric" })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
