/** Something to open: what it's called, and its answer in one line */
export function Line({ title, line, onOpen }: { title: string; line: string; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="press -mx-3 block w-[calc(100%+1.5rem)] cursor-pointer rounded-control px-3 py-2.5 text-left hover:bg-subtle">
      <span className="block text-body font-medium text-pretty">{title}</span>
      <span className="mt-0.5 block text-label text-pretty text-muted">{line}</span>
    </button>
  );
}
