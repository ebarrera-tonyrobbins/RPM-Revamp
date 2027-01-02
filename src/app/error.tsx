"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { savedRaw } from "@/lib/data/storage";
import { today } from "@/lib/dates";
import { giveFile } from "@/lib/give-file";

/** A screen broke. What they wrote is still saved, and they can always take it with them. */
export default function Broken({ error, retry }: { error: unknown; retry: () => void }) {
  const [raw] = useState(savedRaw);
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5">
      <h1 className="text-result font-medium tracking-tight text-balance">This page didn&rsquo;t open</h1>
      <p className="text-muted">That&rsquo;s on us, not on you. {raw ? "What you wrote is still saved in this browser." : ""}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button onClick={retry}>Try again</Button>
        {/* A whole new page on purpose: whatever broke is gone with the old one */}
        {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
        <Button variant="secondary" onClick={() => window.location.assign("/today")}>
          Go to Today
        </Button>
        {raw && (
          <Button variant="ghost" onClick={() => giveFile({ name: `rpm-copy-${today()}.json`, text: raw })}>
            Download a copy
          </Button>
        )}
      </div>
    </main>
  );
}
