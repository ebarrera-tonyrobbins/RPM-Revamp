import type { Metadata } from "next";
import { SettingsScreen } from "@/screens/settings";

export const metadata: Metadata = { title: "Settings" };

/*
 * THE AI STATUS LINE GOES HERE. Replace the words below with a small component that knows how the AI is doing, for example
 *   <SettingsScreen aiStatus={<AiStatus />} />
 * that says "There's no key on this computer, so simple rules do this for now." It shows under the switch while AI is on.
 */
const AI_STATUS = "It isn’t connected yet, so simple rules do this for now.";

export default function Page() {
  return <SettingsScreen aiStatus={AI_STATUS} />;
}
