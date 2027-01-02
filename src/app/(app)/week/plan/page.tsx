import type { Metadata } from "next";
import { PlanWeekScreen } from "@/screens/week/plan";

export const metadata: Metadata = { title: "Plan your week" };

export default function Page() {
  return <PlanWeekScreen />;
}
