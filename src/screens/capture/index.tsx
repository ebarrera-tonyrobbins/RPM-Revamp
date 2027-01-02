"use client";

import { Dialog } from "@/components/ui/dialog";

export type CaptureSheetProps = { day?: string; onClose: () => void };

export function CaptureSheet({ onClose }: CaptureSheetProps) {
  return (
    <Dialog open title="Capture" onOpenChange={(open) => !open && onClose()}>
      <p className="text-muted">This is being built.</p>
    </Dialog>
  );
}
