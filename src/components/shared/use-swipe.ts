"use client";

import { useRef, useState, type TouchEvent } from "react";

/**
 * Sideways swipes on a phone. by is how far it has moved, for showing it under the finger.
 * Put touch-pan-y on the element. Always offer the same thing without swiping.
 */
export function useSwipe({ onLeft, onRight, far = 72 }: { onLeft?: () => void; onRight?: () => void; far?: number }) {
  const from = useRef<{ x: number; y: number; sideways: boolean | null } | null>(null);
  const [by, setBy] = useState(0);
  const end = () => {
    from.current = null;
    setBy(0);
  };
  return {
    by,
    ready: Math.abs(by) >= far,
    swipe: {
      onTouchStart: (e: TouchEvent) => {
        if (e.touches.length === 1) from.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, sideways: null };
      },
      onTouchMove: (e: TouchEvent) => {
        const start = from.current;
        if (!start) return;
        const dx = e.touches[0].clientX - start.x;
        const dy = e.touches[0].clientY - start.y;
        if (start.sideways === null && Math.hypot(dx, dy) > 10) start.sideways = Math.abs(dx) > Math.abs(dy) * 1.5;
        if (!start.sideways || (dx < 0 && !onLeft) || (dx > 0 && !onRight)) return;
        setBy(dx);
      },
      onTouchEnd: () => {
        if (by <= -far) onLeft?.();
        else if (by >= far) onRight?.();
        end();
      },
      onTouchCancel: end,
    },
  };
}
