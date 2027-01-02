import type { ReactNode } from "react";
import { Icon } from "@/components/shared/icon";

/** A part that's behind: its name, and what they said there. Press it to open it again. */
export function Folded({ id, name, line, why, none, strong, onOpen }: { id: string; name: string; line: string; why?: string; none: string; /** Their vision reads a little larger */ strong?: boolean; onOpen: () => void }) {
  return (
    <button type="button" id={id} onClick={onOpen} aria-expanded={false} className="press group -mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-center gap-4 rounded-control px-3 py-3 text-left hover:bg-subtle">
      <span className="min-w-0 flex-1 md:flex md:items-baseline md:gap-4">
        <span className="block shrink-0 text-label text-muted md:w-32">{name}</span>
        <span className="block min-w-0 flex-1 wrap-anywhere">
          <span className={`line-clamp-2 ${!line ? "text-body text-muted" : strong ? "text-title font-medium tracking-tight" : "text-body md:line-clamp-1"}`}>{line || none}</span>
          {why && <span className="mt-0.5 line-clamp-2 text-body text-muted"> {why}</span>}
        </span>
      </span>
      <Icon name="down" size={14} className="text-muted opacity-60 group-hover:opacity-100" />
    </button>
  );
}

/** The one obvious thing to do next: open what comes after */
export function Onward({ children, icon = "down", onClick }: { children: ReactNode; icon?: "down" | "check"; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="press group -mx-3 mt-7 flex w-[calc(100%+1.5rem)] cursor-pointer items-center gap-4 rounded-card px-3 py-3 text-left md:mt-12">
      <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-(--aui-primary) text-(--aui-on-primary) transition-transform duration-200 ease-rpm group-hover:translate-y-0.5">
        <Icon name={icon} size={20} />
      </span>
      <span className="min-w-0">
        <span className="block text-label text-muted">When you&apos;re ready</span>
        <span className="block text-heading font-medium tracking-tight">{children}</span>
      </span>
    </button>
  );
}

/** What's still ahead, only as names, so people know how long this is and can jump */
export function Ahead({ stages, onOpen }: { stages: { stage: string; parts: { id: string; name: string }[] }[]; onOpen: (id: string) => void }) {
  if (!stages.length) return null;
  const look = "press -mx-2 md:mr-3 flex min-h-11 cursor-pointer items-center rounded-small px-2 text-label text-muted hover:bg-subtle hover:text-ink md:min-h-9";
  return (
    <ul aria-label="Still ahead" className="mt-8 flex flex-col">
      {stages.map(({ stage, parts }) => (
        <li key={stage} className="flex flex-wrap items-center gap-x-6 md:gap-x-0">
          {parts.length === 1 && parts[0].name !== "3 to Thrive" ? (
            <button type="button" className={look} onClick={() => onOpen(parts[0].id)}>
              {stage}
            </button>
          ) : (
            <>
              <span className="text-label text-muted max-md:mt-2 max-md:w-full md:w-36">{stage}</span>
              {parts.map((part) => (
                <button key={part.id} type="button" className={look} onClick={() => onOpen(part.id)}>
                  {part.name}
                </button>
              ))}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
