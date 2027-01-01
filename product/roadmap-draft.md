# RPM Revamp — Roadmap (DRAFT)

> **DRAFT, pending success metrics.** Nothing here is committed. Two inputs are still unanswered: **who in RRI is asking for the revamp**, and **what success looks like**. Until both are answered, the phase order, scope and any "exit signal" below are my proposals and may change. No dates are given; phases are ordered and sized only.
>
> Source rule: TOYL is primary; the 2025 guide and Fast Track are secondary. Companion docs: `product-brief.md`, `ia-v2.md`.

**The ordering logic:** build the weekly ritual first, because it is the hub and the thing no other tool does. Add the loops that keep people in it (leverage, projects, calendar), then the depth (state practice, decisions), then people (teams). Test the riskiest assumption of each phase *before* building it.

---

## Phase 0 — Validate the ritual (research and prototype; size S)

**Goal:** know whether the four-stage, one-hour ritual works as a screen flow with real RPM users.

**Do:** clickable prototype of onboarding and the four stages (using ia-v2 §3); run research questions R1–R8 below.

**Rationale:** the whole bet is that the weekly hour can be made inevitable, fast and rewarding. If that fails, nothing after matters, and it is cheap to test.

**Riskiest assumptions**
1. Users will do an hour-long weekly session in software that they currently do on paper, or skip. (TOYL says about an hour: [TOYL D8 T09].)
2. Users can go from capture to chunked Results without help ("turning more into less" [TOYL D5 T04]).
3. We can reach real RPM users to test with. *Unknown. Depends on the unanswered RRI sponsor question.*

**Decision it unlocks:** go/no-go on the MVP scope, and the platform choice (web/tablet vs mobile first).

---

## Phase 1 — MVP: "One real week" (size L)

**Goal:** a user can run one full week of RPM: Hour of Power on the weekend, then Today every day, then see their wins.

**In scope**
- **Onboarding:** path chooser, First Result in about 10 minutes, weekly-hour lock, Driving Force draft, category setup; the **paper-planner "Bring your week"** path (bulk paste, no teaching).
- **Life (lite):** Driving Force text (Vision, Purpose, Identity); user-defined categories with a one-line vision, purpose and goals; roles as tags.
- **Capture:** persistent, week-default; capture inbox with the "nothing left unchunked" state.
- **Weekly ritual:** four stages, resumable; Learn from the past; chunk (manual drag); Block builder (Result → Purpose → MAP; PRI, DUR, Must, LEV text); commit grid with hours per day and overload warning; Top Three; profound musts; challenge and backup plan; "imagine it done".
- **Today:** blocks pulled from the week; timeline with Block Time and fixed items; current-block view; **interrupted mode**; status key; C-M-C; carry-over (to capture, to a day, **copy block**).
- **Wins:** journal of achievements and magic moments, weekly recap.
- **Leverage (minimal):** LEV field plus a single check-in date and a reminder.
- **Calendar:** read-only import of fixed items (or manual entry if too heavy).
- **Reminders:** weekly hour, evening C-M-C.

**Out of MVP (deliberate):** full Projects (blocks carry a free-text project pointer instead [TOYL D8 T08]), Magnificent 7 builder, Time Targets, state practices, decision tools, Pathways library, recurring Results (use "copy to next week"), calendar write-back, teams, AI, photo OCR, printable pages.

**Rationale:** these pieces form the smallest complete loop. Skip any one and the loop breaks: no capture means nothing to chunk; no Purpose gate means it's a to-do list; no Today means the plan dies; no wins means no keep-score.

**Riskiest assumptions to test**
1. **Purpose at commit** (principle 2) is tolerated; users write a real "why" rather than a fake one to get past the gate.
2. **Hours-per-day** in the commit grid is enough. Users won't demand drag-to-clock-time in the weekly session.
3. **Result-level Block Time** (no committing time to actions) feels natural to users who currently schedule tasks [TOYL D6 T03; Guide S4 p.25 says otherwise].
4. **Projects-lite is enough** for TOYL graduates who run projects ("a phenomenal way to manage an unlimited number of projects" [TOYL D7 T06]).
5. **The first run (about 50% longer [Mini T02]) doesn't cause drop-off** before the second weekly session.
6. A **read-only calendar** is sufficient. Users may expect two-way sync from day one.

**Candidate signals (none adopted; metrics are unanswered):** share of new users who finish a first ritual; share who run a second weekly ritual; ritual completion time vs about 60 min; evening C-M-C rate; capture items resolved vs left open. *These are only candidates to be replaced by the real metrics.*

---

## Phase 2 — "Stay with it": retention, projects, hybrid (size L)

**Goal:** make the loop habitual and make it fit around a user's real tools.

**Scope:** Projects (key Results as blocks, project calendar, Must Results, project C-M-C [TOYL D7 T04]); full **Leverage tracker** (hand-off sheet, check-ins at about ⅓ intervals, effort vs elapsed time, "In flight" view [FT S4–S5]); **recurring Results** (daily and weekly); **calendar write-back** as "busy" holds; the full **Life Plan builder** (Magnificent 7, 1-year and 90-day Results, Wheel history); **re-entry view**; optional **evidence** field ("how will you know?" [TOYL D9 T05]); **Time Targets** weekly check, drawn as a target; **Pathways to Power**; **printable** weekly commit grid and day pages for paper hybrid; photo capture of a paper page (if Phase 0 shows demand).

**Rationale:** Phase 1 proves the loop; Phase 2 fixes what makes people leave it. Leverage is the main one: Tony says "I leverage. I don't delegate" [FT S2] and the audio treats follow-up as a loop. Projects matter because TOYL graduates will expect them.

