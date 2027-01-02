import type { Metadata } from "next";
import { Suspense } from "react";
import { Gate } from "@/components/frame/gate";
import { WelcomeScreen } from "@/screens/welcome";

export const metadata: Metadata = { title: "Welcome" };

export default function Page() {
  return (
    <Suspense>
      <Gate>
        <WelcomeScreen />
      </Gate>
    </Suspense>
  );
}
