"use client";

import { Dialog } from "@/components/ui/dialog";

export type HandoffSheetProps = { blockId: string; actionId: string | null; handoffId?: string; onClose: () => void };

export function HandoffSheet({ onClose }: HandoffSheetProps) {
  return (
    <Dialog open title="Hand it to someone" onOpenChange={(open) => !open && onClose()}>
      <p className="text-muted">This is being built.</p>
    </Dialog>
  );
}
