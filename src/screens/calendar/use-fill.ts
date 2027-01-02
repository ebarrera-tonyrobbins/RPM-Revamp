"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** The height from where this starts to the bottom of the window. Whatever sits above it can change. */
export function useFill(gap: number, least = 420) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<string>("70dvh");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setHeight(`max(${least}px, calc(100dvh - ${Math.round(el.getBoundingClientRect().top + window.scrollY + gap)}px))`);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(document.body);
    if (el.previousElementSibling) watch.observe(el.previousElementSibling);
    window.addEventListener("resize", read);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [gap, least]);
  return [ref, { height }] as const;
}
