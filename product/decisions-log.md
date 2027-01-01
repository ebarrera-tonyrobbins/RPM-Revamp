# Decisions Log

Product decisions for the RPM / OUTCOME™ revamp. Newest first within each date. Source of every decision below: Esteban Barrera (via the parent agent), recorded 2026-12-09. Status for all: **Decided** unless marked otherwise.

`product-brief.md` and `ia-v2.md` were **not edited** (per instruction). The edits they need are listed in the final two sections. `roadmap-v2.md` and `pitch-analysis.md` already apply these decisions.

---

## 2026-12-09

### D1. AI proposes, user owns
- **Decision:** The AI may draft Outcome and Purpose. The user must **confirm or edit them in their own words before commit.**
- **What "commit" means:** until confirmed, a draft is not saved as committed, is not used by the intervention triggers, and is not used to propose calendar blocks.
- **Why:** Purpose only works as fuel if it is the user's own reasons: "they've got to be your reasons" [FT S2]; "take the time to do your purpose. That's where the fuel is" [TOYL D1 T10]; "Don't skip your Purpose!" [WB p.60]. An AI-written "why" is a summary, not fuel. Also keeps the thinking with the user: "the ultimate tool is the thinking process" [TOYL D1 T04].
- **How:** hard confirm gate on the kickoff card; store the user's words verbatim; per-field flags `user_confirmed`/`user_edited`; track edit rate (a near-zero edit rate means rubber-stamping).
- **Refines:** the brief's non-goal "No AI that writes your Results or Purposes." The AI may now draft; it may not commit.
- **Applied in:** roadmap-v2 §0, §2.2 row 1, §2.3, C4, R6b, §8.

### D2. MAP task list and completion metric stay; review by Result; the rollover nudge offers RPM moves
- **Decision:** Keep the MAP task list and the weekly MAP completion metric, because leadership wants them. **Review by Result.** The 3x rollover nudge offers RPM moves: **keep, move to another action from the menu, chunk, leverage, or delete.** It **never just reschedules.**
- **Why:** Tony's unit is the Result, not the task: "You don't want to manage things at the level of action items. It'll make you crazy." [TOYL D6 T11]; the MAP is "a menu of choices, not a list of 'have-tos'" [WB p.60]; carry-over is a decision, not a drag-forward [WB p.130; WB p.78 Q11]. Silent rescheduling is what the pitch says competitors do ("Reschedules missed tasks silently").
- **Notes for build:**
  - "Delete" closes the item as **not needed**, which counts as resolved, not failed [WB p.76].
  - Store the chosen move per rollover event (feeds the trigger acted-on metric).
  - Report raw MAP completion as asked, **with** Must completion and Results achieved beside it.
  - The five moves are my mapping of the decision to TOYL ideas: *keep* (re-commit), *move to another action* (menu), *chunk* [TOYL D6 T05], *leverage* [TOYL D2 T10], *delete* (not needed).
- **Applied in:** roadmap-v2 §0, §2.2 rows 2 and 4, C3, C6b, C7, §8.

### D3. "Rules and excuses" stays, as a curious coaching question in Tony's voice
- **Decision:** Keep the feature. It is a **curious coaching question in Tony's voice**. It **never accuses**, and the **user can dismiss it.**
- **Why:** TOYL does not teach "rules and excuses detection" (verified in `/workspace/rpm-knowledge`; see roadmap-v2 C6). The nearest TOYL ideas are "what didn't get done… and the why… to find patterns" [TOYL D8 T08] and defining the situation "without your story" [WB p.134]. The 2025 secondary sources frame rules with "ownership, not guilt" [FT S7]. A curious question fits all of that; an accusation does not.
- **Open sub-points (need Alex/Tony):** (a) the source of the "rules and excuses" language, (b) whether the words "excuse" and "rule" appear in user-facing copy (I suggest not), (c) frequency cap and "don't ask me again".
- **Applied in:** roadmap-v2 §0, §2.2 rows 4–5, C6, C6b, R6.

### D4. V1 calendar is read-and-propose; writes only on one-tap approval
- **Decision:** Read Google and Apple calendars. Propose blocks. **Write only when the user approves with one tap.**
- **Why:** matches the pitch ("read-and-propose… one-tap approval") and Tony's Block Time: movable, yours [TOYL D6 T03–T04; WB p.67]. Trust: an AI that edits a calendar unasked would be a reason to disconnect.
- **Applied in:** roadmap-v2 §0, §2.2 row 3, §7 (fallback L1).

