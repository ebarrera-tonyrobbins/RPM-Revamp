# OUTCOME™ Executive Pitch: Analysis

**Source:** `source/outcome-executive-pitch.txt` (PDF alongside). **Date:** 2026-12-09. **Read with:** `roadmap-v2.md` (full conflict table, plan, risks) and `decisions-log.md` (decisions D1–D7 applied below).

## What the pitch says
OUTCOME™ is an "integrated RPM execution system inside Tony AI". It asks "what do you want, why, and what's the one move" before touching the calendar, then reads the calendar, proposes protected blocks for one-tap approval, and calls out patterns ("rules and excuses") when a task rolls over three times or the #1 priority has zero hours.
- **V1:** Google/Apple calendar read-and-propose; 3-minute voice weekly kickoff; MAP task list; two triggers (3x rollover, calendar-to-outcome mismatch).
- **Metrics:** Weekly Active Planners; 30/90-day retention lift vs chat-only; weekly MAP completion rate.
- **Business case:** a recurring ritual makes Tony AI "much harder to cancel"; every session enriches Tony AI's memory; a bridge to Results Coaching and events.

## What it gets right
- It puts **"what do you want / why" before "what should I do"**, which is Tony's core move [TOYL D1 T08].
- It uses **Block Time on the calendar** against outcomes, not tasks [TOYL D6 T03–T04].
- It targets the failure Tony names: a full to-do list is "an excuse for a life" [TOYL D7 T03].
- It fits Tony AI's strengths: voice, persistent memory, Tony's content [tony-ai-context.md].
- A weekly Sunday/Monday ritual matches Tony's own [TOYL D8 T05].

## Where it conflicts with TOYL (details and citations in roadmap-v2 §3)
| # | Pitch | TOYL | Resolution |
|---|---|---|---|
| C1 | 3-minute weekly kickoff | ~1-hour four-stage Hour of Power [TOYL D8 T07, T09; WB p.113] | **Depth Ladder**: Quick Kickoff in week 1; add learn-from-the-past, Driving Force, areas over weeks; full Hour of Power optional, then April. In the full ritual "Shape the plan" can't be skipped; in the kickoff the AI suggests musts and must time **[D6]**. "Imagine it done" is a daily-loop practice **[D7]**. |
| C2 | "Outcome" | "Result", but "outcome is synonymous with the result" [TOYL D7 T03]; original name OPA [FT S2] | Low risk. Use Outcome in UI; keep the discipline of making it specific and dated. |
| C3 | "The one move" | MAP is a menu; 20% gives 80% [WB p.60; TOYL D1 T10] | AI builds the menu, suggests Musts; "one move" = first Must. |
| C4 | AI extracts Purpose | Purpose must be "your reasons" [FT S2; TOYL D1 T10] | **AI proposes, user owns [D1]**: hard confirm gate, user's own words. |
| C5 | No Driving Force / categories in V1 | Weekly ritual starts there [TOYL D8 T06–T07]; also reverses the Nov 25–Dec 4 internal "categories first" direction | One orienting question in V1; add in the Depth Ladder; full in April. |
| C6 | "Rules & Excuses Detection" | **Not a TOYL practice** (checked `/workspace/rpm-knowledge`). Nearest: "what didn't get done and why" [TOYL D8 T08]; "without your story" [WB p.134]; rules/excuses language only in secondary FT S7, S5 | Keep, as a **curious coaching question in Tony's voice, dismissible, never accusing [D3]**. Do not claim it as Tony's method. |
| C6b | 3x rollover (silent rescheduling is what competitors do) | Carry-over is a decision [WB p.130] | Nudge offers **keep / move to another action / chunk / leverage / delete**; never just reschedules **[D2]**. |
| C7 | MAP completion rate | 80/20; "not needed" is success [TOYL D1 T10; WB p.76] | Keep the metric **[D2]**, review **by Result**, add Must completion and Results achieved. |

## Where the pitch is silent or unclear (drives `stakeholder-questions.md`)
- **What ships, when, and to whom.** "January" is not a date; Esteban has heard of a "January event" with no detail.
- **How a free-form calendar event maps to an Outcome**, which the mismatch trigger depends on. The pitch does not say.
- **Daily layer:** the pitch table promises a "daily execution check-in" but V1 scope lists none.
- **Definition of "completing a weekly RPM"** (the numerator of Weekly Active Planners) and of "active subscribers" (the denominator). A 3-minute flow is not Tony's full ritual.
- **Retention measurement:** "lift vs chat-only cohorts" needs a holdout or matching; self-selection will inflate it.
- **Tony's approval** of a 3-minute, no-Driving-Force version, given reports that Tony wants "the whole system" and is particular about visuals [tony-ai-context.md §4].
- **Source of the "rules and excuses" framing.**
- **Tech facts:** platform, stack, AI structured-output and memory-write capability, design system, engineering capacity. None found in Granola/Slack.
- **Existing RPM users and data:** untouched by the pitch.

## Strengths and risks, in one line each
- **Strength:** small, differentiated, measurable; builds on Tony AI's memory and voice.
- **Biggest risk:** a 7-week build across the holidays with unknown staffing (roadmap-v2 §4, R1–R2).
- **Biggest product risk:** the AI-drafted "why" feels generic. Mitigated by **AI proposes, user owns [D1]**.
- **Biggest method risk:** being labelled "RPM" while omitting the Driving Force and the hour. Mitigated by the Depth Ladder and naming it "Quick Kickoff".

## Recommendation
Build the pitch's V1 as written, with decisions D1–D7 applied, and ask for the five answers at the top of `stakeholder-questions.md` before the end of this week.
