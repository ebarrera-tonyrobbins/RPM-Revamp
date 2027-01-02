"use client";

import { useEffect } from "react";

/** The name in the browser's tab and history, for a page that's about one thing. Other pages say it in their page.tsx. */
export function useTitle(name: string) {
  useEffect(() => {
    document.title = `${name}, RPM`;
  }, [name]);
}
