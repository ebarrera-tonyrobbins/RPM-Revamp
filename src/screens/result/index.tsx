"use client";

import { Dialog } from "@/components/ui/dialog";

export type ResultSheetProps = { id: string; onClose: () => void };

export function ResultSheet({ onClose }: ResultSheetProps) {
  return (
    <Dialog open title="Result" onOpenChange={(open) => !open && onClose()}>
      <p className="text-muted">This is being built.</p>
    </Dialog>
  );
}
