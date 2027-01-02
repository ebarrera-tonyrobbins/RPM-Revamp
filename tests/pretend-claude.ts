import type { Page } from "@playwright/test";
import { sampleData } from "@/lib/data/sample";
import type { AiState } from "@/lib/ai/state";
import type { In, Out, StepName } from "@/lib/ai/steps";
import type { Data } from "@/lib/data/types";

type Answers = { [K in StepName]?: (input: In<K>) => Out<K> | "fail" | "never" };

/** Answers in Claude's place, so the tests cost nothing and never leave this computer. Gives back every step that was asked. */
export async function pretendClaude(page: Page, answers: Answers, state: AiState = "ready") {
  const asked: { step: StepName; input: unknown }[] = [];
  await page.route("**/api/ai", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { state } });
    const { step, input } = route.request().postDataJSON() as { step: StepName; input: never };
    asked.push({ step, input });
    const output = answers[step]?.(input) ?? "fail";
    if (output === "never") return;
    await route.fulfill(output === "fail" ? { status: 502, json: {} } : { json: { output } });
  });
  return asked;
}

export const withAi = (data: Data = sampleData()): Data => ({ ...data, settings: { ...data.settings, ai: true } });
