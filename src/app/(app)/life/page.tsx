import type { Metadata } from "next";
import { LifeScreen } from "@/screens/life";

export const metadata: Metadata = { title: "My Life" };

export default function Page() {
  return <LifeScreen />;
}
