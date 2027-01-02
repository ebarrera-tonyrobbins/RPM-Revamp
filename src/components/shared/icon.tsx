const PATHS = {
  target: "M8 2.3a5.7 5.7 0 100 11.4A5.7 5.7 0 008 2.3zM8 5.9a2.1 2.1 0 100 4.2 2.1 2.1 0 000-4.2z",
  plus: "M8 3v10M3 8h10",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  left: "M10 3L5 8l5 5",
  right: "M6 3l5 5-5 5",
  up: "M3 10l5-5 5 5",
  down: "M3 6l5 5 5-5",
  close: "M4 4l8 8M12 4l-8 8",
  check: "M3 8.5l3.2 3.2L13 4.8",
  today: "M8 2.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM8 5v3l2 1.5",
  week: "M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3",
  projects: "M8 2.5l5.5 3L8 8.5l-5.5-3zM2.5 8.2L8 11.2l5.5-3M2.5 10.8l5.5 3 5.5-3",
  life: "M8 13.5S2.5 10 2.5 6.3A2.8 2.8 0 018 5a2.8 2.8 0 015.5 1.3C13.5 10 8 13.5 8 13.5z",
  journal: "M4 2.5h8.5v11H4a1.5 1.5 0 01-1.5-1.5V4A1.5 1.5 0 014 2.5zM5.5 6h4.5M5.5 9h3",
  search: "M7 2.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM10.3 10.3l3.2 3.2",
  mic: "M8 2a2 2 0 00-2 2v3.5a2 2 0 104 0V4a2 2 0 00-2-2zM3.8 7.5a4.2 4.2 0 008.4 0M8 11.7V14",
  stop: "M4.5 4.5h7v7h-7z",
  undo: "M5.5 3L2.5 6l3 3M2.5 6h7a3.5 3.5 0 010 7H6",
  person: "M8 2.8a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2zM3 13.5c.4-2.4 2.3-3.8 5-3.8s4.6 1.4 5 3.8",
  grip: "M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01",
  trash: "M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.6 9h5.8l.6-9",
  download: "M8 2.5v7.5M5 7.2l3 3 3-3M3 13.5h10",
  upload: "M8 10.5V3M5 5.8l3-3 3 3M3 13.5h10",
  bell: "M4 11V7.2a4 4 0 018 0V11l1 1.2H3zM6.8 14h2.4",
  lock: "M4 7.2h8v6.3H4zM5.5 7.2V5a2.5 2.5 0 015 0v2.2",
  sun: "M8 5.2a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zM8 1.8v1M8 13.2v1M1.8 8h1M13.2 8h1M3.6 3.6l.7.7M11.7 11.7l.7.7M3.6 12.4l.7-.7M11.7 4.3l.7-.7",
  book: "M8 4.2C6.6 3.2 4.8 2.8 2.5 2.8v9.6c2.3 0 4.1.4 5.5 1.4 1.4-1 3.2-1.4 5.5-1.4V2.8c-2.3 0-4.1.4-5.5 1.4zM8 4.2v9.6",
  gear: "M2.5 5h6M11.5 5h2M10 3.5v3M2.5 11h2M7.5 11h6M6 9.5v3",
  help: "M8 2.2a5.8 5.8 0 100 11.6A5.8 5.8 0 008 2.2zM6.3 6.3c.1-1 .8-1.6 1.7-1.6s1.7.6 1.7 1.5c0 1.2-1.7 1.3-1.7 2.5M8 11.2h.01",
  spark: "M8 2c.5 3.4 2.6 5.5 6 6-3.4.5-5.5 2.6-6 6-.5-3.4-2.6-5.5-6-6 3.4-.5 5.5-2.6 6-6z",
  link: "M6.8 9.2a2.6 2.6 0 003.7 0l2-2a2.6 2.6 0 00-3.7-3.7l-.8.8M9.2 6.8a2.6 2.6 0 00-3.7 0l-2 2a2.6 2.6 0 003.7 3.7l.8-.8",
  rest: "M12.8 9.8A5.4 5.4 0 016.2 3.2a5.4 5.4 0 106.6 6.6z",
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 16, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "more" || name === "grip" ? 2 : 1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/** The mark of a must */
export function Star({ filled, size = 16 }: { filled: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" className="shrink-0">
      <path
        d="M8 1.6l1.95 4.1 4.5.57-3.3 3.1.85 4.45L8 11.65l-4 2.17.85-4.45-3.3-3.1 4.5-.57z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </svg>
  );
}
