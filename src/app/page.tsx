import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ThinkingLoader } from "@/components/ui/thinking-loader";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone="info" dot>
          Design system setup
        </Badge>
        <Suspense fallback={<span>Loading</span>}>
          <ThinkingLoader
            phases={["Checking the pipeline", "Loading MIT pieces"]}
            loop
          />
        </Suspense>
      </div>

      <Card>
        <CardHeader
          title="RPM Revamp"
          description="Placeholder home. Screens come after the theme tokens are approved."
        />
        <CardContent>
          <p>
            This page uses a few free affectUI components to prove the install
            pipeline. Keep each component&apos;s own styles. Adapt only content
            and props.
          </p>
        </CardContent>
        <CardFooter>
          <Button>Primary action</Button>
          <Button variant="secondary">Secondary</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
