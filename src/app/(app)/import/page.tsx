import type { Metadata } from "next";
import { ImportScreen } from "@/screens/import";

export const metadata: Metadata = { title: "Bring in your plans" };

export default function Page() {
  return <ImportScreen />;
}
