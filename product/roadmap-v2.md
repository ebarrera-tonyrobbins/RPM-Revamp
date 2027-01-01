# RPM / OUTCOME™ Roadmap v2

**Draft v0.3 · 2026-12-09 · Owner: Esteban Barrera (RRI) · Written by: Head of Product**
**Replaces the working assumption** ("January = a slice of the revamp") with leadership's definition: **January = OUTCOME™ V1 as the executive pitch defines it** (`source/outcome-executive-pitch.txt`). `roadmap-draft.md` (v0.1) is kept untouched for history. `product-brief.md` and `ia-v2.md` describe the April-era standalone product; they are not wrong, but they now describe **Phase 2**, not January.
**Source rule:** TOYL is the primary method source. Cites use the keys in `/workspace/rpm-knowledge/rpm-method-reference.md` §0 (`[TOYL D8 T07]` = Day 8, track 7; `[WB p.x]` = workbook; `[FT S#]`, `[Guide …]`, `[Mini …]` = secondary).
**Context:** `tony-ai-context.md` (what is known about Tony AI), `pitch-analysis.md` (short read of the pitch), `stakeholder-questions.md` (what is still open).

**Legend:** **[DECISION Dn]** = a product decision made 2026-12-09 (full text and rationale in `decisions-log.md`). **[PITCH]** = stated in the pitch. **[ASSUMPTION]** = my assumption, to confirm. **[FACT]** = from Granola/Slack (see `tony-ai-context.md`). **[TOYL]** = from the method sources.

---

## 0. Product decisions applied in this version (2026-12-09)

These seven decisions override anything below that reads differently. Details, rationale and the edits they force on `product-brief.md` and `ia-v2.md` are in `decisions-log.md`.

| # | Decision | Where it lands here |
|---|---|---|
| **D1** | **AI proposes, user owns.** The AI may draft Outcome and Purpose; the user must confirm or edit them **in their own words** before anything is committed. | §2.2 row 1, §2.3, §3 C4 |
| **D2** | Keep the **MAP task list and the completion metric** (leadership wants them), but **review by Result**. The 3x rollover nudge offers RPM moves (keep, move to another action from the menu, chunk, leverage, or delete). It **never just reschedules**. | §2.2 rows 2 and 4, §3 C3, C6b, C7, §8 |
| **D3** | **"Rules and excuses" stays**, as a **curious coaching question in Tony's voice**. It never accuses, and the user can dismiss it. | §2.2 rows 4–5, §3 C6, C6b |
| **D4** | **V1 calendar is read-and-propose.** It writes **only on one-tap approval**. | §2.2 row 3, §7 |
| **D5** | The **overload banner is neutral information, never red.** The brief's rule becomes **"no shame or overdue lists"**; overload info is allowed. | §2.3, §3 C1 |
| **D6** | In the **full ritual**, "**Shape the plan**" cannot be skipped. In the **3-minute kickoff**, the **AI suggests musts and must time**. | §2.3, §3 C1, §3 C3, §9 |
| **D7** | "**Imagine it done**" moves to the **daily loop**. | §2.3, §3 C1, §9 |

---

## 1. What January is (per the pitch) [PITCH]

OUTCOME™ is an "integrated RPM execution system inside Tony AI". V1 / MVP is exactly four things:

1. **Google / Apple Calendar read-and-propose sync.** The app reads the calendar, flags conflicts and low-leverage time, and proposes protected blocks for one-tap approval.
2. **3-minute voice-first weekly kickoff.** The user brain-dumps; Tony AI extracts **Outcome, Purpose, MAP**.
3. **A MAP task list.**
4. **Two intervention triggers:** a task **rolled over 3 times**, and **calendar-to-outcome mismatch** (zero hours on the stated #1 priority).

**Metrics [PITCH]:** Weekly Active Planners (% of active subscribers completing a weekly RPM), 30/90-day retention lift vs chat-only cohorts, weekly MAP completion rate.

**Not in the pitch's V1 [PITCH, by omission]:** Driving Force, categories, projects, a Today timeline, leverage, wins/C-M-C, migration of existing RPM data, anything outside Tony AI.

**What I take from this:** January is a **retention feature for Tony AI subscribers**, delivered as a conversation plus a thin task list and calendar layer. It is **not** a planner UI. That is a clean, buildable scope **if** Tony AI can already do structured extraction, memory writes and push (unverified; Q5 in `stakeholder-questions.md`).

---

## 2. January scope: the smallest valuable slice

### 2.1 Position
**Ship the pitch's V1, plus a thin "RPM-honoring layer" that costs little engineering but keeps the product recognizably Tony's method.** Do not add features beyond the pitch. The honor layer is mostly **prompt design, confirmation-card design and data fields**.

### 2.2 In scope

| # | Capability | What it means at V1 | Why it is the smallest valuable slice |
|---|---|---|---|
| 1 | **Voice weekly kickoff** [PITCH] | Tony AI runs a voice conversation that ends in a **confirmation card**: 1–3 **Outcomes** (each with a specific, measurable result and a date where one exists), a **Purpose**, and a **MAP** (a brainstormed menu with 1–3 starred **Musts** and a suggested **must time**). **[D1]** The AI may *draft* the Outcome and Purpose, but the card is a **hard gate**: each Outcome and Purpose shows as "draft" until the user confirms it or edits it in their own words (typed or spoken). Nothing is committed, scheduled or proposed to the calendar from an unconfirmed draft. **[D6]** The AI suggests the Musts and the must time; the user confirms or changes them. | It is the whole product. Tony's own method starts with "What do you want?" before "What should I do?" [TOYL D1 T08]. It is also the data source for everything else. |
| 2 | **MAP task list** [PITCH] | List of MAP items **grouped under their Outcome (Result)**, with the Purpose at the top of each group. Must items first. States: done, **not needed**, carry over. **[D2]** The **weekly review is by Result**: "Did you get the result?" comes before "which tasks did you tick?". The task-completion metric stays (leadership wants it) but is never the headline view. | The list is the daily surface and feeds the rollover trigger. Showing Result and Purpose above the tasks keeps it from becoming a to-do list [TOYL D1 T11; D6 T02]. |
| 3 | **Calendar read-and-propose** [PITCH] | Read Google Calendar and Apple (iOS) Calendar. Tony AI proposes **Block Time** against the Outcomes: hours per Outcome, as movable blocks. **[D4]** Nothing is written to the calendar until the user approves it with **one tap**. Read-only until then. Per-day booked hours are shown as **neutral information** **[D5]**. | This is the product's differentiator against chat-only. It matches Tony's Block Time idea [TOYL D6 T03–T04; WB p.67]. |
| 4 | **Trigger A: task rolled over 3 times** [PITCH] | On the third carry-over, Tony AI starts a short conversation that **offers RPM moves** **[D2]**: **keep** it, **move to another action** from the MAP menu, **chunk** it into something smaller, **leverage** it (who else, or what else, can get it done), or **delete** it. It **never just reschedules** the task. It is phrased as a curious coaching question in Tony's voice, can be dismissed, and never accuses **[D3]**. | Cheap to compute (a counter on MAP items). It is the AI-run version of "what didn't get done and why" [TOYL D8 T08]. |
| 5 | **Trigger B: calendar-to-outcome mismatch** [PITCH] | If the stated #1 Outcome has **zero hours** on the calendar this week, Tony AI asks a **curious question** ("I'm not seeing time for [your #1]. What's going on there?") and offers to propose a block **[D3]**. It is dismissible and never accusing. A proposed block still needs the one-tap approval **[D4]**. | Simple rule, high impact. Requires a defined link from events to Outcomes (§6, risk R4). |
| 6 | **Instrumentation** | Events for kickoff started/completed, blocks proposed/approved, MAP done/not-needed, trigger shown/acted-on, weekly active planner. Without these none of the three metrics can be reported. | The pitch's success depends on metrics that need baselines before launch [ASSUMPTION: no instrumentation exists yet]. |

### 2.3 The RPM-honoring layer (small additions inside the same features) [ASSUMPTION: engineering cost is small; confirm]
These are **not new features**. They change *how* the V1 features behave so the product stays true to TOYL. Detail in §3.

| Honor item | Where it lives | TOYL basis |
|---|---|---|
| **AI proposes, user owns** **[D1]**. The AI proposes Outcome and Purpose; the user confirms, or edits in their own words; the user's words are stored verbatim and read back later. | Kickoff + confirmation card | "they've got to be your reasons" [FT S2]; "Don't skip your Purpose!" [WB p.60]; purpose is per Result [TOYL D1 T10] |
| **Specific result + date, not just "what they want".** | Kickoff prompts + card | "A goal is just a dream. An outcome has a deadline. And it has a plan behind it." [TOYL D7 T04] |
| **MAP is a menu with starred Musts and a must time.** The AI suggests them **[D6]**; the user confirms. "The one move" is the first Must, not the whole plan. | Card + list | "a menu of choices, not a list of 'have-tos'… only a few are 'musts'" [WB p.60]; 20/80 [TOYL D1 T10]; must time [FT S3] |
| **One stated #1 priority per week.** (The mismatch trigger needs it.) | Card | Top results: top 3, or 3 professional + 2 personal [TOYL D8 T08] |
| **"Not needed" is a valid way to close a MAP item.** | List | "Didn't need to be done to achieve outcome!" [WB p.76] |
| **Hours per Outcome, movable blocks that never vanish.** | Calendar proposals | "If necessary, you can move your Block Time, but it does NOT go away." [WB p.67] |
| **One "what could derail this?" question** at the end of the kickoff. | Kickoff | Stage 4, "set yourself up to win": anticipate challenges, backup plan [TOYL D8 T09] |
| **Interventions are curious coaching questions, in Tony's voice, dismissible** **[D3]**. They ask before they accuse. | Triggers | Define the situation "without your 'story'", name only "real limitations" [WB p.134 / TOYL D9 T07]; "not continuous beating yourself up" [FT S7] |
| **Light "learn from the past" at the next kickoff** (one question: what did you achieve; what didn't happen and why). | Week 2+ kickoff | [TOYL D8 T08] |
| **Overload is neutral information** **[D5]**: "Tuesday has 9 hours booked; Thursday has 2." Never red, never a warning icon, no overdue lists. | Calendar proposals + list | "On one day, you have 22 hours booked, then another one you have three hours." [TOYL D8 T08] |
| **"Imagine it done" belongs to the day** **[D7]**. Not part of the 3-minute kickoff. If a daily check-in exists in January (Q11), it carries one line: "Close your eyes and imagine today being done." | Daily touchpoint | "close your eyes and imagine… that day being done" [TOYL D6 T11] |
| **Tag each Outcome with an area of life** (AI-inferred, user can change; not shown as a UI feature). | Data field | Categories are the filters of life [TOYL D7 T02; D3 T04]. Keeps April's data model clean. |

### 2.4 Explicit cuts from January

| Cut | Why it is safe to cut | Where it goes |
|---|---|---|
| Driving Force and categories **as screens or a setup flow** | The pitch omits them. Tony AI's persistent profile may already hold the user's goals [FACT: Slack #allcompany 2026-10-13]. | April (Phase 2). The area tag (§2.3) keeps the door open. |
| Full **four-stage Hour of Power** | Contradicts a 3-minute flow, so handled by progressive depth (§3.1). | Depth Ladder: weeks 2–6 add pieces; April ships the full ritual. |
| **Today timeline**, current-block view, interrupted mode | Not in the pitch. The MAP list plus daily nudges is the execution surface. | April |
| **Projects**, Pathways to Power, leverage tracker, Time Targets, Magnificent 7, decision tools | Not in the pitch; no data dependency. | Phase 2/3 |
| **Wins / C-M-C journal** | Weekly "what did you achieve" in conversation covers V1. Persistent memory holds it. | April |
| **Outlook / other calendars**, two-way live sync, recurring events logic | The pitch names Google and Apple only. | Later |
| **Existing RPM user data and accounts** | Not in the pitch. High risk (account-merge issues, §6). | Decision needed by Phase 2 (Q7) |
| **Standalone RPM app / web visual layer / vision-board UI** | The pitch is inside Tony AI. Nov 25 vision of a "visual layer" is deferred. | April+ |
| **Desktop/web** unless Tony AI web gets it free | [ASSUMPTION] Mobile first; confirm platform scope (Q4). | Later |
| **Daily check-in as its own feature** | The pitch mentions "daily execution check-in" in the habit-loop table but not in the V1 scope. I treat the trigger notifications as the daily touchpoint. | Q11: confirm |

### 2.5 Why this scope (and not smaller or larger)
- **Smaller** (drop calendar) loses the differentiator that the pitch rests on ("aligns calendar to real outcomes").
- **Larger** (add Driving Force, categories, a Today view) cannot be built in about 7 weeks with the holidays in the middle, and the pitch does not ask for it.
- The honor layer is chosen so that if someone who knows the method **opens the product, it still says Result/Outcome, Purpose, MAP with Musts, Block Time, and "what didn't happen and why"**. These are the five things Tony repeats most.

---

## 3. Where the pitch conflicts with TOYL, and how to honor RPM anyway

Short version: **the pitch is a faithful compression of the three questions and Block Time, and a loose paraphrase of everything else.** Seven real conflicts (C1–C7, with C6b as the rollover-nudge design). For each: what the pitch says, what TOYL says, my recommendation. None needs to block January. Two need Tony/Alex sign-off on wording (C1, C6).

### C1. 3-minute kickoff vs Tony's ~1-hour, four-stage weekly ritual (severity: HIGH)
- **Pitch:** "3-Minute Weekly Kickoff… Plan in 3 minutes."
- **TOYL:** The weekly plan is "a little four-stage system… at least once a week" [TOYL D8 T01], "my hour of power… 168 hours of my life" [D8 T09], "will take about an hour" [D8 T07]. Workbook: "60–90 minutes" and "45 min – 1 hour" [WB p.113]. Stage 1 (Driving Force) 5–10 min, Stage 2 (categories) about 10 min, Stage 3 (master plan) the bulk, Stage 4 (set up to win). First runs are slower still: "an average of 50% longer… first six or seven times… 10th time… a third the time" [Mini T02]. Tony also has a daily 10–15 min plan [TOYL D6 T11].
- **Why it matters:** if the pitch calls this "the weekly RPM", a method-literate reader (Tony) may object. Also, Weekly Active Planner counts "completing a weekly RPM".
- **Recommendation: progressive depth ("Depth Ladder") [ASSUMPTION].**
  - **Week 1 (≈3 min speaking + ≈2 min review):** brain-dump (this is Capture, [TOYL D8 T08 step 3]) → AI drafts 1–3 Outcomes, each with Purpose and MAP → **user confirms or rewrites each in their own words [D1]** → **AI suggests Musts and must time; user confirms [D6]** → #1 priority → "what could derail this?".
  - **Week 2:** add "learn from the past": what did you achieve, what didn't happen and why [D8 T08] (about 30 seconds).
  - **Week 3:** add the Driving Force check: read back the user's own vision/purpose from Tony AI memory; "who are you being this week?" [D4 T01; D8 T06 "at a gut level"].
  - **Week 4:** add areas: "what area of life isn't getting your focus?" [D6 T08], tagging Outcomes.
  - **Week 5+:** offer the **full Hour of Power** as an optional, scheduled deep session. April makes it first-class. In the full ritual, **"Shape the plan" (PRI, DUR, Must star, LEV) cannot be skipped [D6]**; the 3-minute kickoff is the only place where the AI does that step *for* the user (as suggestions).
  - **"Imagine it done" is not in the kickoff.** It is a daily-loop practice [D7; TOYL D6 T11], so it belongs to the morning check-in (January, if one exists, Q11) and to Today (April).
  - **Overload:** any per-day hours display is neutral information, never red and never a warning [D5].
  - Never claim 3 minutes is the whole ritual. Call it the **Quick Kickoff** and the longer one the **Hour of Power**.
  - Measure time-to-complete. Expect week 1 to run over 3 minutes [Mini T02]; the target is "3 minutes of speaking", not "3 minutes total".

### C2. "Outcome" vs "Result" (severity: LOW)
- **Pitch:** Outcome, Purpose, Massive Action Plan. Brand name OUTCOME™.
- **TOYL:** the current names are **Result**, Purpose, MAP: "a results focused, purpose-driven, massive action plan" [TOYL D1 T02]. But TOYL treats the words as near-synonyms: "outcome is synonymous with the result" [TOYL D7 T03], and the original name was **OPA: Outcome, Purpose, Action** [FT S2].
- **Recommendation:** use "Outcome" in the UI and brand; no conflict with Tony's usage. Keep **Result** as the internal data name, and, importantly, keep Tony's discipline: "start with outcome, then press for 'what specific result are you committed to'" [TOYL D7 T03]. The AI should not accept "what they want" as the Outcome until it is specific and, ideally, dated. One thing to confirm: "OUTCOME™" next to "RPM": do leadership want RPM named in the UI? The pitch's App Store copy says "Rapid Planning Method".

### C3. "The one move" vs MAP as a menu of actions (severity: MEDIUM)
- **Pitch:** "What's the one move that gets you there?" The pitch also says "the highest-leverage moves" (plural) and "Massive Action Plan".
- **TOYL:** the MAP is "a menu of choices, not a list of 'have-tos'… only a few are 'musts'" [WB p.60; Mini WB p.11]. Tony brainstorms many actions, then stars the **20% that gets 80%** [TOYL D1 T10; WB p.72]. "If you can get that outcome without that whole action plan, would you settle for that? You bet you would." [TOYL D5 T01]. Musts: "the three or four that I must do" [D1 T08].
- **Where they agree:** a short set of high-leverage actions, not a long list.
- **Recommendation:** the AI **generates a menu** from the brain-dump, **suggests 1–3 Musts and a must time [D6]** (the user confirms or changes them), and the product copy's "one move" means *the first Must to do next*. The task list shows Musts first and the rest collapsed. Do not delete the rest; Tony's method needs the menu to exist. The menu is also what the rollover nudge draws on ("move to another action from the menu", [D2]).

### C4. Purpose depth: extracted by AI vs the user's own reasons (severity: HIGH)
- **Pitch:** Tony AI extracts "Purpose (why it matters)" from the brain-dump.
- **TOYL:** "Another word for purpose is just reasons. And they've got to be your reasons." [FT S2]. "It's one word, why" and it is "stronger than object" [FT S5]. Purpose is per Result, not a mission statement [TOYL D1 T10]. "take the time to do your purpose. That's where the passion is… That is where the fuel is." [TOYL D1 T10]. "Don't skip your Purpose!" [WB p.60]. "Give me an emotional word" [TOYL D1 T10]. Check the state it creates [FT S4]. The re-entry value: purpose "will bring the emotion back" [D6 T02].
- **Risk:** an LLM-written "why" is a summary, not fuel. It will read as generic ("to be more productive"). That is exactly the "fifty-cent word" Tony rejects.
- **Decision [D1] — AI proposes, user owns.** This is now policy, not a recommendation. It **refines** the brief's non-goal "No AI that writes your Results or Purposes" (the brief already says later AI "only suggests, and the user confirms"). The AI may *draft*; the user must confirm or edit **in their own words before commit**.
- **Recommendation (how to implement D1):**
  - The AI may **propose** a Purpose from what the user said, but must **ask one direct question**: "Why is this a must for you? What will it give you?" [TOYL D1 T10; Mini T04 adds "How will you enjoy this?"], and **store the user's exact words** (voice transcript) rather than a paraphrase.
  - Show the Purpose at the **top** of each Outcome in the task list and quote it in nudges ("You said this is about being there for Maya…").
  - Deepen over weeks (Depth Ladder): week 1 one sentence; later "give it an emotional word" and a role/identity closer [TOYL D3 T11; FT S4].
  - The confirmation card is a **hard gate [D1]**: an AI-drafted Outcome or Purpose is shown as "draft" and is **not saved as committed, not used by the triggers, and not used to propose calendar blocks** until the user confirms or edits it. Record a flag per field: `user_confirmed` and `user_edited`. Track the **edit rate** (a very low edit rate is a warning that people are rubber-stamping).

### C5. No Driving Force or categories in V1 (severity: HIGH, strategic)
- **Pitch:** V1 omits both.
- **TOYL:** the weekly ritual **starts** with Driving Force (Stage 1) and categories (Stage 2): "It makes no sense to sit down with your to-do list without taking the time to remember what your life's about." [TOYL D8 T07]. Categories "don't go away"; they are the filters [D7 T07, T02]. The top-down chain is Driving Force → categories → 1-year → 90-day → weekly → daily [TOYL SC p.33].
- **Also conflicts with earlier internal direction:** Granola 2026-11-25 and 2026-12-01/04 ("categories first", "progressive disclosure… first release: just categories"), and Alex's Slack of Dec 2 ("the first 4 days… focus, time, state… categories and your vision"). The pitch reverses the order. [FACT]
- **Where it still works:** the mismatch trigger requires a **stated #1 priority**; that is the minimum viable "what matters most". And Tony AI **already keeps a member profile of goals** [FACT: Slack #allcompany 2026-10-13], so a Driving Force may be partly known.
- **Recommendation:**
  1. January: no screens, but the AI **asks one orienting question on the first kickoff** ("what is your #1 outcome this season, and why?") and stores it as the user's anchor.
  2. Weeks 3–4 (Depth Ladder): read the anchor back; infer an area tag per Outcome.
  3. April: full Driving Force and categories (the product brief and IA v2 stand).
  4. Raise Q10 with Alex: is "no categories" a deliberate change from the Dec 1–4 direction?

### C6. "Rules & Excuses Detection" is not TOYL (severity: MEDIUM-HIGH, claim risk)
- **Pitch:** "Rules & Excuses Detection… surface the limiting stories stalling execution"; "Calls out patterns, rules, and excuses"; "Tony AI spots the rules and excuses holding you back."
- **Verified against `/workspace/rpm-knowledge`:** **TOYL has no named practice called rules-and-excuses detection, and no rollover rule.** What exists:
  - **Closest TOYL basis:** Stage 3 step 1 asks "what didn't get done… major outcomes… and the why", to find patterns "to attack and master" [TOYL D8 T08]. Carry-over is normal ("What didn't happen this week? What do I need to carry over to next week?" [WB p.130]). Not-needed is a legitimate result [WB p.76].
  - **Stories/beliefs, in other contexts:** define the situation "without your 'story'" and list "only the real limitations… not just limiting beliefs" [TOYL D9 T07; WB p.134]. Change beliefs about urgency [TOYL D2; WB Day 2 Key 2], and write a new "incantation" for time you can't control [TOYL D2 T17]. The success cycle runs Potential → Action → Results → Belief [TOYL D4 T04–T05].
  - **"Rules" and "excuses" as named ideas appear only in secondary sources:** FT S7 ("Play life by your rules": too many rules, rules in conflict, "as few rules as necessary"; ownership not guilt: "not continuous beating yourself up") and FT S5 ("excuses… mean it wasn't important to you"). TOYL D5 uses "rules" only for Pittman's service rules.
  - **Timing metrics:** TOYL gives no rule for "3 times".
- **So:** the feature is **consistent with the method's spirit but is new product design, not TOYL**. Do not describe it to leadership or users as "Tony's method of detecting excuses".
- **Decision [D3]:** "Rules and excuses" **stays**, as a **curious coaching question in Tony's voice**. It **never accuses**, and the **user can dismiss it**.
- **Recommendation (how to implement D3):**
  - Ask Alex/Justin where the "rules and excuses" language comes from (a Tony talk? a coaching framework?). If Tony teaches it elsewhere, put that material into the prompt; if not, treat it as product design inspired by TOYL, not as Tony's named method.
  - **Question shape, derived from TOYL:** (1) state the fact without story ("This has come up three weeks in a row." [WB p.134: "without your story"]); (2) ask, with curiosity, what is going on ("What do you make of that?" / "What's really in the way here?"); (3) offer RPM moves (see C6b below); (4) accept "dismiss" immediately and remember it.
  - Tone: "ownership, not guilt" [FT S7]. Use Tony's voice and phrasing from the retrieval library, not a scolding register.
  - **Wording flag:** I suggest the words "excuse" and "rule" **do not appear in user-facing copy**. The pitch's own release notes already say "calls out the pattern and helps you break it". Needs Alex/Tony sign-off (Q9).
  - Frequency cap, dismiss, and "don't ask me about this again", with a log of dismissals to check the feature is not irritating people.

### C6b. The 3x rollover nudge: RPM moves, never just a reschedule [D2]
- **Pitch:** a task rolled over three times triggers an intervention. The pitch does not say what it does; the category it competes with, "AI calendar tools", "reschedules missed tasks silently" (pitch comparison table). **That is exactly what we must not do.**
- **TOYL basis:** carry-over is a normal event with a choice, not a drag-forward: "What didn't happen this week? What's not perfect yet? What do I need to carry over to next week?" [WB p.130]; carried items go "to the next day's or week's capture section" to be re-chunked [WB p.78, Daily Dozen Q11]; an unfinished block can be copied [TOYL D6 T09]; "not needed" is a legitimate close [WB p.76]; leverage ≠ delegation [TOYL D2 T10; D6 T05]; chunk a too-big item [TOYL D6 T05].
- **The five moves the nudge offers [D2]:**
  1. **Keep** (it's still a must; the user re-commits).
  2. **Move to another action from the menu** (swap in a different MAP action toward the same Result).
  3. **Chunk** (break it into a smaller, doable step).
  4. **Leverage** (who or what else can get this done; stays on the plan with a check-in).
  5. **Delete** (it isn't needed; closes as "not needed", which counts as resolved, not failed).
- **Rule:** the nudge **never** offers "reschedule to tomorrow" as an option by itself. "Keep" re-commits with the user's explicit choice and is not a silent push.
- **Data:** store the chosen move per rollover event (for the trigger-acted-on metric, §8).

### C7. MAP completion rate as a success metric vs 80/20 and "not needed" (severity: MEDIUM)
- **Pitch:** "weekly MAP completion rate."
- **TOYL:** "20% of your actions are going to give you 80% of the results. So you don't need to do that whole to-do list." [TOYL D1 T10]. A ■ means "Didn't need to be done to achieve outcome!" [WB p.76]. "Not all things are a must." [FT S5]. A high raw completion rate can mean the user is **busy**, not that they achieved results [TOYL D7 T03; D8 T05 "not just produce movement"].
- **Decision [D2]:** **keep** the MAP task list and the weekly MAP completion metric, because leadership wants them, **but review by Result**.
- **How:** in the weekly review and in any report, the unit shown first is the **Result**: "Did you get the result you were after?" [TOYL D6 T11], with its tasks grouped beneath. Report MAP completion as the pitch asks, and add **Must completion** and **Results achieved** (user-confirmed) next to it as companions. Count "not needed" and "deleted" as resolved, not as failure. Do not show an overdue list [D5].

### Also: a smaller gap
- **No Stage 4 / daily plan:** daily planning is **not** done in the weekly session ("you don't plan your days when you're planning your weeks" [TOYL D8 T08]); the daily plan takes "10 or 15 minutes" [D6 T11]. The pitch's "daily execution check-in" matches the spirit. Keep days out of the kickoff; assign MAP tasks to days in the morning check-in or by proposing Block Time hours per day.

### Where the pitch aligns with TOYL
| Pitch element | TOYL basis |
|---|---|
| "Asks the hard questions before it touches your week" | "What should I do?" is "the worst question you can ask to plan your life" [TOYL D1 T08]. Start with "What do I really want?" [TOYL D1 T08; FT S3 Clinton story]. |
| Outcome / Purpose / MAP | The Three Questions are the core of RPM [TOYL D1 T02]. |
| Brain-dump | Capture then chunk: "They fit into an RPM plan or we create a new one or we get rid of them" [TOYL D6 T05]; capture anywhere [Mini WB p.8]. |
| **Protected blocks on the calendar** | Block Time: "block time is kind of scheduling with yourself… you can move your block time" [TOYL D6 T03–T04]; commit hours to a Result, not to action items [D6 T03]. |
| Calendar ↔ Outcomes mismatch | Time accounting by dimension and hours [TOYL D2 T08–T17; WB p.18–19]; hours per day against Blocks [WB p.128]. |
| Sunday/Monday weekly ritual | "lock in the time and don't change it… For me, it's Sunday afternoons." [TOYL D8 T05] |
| "Stop managing your list" / "Fewer tasks. Higher leverage." | "that's what a to-do planner is, an excuse for a life" [TOYL D7 T03]; "I don't want this to turn into a fancy to-do planner" [D1 T11]; leverage [TOYL D2 T10]. |
| Weekly design + daily execution | Weekly session plus a 10–15 minute daily RPM [TOYL D8; D6 T11]. |
| Persistent memory of goals and patterns | RPM is "a system of thinking" more than software [TOYL D1 T04]; a coach that remembers purpose is consistent with "it will bring the emotion back" [D6 T02]. |
| Handoff to coaching/events when stuck | Not in TOYL; commercial, fine. |

---

## 4. Week-by-week plan, mid-December to end of January [ASSUMPTION: all dates; the real deadline is unknown (Q1)]

**Context:** today is Wed Dec 9. Date with Destiny is running; the kickoff call has not happened [FACT: Slack 2026-12-09]. Esteban is still finishing Portal work (Coaching, Billing, Profile, Dashboard) [FACT: Granola 2026-12-04; Slack 2026-12-08]. US holidays: Dec 24–25 and Jan 1; Jan 18 is MLK Day. Effective working time is about **5–6 weeks of the 7**.

| Week | Dates | Goal | Outputs | Honest note |
|---|---|---|---|---|
| **W1** | Dec 9–11 | **Get answers.** Kickoff call; confirm date, owners, access. | Answers to top 5 questions; Tony AI TestFlight on Esteban's phone; Figma/design system located. | Calls keep slipping because of DWD [FACT]. If the kickoff doesn't happen this week, everything shifts one for one. |
| **W2** | Dec 14–18 | **Define.** Conversation design and engineering spikes. | Kickoff conversation script (prompts, confirmation card, edge cases); data schema for Outcome/Purpose/MAP/Block; trigger rules spec; **eng spikes: structured extraction from voice, calendar OAuth (Google verification, Apple EventKit), push**; decide analytics events. | **Last week where everyone is fully available.** Google's OAuth verification for calendar scopes can take days to weeks [ASSUMPTION; verify]; start it here. |
| **W3** | Dec 21–25 | **Design to build-ready.** | Screens: confirmation card, MAP list, calendar proposal sheet, trigger conversations; prompt pack v1; analytics plan. | Dec 24–25 are off. Design can proceed; engineering is partial. |
| **W4** | Dec 28–Jan 1 | **Quiet week.** Build the pieces that don't need review. | Calendar read, schema, extraction prototype. | **Lowest capacity of the project.** Plan for ~50% or less. Do not schedule decisions this week. |
| **W5** | Jan 4–8 | **Build core loop.** | End-to-end: voice → extraction → card → saved → MAP list. Internal TestFlight alpha. | First time the loop exists. Prompt quality is the main unknown. |
| **W6** | Jan 11–15 | **Calendar + triggers.** | Propose/approve blocks; rollover counter; mismatch check; instrumentation live. Dogfood with the team (RRI employees). | Any slip in Google verification or Apple calendar permissions lands here. |
| **W7** | Jan 18–22 | **Beta + fidelity review.** | Small beta (employees and friendly members); method-fidelity review with Alex (and Tony if available); prompt tuning; copy review by Emily's team; feature freeze Jan 21–22. | Jan 18 is a holiday. App Store review and store assets need buffer. |
| **W8** | Jan 25–29 | **Release candidate and launch.** | Submit build (leave 3–5 days for store review [ASSUMPTION]); staged rollout; launch modal and App Store copy from the pitch; baseline dashboards. | **Zero slack.** A single failed review or a calendar bug pushes past January. |

**Confidence [ASSUMPTION]:** **Full V1 by Jan 31 is low-to-medium confidence (about 35–45%)**, and it depends on what is already built in Tony AI and who is staffed. **A shippable fallback (§7) by end of January is medium-high.** I would tell leadership now: "January = a real, small launch; one of the four V1 pieces may arrive in February."

**Also:** if the January "event" is a **stage demo** rather than a store release (Esteban asked Alex about "the January event"), the plan changes to a polished prototype by about Jan 15 and a live-build only if ready (Q1).

---

## 5. Dependencies on the Tony AI team [ASSUMPTION: none confirmed]

| # | Need | Owner (likely) | Needed by | Why |
|---|---|---|---|---|
| DEP1 | **Kickoff decisions:** date, scope, approvers, capacity | Justin, Alex | Dec 11 | Everything shifts with it |
| DEP2 | **App access:** staging builds, program tags, source access if Esteban prototypes in code | Justin, Paolo/IT [FACT: staging needs program tags] | Dec 11 | Design and testing |
| DEP3 | **Design system / Figma for the Tony AI app** (none found) | Ginny/Alex/Justin | Dec 14 | OUTCOME screens must use the app's components |
| DEP4 | **AI orchestration:** structured outputs / tool-calls from a voice conversation; **write to persistent memory**; proactive messages | Justin / AI engineers | Dec 18 (spike) | Core of kickoff and triggers |
| DEP5 | **Voice pipeline:** can a call end with an in-app card? Latency and cost of a 3-minute call | AI/mobile engineers | Dec 18 | The "3-minute" promise |
| DEP6 | **Calendar integration owners:** Google OAuth verification (start W2), iOS permissions, privacy/legal review | Eng + legal/security | Dec 18 | Long-lead items |
| DEP7 | **Push notifications:** trigger delivery; frequency control | Mobile eng | Jan 8 | Triggers B and A |
| DEP8 | **Analytics:** events, subscriber cohorts, chat-only baseline | Data/eng | Jan 8 | The three success metrics |
| DEP9 | **Method-fidelity sign-off:** prompts and intervention wording | Alex (and Tony's reviewer) | Jan 15 | C1, C4, C6 |
| DEP10 | **Copy and brand review:** Emily Perry's team [FACT: Dec 1 note] | Emily's team | Jan 20 | Launch modal, store copy, TM use |
| DEP11 | **Release train:** TestFlight → store submission; QA | Mobile eng, QA | Jan 20 | W8 |
| DEP12 | **Subscription entitlement:** who sees OUTCOME (all Tony AI subscribers?) | Eng/product | Jan 8 | Gating and Weekly Active Planner denominator |

---

## 6. Risks

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | **Holiday compression.** About 2 of 7 weeks are effectively lost. | High | High | Front-load decisions into W1–W2; define a fallback ladder (§7) now. |
| R2 | **Scope vs capacity unknown.** No engineer, platform, or stack identified; Esteban also has open Portal work. | High | High | Q3/Q4 first. Confirm named engineers and Esteban's allocation this week. |
| R3 | **The 3-minute promise.** First runs take ~50% longer [Mini T02]; voice extraction can be wrong; the confirmation step adds time. | High | Med | Define "3 minutes of speaking"; measure; make the card quick to edit. |
| R4 | **Calendar-to-Outcome link is undefined.** How does a free-form event become "hours on #1 priority"? | High | High | V1 rule: only **OUTCOME-created blocks** count, plus optional AI classification of existing events with user confirmation. Decide in W2. |
| R5 | **Purpose quality.** AI-written "why" is generic (C4). | Med | High | Ask the user directly; store their words; review samples weekly during beta. |
| R6 | **Interventions feel judgmental or wrong** (e.g., calling out "excuses" for a legitimately dropped task). | Med | High | **[D3]** curious question in Tony's voice, dismissible, never accusing; RPM moves, never a plain reschedule **[D2]**; "not needed" path; frequency caps; wording sign-off (C6). |
| R6b | **Users rubber-stamp AI drafts**, so Purpose is not really theirs. | Med | High | **[D1]** hard confirm gate; user's words stored verbatim; track edit rate. |
| R7 | **Method fidelity / Tony's approval.** Tony is "particular", dislikes incremental releases ("needs the whole system"), and has pushed for over a year [FACT]. A 3-minute product with no Driving Force may be rejected late. | Med | High | Show Tony/Alex the Depth Ladder early (W2); label it a first version; get a named approver (Q2). |
| R8 | **Platform dependencies:** Google OAuth verification, Apple review, Tony AI auth issues [FACT: Jul 2026 tickets]. | Med | High | Start verification in W2; plan buffer. |
| R9 | **Metrics not measurable at launch.** No baseline, undefined "active subscribers", no analytics owner. | High | Med | Define tiers (§8); instrument in W6; agree the denominator. |
| R10 | **Design system mismatch.** No Tony AI design system found; Tony dislikes dark UI [FACT]. | Med | Med | Locate in W1; if dark-only, raise early. |
| R11 | **Scope creep from April ideas** (categories, Today view, vision board). | Med | Med | The cut list (§2.4) is the contract; April items go to a parking lot. |
| R12 | **RPM user/data confusion.** Existing RPM users may expect their data or an upgrade path; account merges already fail in places [FACT: #rpm-notifications]. | Med | Med | Position OUTCOME as new, inside Tony AI; no migration in January; communicate. |
| R13 | **Safety:** the AI coaching on emotionally loaded topics; Tony AI has crisis handling [FACT: Oct 13 post]. | Low | High | Reuse Tony AI's guardrails; test interventions on sensitive content. |

---

## 7. Fallback scope if January has to shrink

Decide the trigger points up front: **Jan 8** (core loop not working) and **Jan 15** (calendar not working).

| Level | What ships | What is dropped | Use when |
|---|---|---|---|
| **L0** | Full V1 per pitch | — | On track at Jan 15 |
| **L1** | Everything, but calendar is **Google only** (or iOS only), and approved blocks are written by the one-tap approval **[D4]** (or, if write access is late, a simple "add to calendar" action the user triggers) | The other calendar | Verification or EventKit delay |
| **L2** | Kickoff, MAP list, **rollover trigger**, calendar **read-only** (no write); mismatch trigger runs as a message ("I can't see time for your #1 this week") | Calendar write | Write path late |
| **L3** | Kickoff, MAP list, rollover trigger; **no calendar** | Calendar sync and mismatch trigger | Calendar blocked at Jan 15 |
| **L4 (floor)** | Voice/chat weekly kickoff that **writes Outcome/Purpose/MAP into Tony AI memory** and a simple MAP list; Tony AI follows up in chat. Label "beta" | Calendar, triggers as automated features | Core loop only just works |
| **L5** | Polished prototype for the January event only; real launch in February | All production features | The "event" is a demo, or L4 slips |

**Order of cuts:** Apple Calendar → calendar write → mismatch trigger → rollover trigger. The kickoff and MAP list are the last to go because they carry the method and the data.

---

## 8. Metrics: definitions I propose [ASSUMPTION; need Q8 answers]

| Pitch metric | Proposed definition | Note |
|---|---|---|
| **Weekly Active Planners** | % of active subscribers who **confirm a kickoff card** in the week. Report tiers: **A** = card confirmed; **B** = A + at least one block approved; **C** (later) = full Hour of Power. | "Completing a weekly RPM" must be defined; with 3 minutes, tier A is not Tony's full ritual (C1). |
| **30/90-day retention lift** | Retention of OUTCOME planners vs matched chat-only cohorts; need a holdout or matching [ASSUMPTION]. | Self-selection will inflate lift. Prefer a staged rollout or holdout. |
| **Weekly MAP completion rate** | **Kept as leadership asked [D2].** Reviewed **by Result**: shown with **Must completion** and **Results achieved**, with "not needed"/"deleted" counted as resolved (C7). | Raw completion can reward busyness. |
| *(add)* Time to complete kickoff | Median minutes, p90. | Tests the 3-minute promise. |
| *(add)* Trigger acted-on rate | % of trigger conversations that end in a chosen move (keep / move to another action / chunk / leverage / delete) vs dismissed. | Tests whether interventions help **[D2, D3]**. |
| *(add)* Draft edit rate | % of AI-drafted Outcomes/Purposes that the user edited before confirming. | Tests "AI proposes, user owns" **[D1]**. |

---

## 9. April and later [ASSUMPTION]

The April-era plan from the product brief and IA v2 becomes **Phase 2**, now built **on top of OUTCOME data**, not instead of it.

| Phase | When | Theme | Contents |
|---|---|---|---|
| **P1 — OUTCOME V1** | January 2027 | Prove the weekly habit inside Tony AI | §2 |
| **P1.5 — Depth Ladder + fixes** | February–March | Make it deeper and fix what beta showed | Weeks 2–5 depth pieces if not in V1; trigger tuning; Today view lite; Outlook if demanded; wins recap |
| **P2 — "The full method" (April event target)** | By April | Tony's whole ritual | Driving Force and categories; **full four-stage Hour of Power** (with **"Shape the plan" unskippable [D6]**); Today timeline with **"Imagine it done" in the daily loop [D7]**; neutral overload display **[D5]**; Blocks with PRI/DUR/Must/LEV; projects-lite; wins and C-M-C; visual "vision board" layer (Tony's "life by design" [FACT: Nov 25]); conversion path for existing RPM users (if approved) |
| **P3 — "Stay with it"** | After April | Retention and depth | Projects, leverage check-ins, Time Targets, Magnificent 7, Pathways to Power, decision tools, teams, coaching and event handoff, two-way calendar |

Re-rank everything after the first month of OUTCOME metrics. The earlier "riskiest assumptions" and research plan in `roadmap-draft.md` still apply to Phase 2.

---

## 10. Assumption register (confirm or kill)

1. The pitch is final and approved by leadership (Q1, Q2).
2. "January" means end of January 2027, with a store release; the "January event" is unknown (Q1).
3. OUTCOME is for **Tony AI subscribers** on mobile first (iOS, Android) (Q4, Q7).
4. Tony AI can already do structured extraction, memory writes and push (Q5).
5. Engineering is available (named people, capacity over the holidays) (Q3).
6. Google OAuth verification and Apple review fit in the timeline.
7. The Depth Ladder (C1) is acceptable to Alex/Tony as "honoring RPM".
8. Mismatch trigger counts OUTCOME-created blocks (R4).
9. No data migration in January.
10. The daily check-in is delivered by trigger notifications, not a separate feature (Q11).