### D5. Overload banner is neutral information, never red
- **Decision:** Overload is shown as **neutral information**, never red. The brief's rule becomes **"no shame or overdue lists"**; overload information is allowed.
- **Why:** Tony makes overload visible ("On one day, you have 22 hours booked, then another one you have three hours." [TOYL D8 T08]) and never shames ("Too often in life we miss the celebration stage. And that's why we're stressed." [TOYL D6 T04]).
- **Clarification:** this loosens the brief's "No red overdue state anywhere" into two separate rules: (1) overdue/failure lists are banned; (2) hours-booked information is allowed and is neutral in tone and colour.
- **Applied in:** roadmap-v2 §0, §2.2 row 3, §2.3, C1.

### D6. "Shape the plan" cannot be skipped in the full ritual; in the 3-minute kickoff the AI suggests musts and must time
- **Decision:** In the **full ritual**, the "Shape the plan" step (PRI, DUR, Must star, LEV) **cannot be skipped.** In the **3-minute kickoff**, the **AI suggests musts and must time** (the user confirms).
- **Why:** Musts and must time are what make a plan survive interruptions: "I'm going to get interrupted 50 times… I can just go to my must… the 20% that gets me 80%" [FT S2]; "Schedule your most profound 'musts' first" [WB p.113]. A must-less plan is a to-do list.
- **Resolves:** the open design question from the group chat: "TOYL builds every Block with the must star, must time, and leverage. That conflicts with our plan to make Simple Block the default." Answer: no Simple Block default in the full ritual. The kickoff compresses by *suggesting*, not by dropping.
- **Applied in:** roadmap-v2 §0, §2.2 row 1, §2.3, C1, C3, §9.

### D7. "Imagine it done" moves to the daily loop
- **Decision:** It leaves the weekly ritual (where IA v2 placed it in Stage 4) and lives in the **daily loop**.
- **Why:** The only TOYL source for it is the daily plan: "close your eyes and imagine… that day being done" [TOYL D6 T11]. The weekly Stage 4 is about profound musts, challenges, and backup plans [TOYL D8 T09].
- **January note:** the pitch has no daily check-in in V1 scope (Q11). If one exists it carries this one line; otherwise it lands with Today in April.
- **Applied in:** roadmap-v2 §0, §2.3, C1, §9.

---

## Edits needed in `product-brief.md` (not made)

| # | Section | Current | Change needed | Decision |
|---|---|---|---|---|
| B1 | Header / §1–§3 framing | Standalone planner; "Run the week you chose… about an hour a week" | Add that January ships as **OUTCOME™ inside Tony AI** (a 3-minute Quick Kickoff) and that the standalone/full product is Phase 2. Keep the ~1-hour Hour of Power as the full ritual. | pitch |
| B2 | §5 Principle 1 consequence | "no action-level due dates, reminders or priority engine" | The pitch includes a **MAP task list** and a **3x rollover trigger**. Reword: action-level tracking is allowed **under a Result**; still no due dates or overdue lists; reminders only as coaching nudges. | D2 |
| B3 | §5 Principle 2 (Purpose) | "cannot be committed to the week without one" | Add: AI may draft; the user must **confirm or edit in their own words** before commit ("AI proposes, user owns"). | D1 |
| B4 | §5 Principle 7 ("The ritual opens on your Driving Force, never on a list") | Absolute | Keep for the full ritual. Add the Quick Kickoff exception: it opens with a brain-dump and reaches the Driving Force by progressive depth (see roadmap-v2 C1, C5). | pitch |
| B5 | §5 Principle 8 ("Overload is made visible… flag more than 4–6 daily outcomes") | Implies a flag/warning | Reword as **neutral information**, never red, never a warning. | D5 |
| B6 | §5 Principle 9 ("*Consequence: no red 'overdue' list*") | One rule | Replace with **"No shame or overdue lists."** Add: overload information is allowed, neutral, never red. | D5 |
| B7 | §4 Loop B (daily) | No "imagine it done" | Add **"Imagine it done"** as a daily-loop step. | D7 |
| B8 | §4 Loop A, step 3 / Principle 3 context | Block builder (Result → Purpose → MAP) | Add: "Shape the plan" (PRI, DUR, Must star, LEV) **cannot be skipped in the full ritual**; in the Quick Kickoff the AI suggests musts and must time. | D6 |
| B9 | §6 Non-goal "No AI that writes your Results or Purposes" | Absolute | Replace with: "AI proposes, user owns": AI may draft Outcome and Purpose; the user confirms or edits in their own words before commit. | D1 |
| B10 | §6 "Platform hypothesis (open)": web or tablet first | Superseded | January is **mobile, inside Tony AI** (iOS/Android; web to confirm). Standalone web/tablet is a Phase 2 question. | pitch |
| B11 | §7 Unanswered: sponsor and success | Marked "blocking" | Partly answered: sponsors are Alex (PM) and Justin; Tony asked for it ([tony-ai-context.md]); metrics are the pitch's three. Still open: baselines, definitions, Tony approval. | pitch |
| B12 | §7 open questions: calendar sync at launch? / what does the 2025 AI do? | Open | Calendar: **yes, read-and-propose, write on one-tap approval** (D4). AI: it is now the core (the kickoff and triggers). | D4, pitch |
| B13 | §2 Target users (H1–H3) | TOYL grads, Breakthrough users, paper users | January's audience is **active Tony AI subscribers**. H1–H3 apply to Phase 2. | pitch |

