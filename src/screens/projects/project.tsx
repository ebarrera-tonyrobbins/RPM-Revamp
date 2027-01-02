"use client";

import { EmptyNote } from "@/components/shared/text";
import { Page } from "@/components/shared/page";

export function ProjectScreen({ id }: { id: string }) {
  return (
    <Page title="Project">
      <EmptyNote>This page is being built. {id}</EmptyNote>
    </Page>
  );
}
