import type { Metadata } from "next";
import { WeekScreen } from "@/screens/week";

export const metadata: Metadata = { title: "This Week" };

export default function Page() {
  return <WeekScreen />;
}
