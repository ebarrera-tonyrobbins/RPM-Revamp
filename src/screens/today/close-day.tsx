"use client";

import { Dialog } from "@/components/ui/dialog";

export type CloseDayProps = { day: string; onClose: () => void };

export function CloseDay({ onClose }: CloseDayProps) {
  return (
    <Dialog open title="Close the day" onOpenChange={(open) => !open && onClose()}>
      <p className="text-muted">This is being built.</p>
    </Dialog>
  );
}
