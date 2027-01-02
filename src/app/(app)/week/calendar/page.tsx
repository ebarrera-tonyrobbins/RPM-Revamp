import type { Metadata } from "next";
import { CalendarScreen } from "@/screens/calendar";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return <CalendarScreen />;
}
