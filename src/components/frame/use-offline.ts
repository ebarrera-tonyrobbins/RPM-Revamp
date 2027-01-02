"use client";

import { useEffect } from "react";
import { useData } from "@/lib/data/store";

const PAGES = ["/today", "/week", "/week/plan", "/week/calendar", "/projects", "/life", "/journal", "/leverage", "/learn", "/settings", "/settings/account", "/settings/calendars", "/settings/delete", "/import", "/welcome"];
const MOST = 60;

/** Once the page is quiet, the app's pages are kept on this device, so they open without a connection. See public/sw.js. */
export function useOffline() {
  const data = useData();
  const own = [...data.projects.filter((one) => !one.achievedOn).map((one) => `/projects/${one.id}`), ...data.categories.filter((one) => !one.archived).map((one) => `/life/${one.id}`)].slice(0, MOST).join(" ");
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // While building, a kept page would hide what just changed
    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then((all) => all.forEach((one) => void one.unregister()), () => {});
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
        const { active } = await navigator.serviceWorker.ready;
        active?.postMessage({ pages: [...PAGES, ...own.split(" ").filter(Boolean)] });
      } catch {
        // Without it, everything still works while there's a connection
      }
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [own]);
}
