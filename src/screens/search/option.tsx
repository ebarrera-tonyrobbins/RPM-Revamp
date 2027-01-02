import { Icon } from "@/components/shared/icon";
import type { Thing } from "./find";

/** One thing that was found. Its why, or where it belongs, is right under it. */
export function Option({ id, thing, says, active, onChoose, onPoint }: { id: string; thing: Thing; /** Says what it is, when the list doesn't */ says: boolean; active: boolean; onChoose: () => void; onPoint: () => void }) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-label={[thing.title, thing.kind, thing.line].filter(Boolean).join(". ")}
      // The cursor stays in the field
      onPointerDown={(e) => e.preventDefault()}
      onPointerMove={(e) => e.pointerType === "mouse" && onPoint()}
      onClick={onChoose}
      className={`flex min-h-15 cursor-pointer items-start gap-3.5 rounded-control px-3 py-2.5 ${active ? "bg-subtle" : ""}`}
    >
      <span className={`mt-[3px] ${thing.color ? `${thing.color} text-life-ink` : "text-muted"}`}>
        <Icon name={thing.icon} size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span dir="auto" className="line-clamp-2 text-body font-medium text-pretty wrap-anywhere">{thing.title}</span>
        {thing.line && <span className="mt-0.5 line-clamp-2 text-label text-pretty wrap-anywhere text-muted">{thing.line}</span>}
      </span>
      {says && thing.kind && <span className="mt-1 shrink-0 text-caption text-muted">{thing.kind}</span>}
    </div>
  );
}
