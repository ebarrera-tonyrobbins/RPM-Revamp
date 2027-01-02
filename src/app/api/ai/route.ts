import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { STEPS, SYSTEM, type StepName } from "@/lib/ai/steps";
import type { AiState } from "@/lib/ai/state";

/*
 * The only door to Claude. It opens on this computer alone, and only with a key in .env.local.
 * There are no accounts or spending limits yet, so on any other address it stays shut, whatever the key.
 */

const MODEL = "claude-opus-5-6";
/** Enough for the longest brain dump, and not for a runaway page */
const PER_MINUTE = 20;
const PER_DAY = 400;
const LARGEST = 200_000;

const key = () => process.env.ANTHROPIC_API_KEY?.trim();
/** `npm run dev` only answers this computer. `npm run dev:phone` also answers the Wi-Fi, so there the door stays shut. */
const isHere = (request: Request) => !process.env.VERCEL && !process.env.AI_AWAY && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(request.headers.get("host") ?? "");
const stateOf = (request: Request): AiState => (!isHere(request) ? "away" : key() ? "ready" : "noKey");

/** Can AI help here? Says nothing about the key itself. */
export async function GET(request: Request) {
  return Response.json({ state: stateOf(request) }, { headers: { "cache-control": "no-store" } });
}

const no = (status: number, state?: AiState) => Response.json({ state }, { status });
const calls: number[] = [];

export async function POST(request: Request) {
  const state = stateOf(request);
  if (state !== "ready") return no(403, state);
  // Another website open in the same browser can't use it
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host") || !request.headers.get("content-type")?.startsWith("application/json")) return no(403);

  const now = Date.now();
  while (calls.length && calls[0] < now - 86_400_000) calls.shift();
  if (calls.length >= PER_DAY || calls.filter((at) => at > now - 60_000).length >= PER_MINUTE) return no(429);

  const text = await request.text();
  if (text.length > LARGEST) return no(413);
  let step: (typeof STEPS)[StepName];
  let prompt: string;
  try {
    const { step: name, input } = JSON.parse(text) as { step: StepName; input: unknown };
    if (!Object.hasOwn(STEPS, name)) return no(400);
    step = STEPS[name];
    // Each step checks its own input before it's used
    prompt = (step.ask as (input: unknown) => string)(step.in.parse(input));
  } catch {
    return no(400);
  }

  calls.push(now);
  try {
    const client = new Anthropic({ apiKey: key(), authToken: null, maxRetries: 1, timeout: 45_000 });
    const message = await client.beta.messages.parse(
      {
        model: MODEL,
        max_tokens: 16_000,
        system: SYSTEM,
        messages: [{ role: "user", content: prompt }],
        output_config: { effort: step.effort, format: betaZodOutputFormat(step.out as z.ZodType) },
        // If Claude declines something harmless, another Claude model gets to answer
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      },
      // When the person doesn't want to wait, nothing more is spent
      { signal: request.signal },
    );
    if (message.stop_reason !== "end_turn" || !message.parsed_output) return no(502);
    return Response.json({ output: message.parsed_output });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return no(401, "badKey");
    if (error instanceof Anthropic.RateLimitError) return no(429);
    // Only the kind of problem. Never what the person wrote.
    if (!request.signal.aborted) console.error("AI step failed:", error instanceof Anthropic.APIError ? error.status : error instanceof Error ? error.name : "unknown");
    return no(502);
  }
}
