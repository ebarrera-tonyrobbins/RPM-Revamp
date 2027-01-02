import { useEffect, useRef, useState } from "react";

/** A file dropped or pasted anywhere on the page. Says whether one is held over it. */
export function useDrop(onFile: (file: File) => void, onText: (text: string) => void) {
  const [over, setOver] = useState(false);
  const take = useRef({ onFile, onText });
  useEffect(() => {
    take.current = { onFile, onText };
  });
  useEffect(() => {
    const files = (e: DragEvent) => e.dataTransfer?.types.includes("Files");
    // The page tells when it leaves each thing it passes over, so we wait a moment before believing it
    let gone = 0;
    const move = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      window.clearTimeout(gone);
      setOver(true);
    };
    const leave = () => void (gone = window.setTimeout(() => setOver(false), 80));
    const drop = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      setOver(false);
      const file = e.dataTransfer?.files[0];
      if (file) take.current.onFile(file);
    };
    const paste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, textarea") || document.querySelector("dialog[open]")) return;
      const file = e.clipboardData?.files[0];
      const text = e.clipboardData?.getData("text/plain");
      if (file) take.current.onFile(file);
      else if (text?.trim()) take.current.onText(text);
    };
    window.addEventListener("dragover", move);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    window.addEventListener("paste", paste);
    return () => {
      window.clearTimeout(gone);
      window.removeEventListener("dragover", move);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
      window.removeEventListener("paste", paste);
    };
  }, []);
  return over;
}
