"use client";

import { Dialog } from "@/components/ui/dialog";

export type SearchDialogProps = { onClose: () => void };

export function SearchDialog({ onClose }: SearchDialogProps) {
  return (
    <Dialog open title="Search" onOpenChange={(open) => !open && onClose()}>
      <p className="text-muted">This is being built.</p>
    </Dialog>
  );
}
