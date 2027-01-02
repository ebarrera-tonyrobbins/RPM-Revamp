"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { sampleData } from "@/lib/data/sample";
import { replaceAll, update } from "@/lib/data/store";

export function WelcomeScreen() {
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-5">
      <h1 className="text-display font-medium tracking-tight text-balance">What&rsquo;s on your mind?</h1>
      <p className="text-title text-muted">The first visit is being built.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="lg"
          onClick={() => {
            update((draft) => void (draft.welcomed = true));
            router.push("/today");
          }}
        >
          Start with nothing
        </Button>
        <Button
          size="lg"
          variant="secondary"
          onClick={() => {
            replaceAll(sampleData());
            router.push("/today");
          }}
        >
          Look around first
        </Button>
      </div>
    </main>
  );
}