**Riskiest assumptions**
1. **Leverage check-ins** will be used. Users may not have a person to check in with, or may find reminders nagging.
2. **Recurring Results** are helpful, though the sources teach no mechanics [KB §27]. We'd be designing it.
3. **Two-way calendar** is worth the engineering cost.
4. **Paper hybrid** (printables) is wanted. It could dilute the product.
5. **Time Targets** are worth a weekly step rather than a one-off exercise [TOYL D2 T08].

---

## Phase 3 — Depth of state and decisions (size M)

**Goal:** bring in the "psychology is 80%" half [Mini T01; FT S1] without turning the product into a wellness app.

**Scope:** daily **state priming** (4–5 minute emotional flood [TOYL D10 T04]; incantations [D1 T09]); **Code of Conduct** daily check [D10 T08]; **Menu of Ways to Feel Good** (FT-secondary [FT S6]); **Decision Maker** and **Problem Solver** that output a Block or a Project [TOYL D9 T06]; Seven Things as capture prompts [FT S5]; **suggest-only AI** for chunking and Purpose prompts; deep links to the relevant audio.

**Rationale:** state drives action [TOYL D1 T08], and it is the least digitisable part of the method. We do it after the core is proven.

**Riskiest assumptions**
1. Users will do state work **in the product** at all, rather than only in the audio.
2. **AI suggestions help without eroding the thinking.** Chunking is the thinking [TOYL D5 T04]. The 2025 AI is undefined [FT S1].
3. Breakthrough audio can be **linked in** (licensing, technical, and product fit). *Open.*

---

## Phase 4 — Together: family, teams, meetings (size L; most uncertain)

**Goal:** the method at group scale. "One method at every scale" [Mini T02].

**Scope:** shared Result with **individual Purposes** [Mini T03]; leader view of outcomes and purposes [TOYL D8 T05; FT S4]; family planning; a meeting-outcome template ("what's our what?" [FT S3]); coach or leader access.

**Rationale:** it is source-backed but the thinnest part of the corpus. The meetings method was promised and is missing [KB §27].

**Riskiest assumptions**
1. There is real demand from RRI or Breakthrough for team use. *Depends on the unanswered "who is asking" question.*
2. We can design it with so little source material. We may need Tony's team to supply the missing meetings material.
3. A group plan doesn't turn into a shared to-do board.

---

## Cross-cutting decisions to make early

| Decision | Why it matters | By |
|---|---|---|
| Who is asking, and what is success | Sets phase priority and the exit signals above | Before Phase 1 scope is locked |
| Platform and relationship to Breakthrough | Affects MVP shape, auth, and audio deep links | End of Phase 0 |
| Calendar strategy | Read-only vs two-way vs none | Before Phase 1 build |
| Paper-planner commitment | Whether printables and OCR are real goals | End of Phase 0 |
| AI stance | Suggest-only, user confirms, not before Phase 3 | Now (as a principle) |

---

## Research plan

**Participants:** real RPM users, 8–12 across the three hypotheses (TOYL graduates, Breakthrough users, paper-planner users), plus 2–3 non-users who have only heard the audio. *How to reach them is unknown and depends on RRI.* **Methods:** 45–60 min interviews with a weekly-session walk-through; a think-aloud with the Phase 0 prototype; a one-week diary for 3–4 users.

| # | Question | Tests | Method | Decision informed |
|---|---|---|---|---|
| R1 | **How do you really run your week today?** When, how long, which stages, what do you skip, what happens in week three? | Does the four-stage, about-one-hour ritual exist in practice? [TOYL D8 T09] | Interview, "show me" walk-through | Ritual length, stage defaults, whether Stages 1–2 are skippable |
| R2 | **What makes you stop?** Where and why do people drop out of RPM, on paper or in an app? | The riskiest assumption: weekly habit survives | Interview, timeline of last lapse | Retention features, first-run design |
| R3 | **Where does a thing you need to do live until you plan it?** What happens when we say every capture must land in a block or be deleted? | Principles 4 and 5 | Interview plus prototype reaction | Capture defaults, resolve rules, "nothing left unchunked" |
| R4 | **Can you go from a messy list to 3–4 Results without help? What do you do with items that fit nowhere?** | Chunking is learnable; AI suggestions help or harm | Task test with their own real capture list | Chunk UI, AI stance (Phase 3) |
| R5 | **What do you write for Purpose, and does it change what you do?** What happens if we require it before committing? | Principle 2 (Purpose gate) | Task test, compare gate vs no gate | Where the Purpose gate sits, prompts that elicit emotional "why" |
| R6 | **When you schedule your week, what do you put on the calendar: tasks or Results?** Does booking hours for a Result without choosing actions feel right? | Principle 3; the guide's contradictory tip [Guide S4 p.25] | Prototype with a commit grid vs task scheduling | Block Time model, hours-per-day grid |
| R7 | **Who do you leverage, and how do you follow up today?** Would a check-in reminder help or nag? | Leverage tracker value [FT S5] | Interview, artifact review (their messages and notes) | Phase 2 priority, check-in defaults |
| R8 | **What would you lose moving off paper?** What would make you switch, or use both? | Paper-planner path and hybrid [TOYL D5 T01] | Interview with their actual planner, paper-to-screen walk-through | Onboarding path, printables, OCR |

**Also observe (no dedicated question):** whether the daily plan takes 10–15 minutes [TOYL D6 T11], how users react to the absence of red overdue items, and whether Breakthrough audio users even know the method names.

**Output:** a one-page readout per question with evidence, a confidence rating, and the specific product decision it changes. Re-rank this roadmap once success metrics are known.
