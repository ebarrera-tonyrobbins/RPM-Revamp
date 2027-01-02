"use client";

import { useMemo, useState } from "react";
import { SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { update, useData } from "@/lib/data/store";
import { recordsOf, stillHere, takeOut, touchedIn, type ImportRecord } from "@/lib/transfer";
import { count, dated, many } from "./words";

/** What was brought in earlier. Any of it can go out again. */
export function Before() {
  const data = useData();
  const [asked, setAsked] = useState<string | null>(null);
  const all = recordsOf(data).toReversed();
  const record = all.find((one) => one.id === asked);
  return (
    <section>
      <SectionTitle>Brought in before</SectionTitle>
      <ul>
        {all.map((one) => (
          <li key={one.id} className="flex items-center gap-3 border-b border-line py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-body">{one.source || "A file"}</p>
              <p className="text-label text-muted">
                {dated(one.on)}, {many(one.count, "thing")}
              </p>
            </div>
            <Button size="sm" variant="secondary" aria-label={`Take out ${one.source || "a file"} from ${dated(one.on)}`} onClick={() => setAsked(one.id)}>
              Take out
            </Button>
          </li>
        ))}
      </ul>
      {record && <TakeOut record={record} onClose={() => setAsked(null)} />}
    </section>
  );
}

const SHOWN = 6;
/** Says what goes and what would stay, before anything happens */
export function TakeOut({ record, onClose, onDone }: { record: ImportRecord; onClose: () => void; onDone?: () => void }) {
  const data = useData();
  const [all, setAll] = useState(false);
  const { total, touched } = useMemo(() => ({ total: stillHere(data, record).length, touched: touchedIn(data, record) }), [data, record]);
  const goes = all ? total : total - touched.length;
  const one = touched.length === 1;
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Take out what came on ${dated(record.on)}?`}
      description={`${goes ? `${many(goes, "thing")} ${goes === 1 ? "goes" : "go"}` : "Nothing goes"}. ${touched.length ? "" : "You haven't changed any of it since. "}What you wrote here yourself stays.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep it all
          </Button>
          <Button
            disabled={!goes && touched.length > 0}
            onClick={() => {
              update((draft) => takeOut(draft, record.id, all), goes ? `${many(goes, "thing")} taken out` : "Taken off the list");
              onClose();
              onDone?.();
            }}
          >
            Take {goes === 1 ? "it" : "them"} out
          </Button>
        </>
      }
    >
      {touched.length > 0 && (
        <div>
          <p className="text-body font-medium">{one ? "You've used this since" : "You've used these since"}
            {all ? "" : one ? ", so it stays" : ", so they stay"}</p>
          <ul className="mt-1">
            {touched.slice(0, SHOWN).map((thing) => (
              <li key={`${thing.kind}-${thing.id}`} className="border-b border-line py-2.5">
                <p dir="auto" className="line-clamp-2 text-body wrap-anywhere">{thing.name}</p>
                <p dir="auto" className="text-label text-muted">{thing.why}</p>
              </li>
            ))}
          </ul>
          {touched.length > SHOWN && <p className="pt-2.5 text-label text-muted">And {count(touched.length - SHOWN)} more.</p>}
          <div className="mt-4">
            <Checkbox label={one ? "Take it out too" : "Take these out too"} checked={all} onChange={(e) => setAll(e.target.checked)} />
          </div>
        </div>
      )}
    </Dialog>
  );
}
