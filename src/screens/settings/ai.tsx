"use client";

import type { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/lib/data/store";
import { change } from "./change";
import { Facts } from "./part";

/** status is the one line about how the AI is doing on this computer. See index.tsx for where it comes in. */
export function Ai({ status }: { status?: ReactNode }) {
  const { ai } = useData().settings;
  return (
    <>
      <div className="w-full">
        <Switch placement="end" className="switch-row" label="Let AI help when I ask" checked={ai} onChange={(e) => change({ ai: e.target.checked })} />
        {status && ai && (
          <p role="status" className="mt-1 text-label text-pretty text-muted">
            {status}
          </p>
        )}
      </div>
      <Facts
        items={[
          ["It helps you find words.", "It can suggest which thoughts belong together, and help with a Result, a why or a plan. You keep, change or leave what it says."],
          ["It only sees what it needs.", "When you ask, the words for that one thing go to Claude, made by Anthropic. Nothing is sent before you ask."],
          ["It never acts for you.", "It doesn’t schedule, send or share anything."],
          ["Everything works without it.", "Simple rules sort your thoughts, and you do the rest by hand."],
        ]}
      />
    </>
  );
}
