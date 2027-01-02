"use client";

import { EmptyNote } from "@/components/shared/text";
import { Page } from "@/components/shared/page";

export function CategoryScreen({ id }: { id: string }) {
  return (
    <Page title="Category">
      <EmptyNote>This page is being built. {id}</EmptyNote>
    </Page>
  );
}
