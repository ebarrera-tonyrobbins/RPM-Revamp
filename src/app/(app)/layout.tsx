import { Suspense } from "react";
import { Frame } from "@/components/frame/frame";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  );
}
