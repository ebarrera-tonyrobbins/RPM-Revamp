"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Running } from "./running";
import { setTour, useTour } from "./state";
import { findTour } from "./tours";

/**
 * A short tour on the person's own plans. The frame renders it once, and it shows nothing until someone asks for one:
 * any address with ?tour=thrive starts it. It never blocks the app, and it never starts by itself.
 */
export function Tour() {
  const asked = useSearchParams().get("tour");
  const path = usePathname();
  const on = useTour();
  useEffect(() => {
    if (!asked) return;
    // Out of the address, so a reload goes on where they were, and Back doesn't start it again
    const now = new URLSearchParams(window.location.search);
    now.delete("tour");
    window.history.replaceState(null, "", now.size ? `?${now}` : window.location.pathname);
    if (findTour(asked)) setTour({ id: asked, at: 0, did: false });
  }, [asked]);

  const tour = on && findTour(on.id);
  if (!on || !tour) return null;
  return <Running key={tour.id} tour={tour} on={on} path={path} />;
}