## Edits needed in `ia-v2.md` (not made)

| # | Location | Current | Change needed | Decision |
|---|---|---|---|---|
| I1 | "Hub decision" (top) | Week is the home of the product | Inside Tony AI the **conversation is the entry point**; the Week (confirmation card, MAP list by Result, calendar proposals) is what it produces. Standalone Week hub is Phase 2. | pitch |
| I2 | Add a new section: **OUTCOME surfaces** | Not present | Add: Quick Kickoff (voice → confirmation card), MAP list **grouped by Result**, calendar proposal sheet (one-tap approve), coaching nudges (rollover, mismatch). | pitch, D1–D4 |
| I3 | Stage 3d Block builder: "A fourth step, 'Shape the plan'…" | Step exists but not stated as required | State: **cannot be skipped in the full ritual**. In the Quick Kickoff, the AI suggests musts and must time and the user confirms. | D6 |
| I4 | Stage 3e Commit grid: "Per-day totals and an overload banner" | "banner" | Rename to a **neutral overload note**; never red; no warning styling. | D5 |
| I5 | Stage 4: row "Imagine it done" | In weekly Stage 4 | **Move to the daily loop** (start of day, before the day plan). Keep "Profound musts" and "Anticipate" in Stage 4. | D7 |
| I6 | "Rules for every screen": "No red overdue state anywhere (principle 9)." | Single rule | Replace with: "No shame or overdue lists. Overload information is allowed, neutral, never red." | D5 |
| I7 | Relationship rule 2: "Carry-over lands in Capture by default… or copy the whole block" | Passive | Add the **3x rollover nudge** with its five moves (keep, move to another action from the menu, chunk, leverage, delete). It never just reschedules. | D2 |
| I8 | Object table: **Block** / **Action** | Result, Purpose, MAP with "draft" allowed | Add draft-vs-confirmed state on Outcome and Purpose (`user_confirmed`, `user_edited`); no use in triggers or calendar proposals until confirmed. | D1 |
| I9 | Setup step 2: "Choose your weekly hour… Sends a calendar invite." | Writes an invite | Writes only on one-tap approval; read-and-propose by default. | D4 |
| I10 | Changes table row 11: "AI: suggest-only, and not in MVP" | AI out of MVP | AI is now the core of the January product. Keep "suggest-only": AI proposes, user owns. | D1, pitch |
| I11 | Changes table row 14: "Simple block default vs Full block" | Resolved as one progressive block | Add: the Must star is not skippable in the full ritual; the kickoff has the AI suggest it. | D6 |
| I12 | Changes table row 17: "Backup plan per profound must, plus an 'imagine it done' pause" | Combined | Split: backup plan stays in Stage 4; "imagine it done" moves to daily. | D7 |
| I13 | Calendar | Read-only import of fixed items; write-back out of MVP | January: **read-and-propose with one-tap write** (Google and Apple). | D4 |

## Still open (not decided)
See `stakeholder-questions.md`. The biggest: the real January date and what ships, Tony's approval path, engineering capacity, Tony AI platform and design system, and the definition of "completing a weekly RPM".
