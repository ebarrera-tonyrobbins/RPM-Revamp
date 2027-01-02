"use client";

import { useState } from "react";
import { Lit } from "@/components/shared/lit";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { OwnPage } from "./own-page";
import { Facts } from "./part";
import { CopyButton } from "./take-a-copy";

/** What an account will be. It says first that there isn't one yet, and nothing on it can be typed into. */
export function AccountScreen() {
  return (
    <OwnPage title="Account">
      <Lit up={0.6} className="flex min-h-[22rem] flex-col justify-end gap-3 p-6 pt-28 md:min-h-[18rem] md:p-9">
        <h2 className="text-result font-medium tracking-tight text-balance md:max-w-[62%]">Your plans, on every device. Not yet.</h2>
        <p className="text-body text-pretty md:max-w-[58%] md:text-title">Accounts don&rsquo;t exist yet. For now everything is in this browser, and a copy is the way to keep it safe.</p>
        <div className="mt-3">
          <CopyButton primary label="Take a full copy" />
        </div>
      </Lit>
      <section aria-labelledby="later" className="mt-12 grid items-start gap-x-14 gap-y-8 md:mt-14 md:grid-cols-[1fr_21rem]">
        <div>
          <h2 id="later" className="text-title font-medium tracking-tight">
            What it will be like
          </h2>
          <div className="mt-3">
            <Facts
              items={[
                ["You start with what you have.", "Everything in this browser moves into your account. You don’t begin again."],
                ["The same plans everywhere.", "Change something on your phone, and it’s there on your computer."],
                ["Your email is only for signing in.", "And for getting back in if you lose the way."],
              ]}
            />
          </div>
        </div>
        <Preview />
      </section>
    </OwnPage>
  );
}

/** The real design, switched off. The fields are disabled, so nobody can write a password and think it worked. */
function Preview() {
  const [what, setWhat] = useState<"create" | "enter">("create");
  const create = what === "create";
  return (
    <div>
      <SegmentedControl
        fullWidth
        aria-label="Look at"
        value={what}
        onChange={setWhat}
        options={[
          { value: "create", label: "Create an account" },
          { value: "enter", label: "Sign in" },
        ]}
      />
      <fieldset disabled className="mt-3 min-w-0 rounded-card bg-surface p-6 shadow-card">
        <legend className="sr-only">A picture of how it will look. It doesn&rsquo;t work yet.</legend>
        <p aria-hidden="true" className="text-center text-label text-muted">
          A picture. It doesn&rsquo;t work yet.
        </p>
        <div className="mt-5 flex flex-col gap-4">
          <TextField size="lg" label="Email" placeholder="Not yet" disabled />
          <TextField size="lg" label={create ? "Choose a password" : "Password"} placeholder="Not yet" disabled />
          <Button size="lg" disabled className="w-full">
            {create ? "Create my account" : "Sign in"}
          </Button>
          <div className="grid gap-2 border-t border-line pt-4">
            <Button variant="secondary" disabled className="w-full">
              Continue with Google
            </Button>
            <Button variant="secondary" disabled className="w-full">
              Continue with Apple
            </Button>
          </div>
        </div>
      </fieldset>
    </div>
  );
}
