import type { Metadata } from "next";
import { CalendarsScreen } from "@/screens/settings/calendars";

export const metadata: Metadata = { title: "Calendars" };

export default function Page() {
  return <CalendarsScreen />;
}
