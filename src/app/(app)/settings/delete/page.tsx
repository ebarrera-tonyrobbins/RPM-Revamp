import type { Metadata } from "next";
import { EraseScreen } from "@/screens/settings/erase";

export const metadata: Metadata = { title: "Delete everything" };

export default function Page() {
  return <EraseScreen />;
}
