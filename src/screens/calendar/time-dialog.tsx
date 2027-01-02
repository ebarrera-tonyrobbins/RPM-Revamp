"use client";

import { Dialog } from "@/components/ui/dialog";

export type TimeDialogProps = { day: string; start: number | null; slot?: import("@/lib/data/types").Slot; onClose: () => void };

export function TimeDialog({ onClose }: TimeDialogProps) {
  return (
    <Dialog open title="Time" onOpenChange={(open) => !open && onClose()}>
      <p className="text-muted">This is being built.</p>
    </Dialog>
  );
}
