import type { Metadata } from "next";
import { SettingsScreen } from "@/screens/settings";
import { AiStatus } from "@/screens/settings/ai-status";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsScreen aiStatus={<AiStatus />} />;
}
