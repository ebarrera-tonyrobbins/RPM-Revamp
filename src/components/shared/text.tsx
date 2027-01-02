"use client";

import { useId, type ReactNode } from "react";
import { Icon } from "./icon";
import { IconButton } from "@/components/ui/icon-button";
import { item } from "@/lib/data/make";
import type { Item } from "@/lib/data/types";

/** Text you edit right where you read it. It grows with what you write. Enter finishes. */
export function InlineText({
  value,
  onChange,
  label,
  placeholder,
  className = "",
  autoFocus,
  onDone,
  onSplit,
  stay,
  lines,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  /** Enter was pressed */
  onDone?: () => void;
  /** Enter was pressed with words on both sides of the cursor */
  onSplit?: (before: string, after: string) => void;
  /** Enter keeps the cursor here, for adding one thing after another */
  stay?: boolean;
  /** For longer writing: keeps line breaks, and Shift and Enter makes one */
  lines?: boolean;
  id?: string;
}) {
  return (
    <span className={`inline-text ${className}`} data-value={value || placeholder}>
      <textarea
        id={id}
        dir="auto"
        rows={1}
        autoFocus={autoFocus}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        enterKeyHint="done"
        onChange={(e) => onChange(lines ? e.target.value : e.target.value.replace(/\n/g, " "))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing && !(lines && e.shiftKey)) {
            e.preventDefault();
            const { selectionStart, selectionEnd } = e.currentTarget;
            const [before, after] = [value.slice(0, selectionStart).trim(), value.slice(selectionEnd).trim()];
            if (onSplit && before && after) return onSplit(before, after);
            if (!stay) e.currentTarget.blur();
            onDone?.();
          }
        }}
      />
    </span>
  );
}

/** A heading with something small to its right */
export function SectionTitle({ children, action, as: Tag = "h2", id }: { children: ReactNode; action?: ReactNode; as?: "h2" | "h3"; id?: string }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3">
      <Tag id={id} className="flex min-w-0 items-center gap-1 text-title font-medium tracking-tight">
        {children}
      </Tag>
      {action && <div className="flex shrink-0 items-center gap-1">{action}</div>}
    </div>
  );
}

/** What a place says while it's empty: what goes here, and one way to start */
export function EmptyNote({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 py-4">
      <p className="max-w-prose text-body text-pretty text-muted">{children}</p>
      {action}
    </div>
  );
}

/** A short list the person writes: roles, resources, outcomes. Enter adds the next one. */
export function ListEditor({
  items,
  onChange,
  label,
  placeholder,
  add = "Add another",
  most,
  className = "text-body",
  after,
}: {
  items: Item[];
  onChange: (items: Item[]) => void;
  /** One of them, for example "Role" */
  label: string;
  placeholder: string;
  add?: string;
  most?: number;
  className?: string;
  /** Something extra at the end of a row */
  after?: (item: Item) => ReactNode;
}) {
  const uid = useId();
  const append = () => {
    const made = item("");
    onChange([...items, made]);
    requestAnimationFrame(() => document.getElementById(`${uid}-${made.id}`)?.focus());
  };
  const full = most !== undefined && items.length >= most;
  return (
    <div>
      <ul className="flex flex-col">
        {items.map((one, i) => (
          <li key={one.id} className="group flex items-start gap-1 py-1">
            <div className="min-w-0 flex-1 py-1">
              <InlineText
                id={`${uid}-${one.id}`}
                label={`${label} ${i + 1}`}
                placeholder={placeholder}
                value={one.text}
                onChange={(text) => onChange(items.map((other) => (other.id === one.id ? { ...other, text } : other)))}
                onDone={() => i === items.length - 1 && one.text.trim() && !full && append()}
                className={className}
              />
            </div>
            {after?.(one)}
            <IconButton size="sm" label={`Remove ${one.text || label.toLowerCase()}`} icon={<Icon name="close" size={14} />} onClick={() => onChange(items.filter((other) => other.id !== one.id))} />
          </li>
        ))}
      </ul>
      {!full && (
        <button type="button" onClick={append} className="press -ml-1.5 flex min-h-11 cursor-pointer items-center gap-2 rounded-small px-1.5 text-label text-muted hover:text-ink">
          <Icon name="plus" size={14} />
          {items.length ? add : placeholder}
        </button>
      )}
    </div>
  );
}
