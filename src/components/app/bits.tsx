"use client";

import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui/dropdown-menu";

const PATHS = {
  plus: "M8 3v10M3 8h10",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  left: "M10 3L5 8l5 5",
  right: "M6 3l5 5-5 5",
  today: "M8 2.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM8 5v3l2 1.5",
  week: "M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3",
  projects: "M2.5 3h11v3h-11zM2.5 8h7v2h-7zM2.5 12h9v1.5h-9z",
  life: "M8 13.5S2.5 10 2.5 6.3A2.8 2.8 0 018 5a2.8 2.8 0 015.5 1.3C13.5 10 8 13.5 8 13.5z",
  journal: "M4 2.5h8.5v11H4a1.5 1.5 0 01-1.5-1.5V4A1.5 1.5 0 014 2.5zM5.5 6h4.5M5.5 9h3",
};

export function Icon({ name, size = 16 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "more" ? 2 : 1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="shrink-0">
      <path
        d="M8 1.6l1.95 4.1 4.5.57-3.3 3.1.85 4.45L8 11.65l-4 2.17.85-4.45-3.3-3.1 4.5-.57z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Text you edit right where you read it. It grows with what you write. */
export function InlineText({
  value,
  onChange,
  label,
  placeholder,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <span className={`inline-text ${className}`} data-value={value || placeholder}>
      <textarea
        rows={1}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
      />
    </span>
  );
}

/** A small button that opens a list of choices */
export function Choice({
  children,
  label,
  title,
  items,
  align,
  variant = "ghost",
}: {
  children: ReactNode;
  label?: string;
  title?: string;
  items: DropdownMenuItem[];
  align?: "start" | "end";
  variant?: "ghost" | "secondary" | "primary";
}) {
  return (
    <DropdownMenu
      title={title}
      aria-label={label}
      align={align}
      items={items}
      trigger={({ triggerProps }) => (
        <Button size="sm" variant={variant} {...triggerProps} aria-label={label}>
          {children}
        </Button>
      )}
    />
  );
}

export function Label({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-2">
      <h2 className="text-label font-semibold">{children}</h2>
      {action}
    </div>
  );
}

export function Meter({ value, total, label }: { value: number; total: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value} className="h-1.5 w-full rounded-full bg-life/15">
      <div className="h-full rounded-full bg-life transition-[width]" style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  );
}
