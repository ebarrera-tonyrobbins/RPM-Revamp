import type { Metadata } from "next";
import { LearnScreen } from "@/screens/learn";

export const metadata: Metadata = { title: "Learn RPM" };

export default function Page() {
  return <LearnScreen />;
}
