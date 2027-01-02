import type { Metadata } from "next";
import { LeverageScreen } from "@/screens/leverage";

export const metadata: Metadata = { title: "With others" };

export default function Page() {
  return <LeverageScreen />;
}
