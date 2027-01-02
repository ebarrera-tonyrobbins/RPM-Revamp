"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Page } from "@/components/shared/page";
import { replaceAll, useData } from "@/lib/data/store";
import { recordsOf } from "@/lib/transfer";
import { Choose } from "./choose";
import { Done } from "./done";
import { Preview } from "./preview";
import { useDrop } from "./use-drop";
import { useFile } from "./use-file";

/** Brings in someone's plans from the old RPM software, or from a file this app made */
export function ImportScreen() {
  const data = useData();
  const file = useFile(data);
  const over = useDrop(file.choose, file.paste);
  const done = useSearchParams().get("done");
  const record = recordsOf(data).find((one) => one.id === done);
  const { look, sorted, next } = file;
  // Once it's in, this page starts again. Undo brings the preview back, the way they left it.
  const [brought, setBrought] = useState<{ id: string; found: unknown } | null>(null);
  const isIn = brought && brought.found === look?.found && data.imports.some((one) => one.id === brought.id);
  const at = (search: string) => window.history.replaceState(null, "", `/import${search}`);

  if (record) return <Done record={record} onOut={() => at("")} />;
  return (
    <Page title="Bring in your plans" back={data.welcomed ? undefined : { label: "the start", path: "/welcome?path=rpm" }}>
      {look && sorted && next && !isIn ? (
        <Preview
          seen={{ sorted, next, choices: look.choices, change: file.change }}
          source={look.source}
          less={look.less}
          room={file.room}
          onOther={file.clear}
          onBring={() => {
            replaceAll(next.data, "Your plans are in");
            file.forget();
            // Only a change to what was already here has nothing of its own to show
            if (next.data.imports.some((one) => one.id === next.record.id)) {
              setBrought({ id: next.record.id, found: look.found });
              at(`?done=${next.record.id}`);
            } else file.clear();
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      ) : (
        <Choose file={file} over={over} />
      )}
    </Page>
  );
}
