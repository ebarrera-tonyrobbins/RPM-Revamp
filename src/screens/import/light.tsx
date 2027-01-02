import { useEffect, useRef, type ReactNode } from "react";
import { Lit } from "@/components/shared/lit";

/** The one light of this page, with the one thing to read and do right now */
export function Light({ up, above, title, children, actions, label, news }: { up: number; above?: ReactNode; title: string; children?: ReactNode; actions: ReactNode; label: string; /** It just came up. Whoever uses the keyboard goes on from here, unless they're already somewhere else. */ news?: boolean }) {
  const words = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (news && (!document.activeElement || document.activeElement === document.body)) words.current?.focus({ preventScroll: true });
  }, [news, title]);
  return (
    <Lit up={up} aria-label={label} className="life-dusk flex min-h-[25rem] flex-col px-5 pt-6 pb-7 md:min-h-[22rem] md:px-10 md:pt-9 md:pb-10">
      {above && <p className="truncate text-label md:max-w-[60%]">{above}</p>}
      <div className="mt-auto pt-24 md:max-w-[62%] md:pt-8">
        <h2 ref={words} tabIndex={-1} className="text-result font-medium tracking-tight text-pretty wrap-anywhere outline-none">
          {title}
        </h2>
        {children && <div className="mt-3 flex flex-col gap-2 text-title text-pretty wrap-anywhere">{children}</div>}
        <div className="mt-7 flex items-center gap-2 max-md:flex-col max-md:items-stretch">{actions}</div>
      </div>
    </Lit>
  );
}
