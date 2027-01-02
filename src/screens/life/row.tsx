import type { ReactNode } from "react";
import { Tip } from "@/components/shared/tip";
import type { TipId } from "@/lib/learn/tips";

/** One of the seven parts: its name at the side, the person's words beside it */
export function Row({ title, tip, children }: { title: string; tip?: TipId; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-x-8 gap-y-4 border-t border-line py-7 first:border-0 md:grid-cols-[11rem_minmax(0,1fr)] md:py-9">
      <h2 className="text-title font-medium tracking-tight text-pretty">
        {title}
        {tip && (
          <span className="ml-1 inline-flex h-0 items-center align-middle">
            <Tip id={tip} />
          </span>
        )}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
