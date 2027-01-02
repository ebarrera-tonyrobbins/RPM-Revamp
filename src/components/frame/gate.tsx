"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AlertDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { eraseAll, useStore } from "@/lib/data/store";
import { today } from "@/lib/dates";

/** Gives the person a file. Used for export, and to rescue data that couldn't be read. */
export function download(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Waits for the person's data before showing a screen, and keeps light, dark and motion in step with their settings */
export function Gate({ children }: { children: ReactNode }) {
  const { data, status, raw } = useStore();
  const [asking, setAsking] = useState(false);
  const theme = data?.settings.theme;
  const motion = data?.settings.motion;

  useEffect(() => {
    if (!theme) return;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && system.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", dark ? "#131211" : "#f6f5f2"));
    };
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [theme]);
  useEffect(() => {
    if (motion) document.documentElement.dataset.motion = motion;
  }, [motion]);

  if (status === "unreadable")
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5">
        <h1 className="text-result font-medium tracking-tight text-balance">Your plans are here, but this version can&rsquo;t read them</h1>
        <p className="text-muted">Nothing was changed or deleted. Download a copy first, so it&rsquo;s safe. Then you can start again.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {raw && <Button onClick={() => download(`rpm-copy-${today()}.json`, raw)}>Download a copy</Button>}
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button variant="ghost" onClick={() => setAsking(true)}>
            Start again
          </Button>
        </div>
        <AlertDialog
          open={asking}
          onOpenChange={setAsking}
          title="Start again with nothing?"
          description="This erases what's saved in this browser. It can't be undone, so download a copy first."
          confirmLabel="Erase and start again"
          cancelLabel="Keep it"
          danger
          onConfirm={eraseAll}
        />
      </main>
    );
  if (!data)
    return (
      <div role="status" aria-label="Opening your plans" className="mx-auto flex w-full max-w-[52rem] flex-col gap-4 px-4 pt-20 md:px-8 md:pt-28">
        <Skeleton height={34} width={180} />
        <Skeleton height={280} radius={20} />
        <Skeleton height={22} width="70%" />
        <Skeleton height={22} width="45%" />
      </div>
    );
  return children;
}
