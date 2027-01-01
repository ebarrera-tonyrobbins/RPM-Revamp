# RPM in Tony AI: Product Context for Mobile Concept Work

Compiled 2026-12-15 for Esteban Barrera (senior product designer, RRI). Intended reader: Claude, loaded next to the course file `rpm-master-context.md`. Purpose: give Claude enough product context to help Esteban brainstorm and mock up **mobile** concepts for RPM inside the Tony AI app.

**Status of the product: still up in the air.** Esteban has not received an official brief. Only the Dec 14 meeting ("RPM in TonyAI") records agreements, and even those are partial. Everything else here is an assumption, an open question or leadership aspiration. Treat it that way.

---

## 0. How to use this file

### 0.1 The two files
| File | Covers | Wins on |
|---|---|---|
| `rpm-master-context.md` (course file) | The RPM method as the three courses teach it (TOYL main, TOYL Mini-Course, RPM Fast Track) | **Method**: what RPM is, its vocabulary, order, rules and examples |
| This file | Product scope, decisions, constraints, screens, deliverables, assumptions, open questions | **Product scope**: what is being built, where, when, by whom, and under which constraints |

- If this file and the course file disagree about *what RPM means*, the course file wins. Flag the disagreement; do not blend them.
- If they disagree about *what the product includes*, this file wins, but only at the confidence of its label. An [ASSUMPTION] here does not override a course rule; it only describes a working direction.
- Course-file section numbers cited below (e.g. "course §8.3") refer to `rpm-master-context.md`.

### 0.2 Labels (every statement carries one)
| Label | Meaning |
|---|---|
| **[DECIDED 2026-12-14]** | Agreed in the Granola meeting "RPM in TonyAI", Mon 2026-12-14, 3:00–3:30 PM AST, organizer Alex Hoisington. Source: the meeting's AI summary and its 13 shared-screen screenshots. The transcript was not available, so nuance beyond the summary is unknown. |
| **[ASSIGNED]** | An action item with a named owner, from the Dec 14 next steps. Completion status is unknown. |
| **[ASSUMPTION]** | A working assumption by Esteban's product-manager assistant. Unconfirmed by anyone. Many come from unreviewed drafts dated 2026-12-09. |
| **[OPEN]** | An unanswered question. |
| **[PITCH]** | From the internal leadership pitch deck for "OUTCOME™" (around 2026-12-09). Aspirational; **not confirmed for January**. |
| **[DECIDED 2026-12-09, Esteban's call, not yet aligned with stakeholders]**, shortened below to **[ESTEBAN 12-09]** | One of Esteban's own product calls D1–D7 from 2026-12-09. His intent, not a team decision. |

### 0.3 About the drafts
The files `product-brief.md`, `ia-v2.md`, `roadmap-draft.md`, `roadmap-v2.md`, `decisions-log.md`, `pitch-analysis.md`, `stakeholder-questions.md` and `tony-ai-context.md` (all dated 2026-12-09 or 2026-12-10) are **unreviewed working drafts**. None was approved by Esteban or by any stakeholder. They are used here only as sources of assumptions and open questions. Where a draft conflicts with the Dec 14 meeting, **the meeting wins**. Section 11 lists those conflicts.

### 0.4 Reading rules
- Do not promote a label. An assumption does not become a decision because it appears often.
- When mocking up, mark anything that rests on [ASSUMPTION] or [OPEN] as a proposal, ideally as a labeled variant.
- Section numbers in this file are its own. "§" followed by a number refers to this file unless it says "course §".

---

## 1. Product snapshot

### 1.1 Name
- **[PITCH]** Leadership pitch name: **OUTCOME™**, "Integrated RPM Execution System inside Tony AI".
- **[DECIDED 2026-12-14]** The meeting calls the work **"RPM in TonyAI"** and refers to the result as "Tony AI RPM". The name OUTCOME™ does not appear in the meeting notes.
- **[OPEN]** The product's user-facing name and whether "RPM", "OUTCOME™" or both appear in the UI.

### 1.2 What it is
- **[DECIDED 2026-12-14]** RPM becomes a **native tab/section inside the Tony AI app**, "not a web app, not a separate experience".
- **[DECIDED 2026-12-14]** Long term, Tony AI RPM **replaces both the existing RPM software and RPM Go**.
- **[ASSUMPTION]** The January target platforms are **iOS and Android**. The meeting names Android explicitly only in the RPM Go retirement plan ("once Tony AI RPM covers full functionality (including Android)"). Whether a web version of Tony AI gets RPM is [OPEN].

### 1.3 Timeline
- **[DECIDED 2026-12-14]** The RPM event moved from April to the **first week of February** (because of Tony's health and schedule changes).
- **[DECIDED 2026-12-14]** Target: **RPM natively in the Tony AI app by mid-January**.
- **[DECIDED 2026-12-14]** The backend constraint is summarized as "one month".
- **[ASSIGNED]** Sprint planning prep: **Wednesday 2026-12-16**.
- **[OPEN]** Exact ship date, and whether mid-January means a store release, a beta or an internal build.

### 1.4 People (only names and roles found in the sources)
| Person | Role as the sources give it | Involvement |
|---|---|---|
| **Esteban Barrera** | Senior product designer, RRI | **[ASSIGNED]** Work with Alex on UI iteration, starting from Jay's early screens and the V3 prototype; resolve screen-level inconsistencies. |
| **Alex Hoisington** | Senior Program Manager, Digital Products, RRI; meeting organizer | **[ASSIGNED]** Send Alex Hall mockups/wireframes and field requirements. |
| **Alex Hall** (Alexander Hall) | Role not stated in the meeting | **[ASSIGNED]** Build basic scaffolding in the app, categories first, then weekly list/calendar/schedule views. |
| **Jay** (Jay Lane in earlier sources) | Role not stated | **[ASSIGNED]** Confirm final navigation placement. Author of the three-screen concept (§3.10). |
| **Ian** | Role not stated; owns RPM tooling | **[ASSIGNED]** Unlock Global Tony AI access to RPM tooling, test twin first. |
| **Spork** | Role not stated; runs security sweeps | **[ASSIGNED]** Run a security sweep of the RPM repo. |
| **Justin** (Justin Kahn) | Earlier sources: leads tech and AI at RRI | Not mentioned in the Dec 14 notes. [OPEN] role in this work. |

---

## 2. What was decided on Dec 14, by theme

All items in this section are **[DECIDED 2026-12-14]** unless tagged otherwise.

### 2.1 Direction and scope
- See §1.2 and §1.3: native in Tony AI, replaces the RPM software and RPM Go, mid-January ship ahead of the first-week-of-February event.

### 2.2 Placement in the app
- RPM is a **native tab/section under Programs**.
- It is **also accessible via the top-left submenu**.
- **[ASSIGNED]** Jay confirms the final placement ("expected: under Programs + top-left menu; circle back to confirm before Alex Hall builds").
- **[OPEN]** Tension: the V3 prototype shows **RPM as its own item in the bottom navigation** (§3.1), while the meeting places it under Programs. See §8.

### 2.3 Homepage
- **Two core homepage elements were agreed:**
  1. **This week's core outcomes**, called **"Five to Thrive"**.
  2. **Categories**: the **7 areas of life**, "**largely unchanged from current software**".
- The meeting summary also lists these interaction patterns on the homepage: a **"Check in with Tony"** button on each core outcome card, and **Capture Action**, **Plan My Week** and **Coach** controls. (These match the V3 prototype; see §3.)

### 2.4 Tony AI integration
- Tony AI is **context-aware across the whole app**, not siloed to the RPM section.
- When the user is in RPM, Tony gets a **custom prompt indicating that context**.
- The **SDK supports sending page-context updates during a live call**.
- **Call/session scoping:** a call started in RPM **ends when the user leaves that section**. The meeting notes say this pattern *may* be applied globally across all programs [OPEN].

### 2.5 Interaction patterns
- **"Check in with Tony"** button on each core outcome card.
- **Capture Action**, **Plan My Week** and **Coach** controls.
- **Chat drawer** that slides up over about **75% of the screen** while the user navigates RPM screens.
- **Voice brain dump** as the **onboarding entry point**.

### 2.6 Calendar
- **Server-side calendar writes are not feasible** (they require provider review).
- Approach: **Tony proposes a schedule, and the user confirms it in the UI** (a "clarify-and-verify" step).
- This avoids a third-party dependency on **Chronify** and builds internal control.
- Chronify limitation noted: it **could not categorize incoming calendar events**.

### 2.7 Onboarding
Three steps, in order:
1. **Primary: setup questions.** Preferred **planning day** and **week start day**, and preferred **check-in time**.
2. **Secondary: category setup.** Guided creation of **a few categories**.
3. **Tertiary: a "plan your week" walkthrough.**
- Prompts for new users: **"Get out of overwhelm"** and **"learn to think RPM-style"**.
- **[OPEN]** How the voice brain dump connects to the three steps, and what Tony AI does with it.

### 2.8 Backend and data
- The meeting's own "current assumption": **keep the existing RPM database** (it minimizes Ian's rework). Ian's tooling is heavily tied to it; reuse is feasible with some logic tweaks.
- The **core hierarchy stays the same: category, project, event/block**.
- Practical constraint: **one month, so the existing DB likely wins by default**.
- If the existing DB is kept, **existing RPM users get their data in the new experience immediately**.
- **Ideal path (if time allows):** a new database, run in parallel, and migrate users over.
- Known pain points worth examining:
  - **Fixed week start day**: everyone shares the same start; it cannot be customized.
  - **Actions vs. events distinction** disrupts continuity. It is needed for calendar sync but awkward in the app.
  - **Block relationships and logic are convoluted**.
- **Change notifications:** the backend signals a value change, and the native app shows a **modal** (example: "Category added") with a **deep-link button**. The SDK supports this.

### 2.9 Security and privacy
- Concerns about **native calendar integration**: full calendar access (PII at rest, connection security) is a bigger surface than Chronify. "Chronify may be painful, but that pain may exist for good reason."
- Need to evaluate alternatives to Chronify for the scope of native integration.
- **[ASSIGNED]** Spork runs a security sweep of the RPM repo (not recently reviewed) and expands existing sweeps to cover it.

### 2.10 Next steps agreed
- **[ASSIGNED]** Alex sends Alex Hall mockups/wireframes and field requirements: prioritize **categories** (high confidence) and the **weekly view screens**; **wireframe fidelity is fine**, no pixel-perfect needed.
- **[ASSIGNED]** Alex Hall begins scaffolding: categories, then weekly list/calendar/schedule views; flag data or display blockers early.
- **[ASSIGNED]** Esteban works with Alex on UI iteration from Jay's early screens and the V3 prototype; resolves screen-level inconsistencies.
- **[ASSIGNED]** Jay confirms RPM navigation placement before Alex Hall builds.
- **[ASSIGNED]** Ian unlocks Global Tony AI access to RPM tooling; provides a **test twin/chat ID** first; live access waits until the app has something to connect to.
- **[ASSIGNED]** Plan for retiring RPM Go once Tony AI RPM covers full functionality, including Android.
- Sprint planning prep: Wednesday 2026-12-16.

---

## 3. Existing screens and concepts

Sources: the 13 screenshots shared in the Dec 14 meeting. The V3 prototype is a web prototype at `tony-rpm-tab-po…`, labeled on screen "V3 — working copy, iterating from V2. Home / Tony AI / Programs are…". One screenshot's caption calls it a "proof of concept". **None of these is approved design.** They are starting points **[ASSIGNED]** for Esteban's iteration.

Visual style across V3 (description only): light gradient backgrounds (blue to lavender), rounded translucent cards, photo-backed category cards, and a bottom tab bar. This describes the prototype only; it is not a confirmed visual direction. [OPEN]

### 3.1 V3: RPM tab home (top)
Screen contents below are observations from the Dec 14 screenshots, not decisions.
- Header: **"Week of Dec 7 – 13"**, with **"Weekly Plan"** underneath and the eyebrow **"FIVE TO THRIVE"**.
- A horizontally swipeable stack of **outcome cards**, each labeled with its category:
  - **FAMILY FIRST**: "Show up for my family with kindness and support, no matter what", with a **"Check in"** button.
  - **PEAK VITALITY**: "Move my body every day and be in bed before ten", with a **"Check in"** button.
- **Week strip** card: a "Week"/"Day" toggle, **"16h 30m planned"**, seven day circles (M T W T F S S; Tuesday the 8th highlighted), and a legend: **CRAFT · FAMILY · LOVERS · ADVENTURE · 3 MORE**.
- Three controls: **Capture Action**, **Plan My Week**, **Coach** (one screenshot reads **"Coach Me"**).
- **Categories** section, right label **"7 areas of life"**, photo cards for Family First ("Show up with presence, patience") and Peak Vitality ("Train, sleep and eat like it act…").
- **Bottom navigation: Home, Tony AI, Programs, RPM** (RPM selected).

### 3.2 V3: RPM home (scrolled): Categories and "Right now"
- Categories grid: Family First, Peak Vitality, **Million Dollar Cr…** ("Become the business that scale…"), **Financial Freedom** ("Master wealth building, bloo…"), and an **"All 6 categories"** button. (Note: the label says 7 areas, the button says 6; see §8.)
- **"Right now"** section with two cards:
  - **"Get out of overwhelm"**: "Chunk the chaos into one next action", with an **"RPM CHUNKING"** tag.
  - **"Capture a magic moment"**: "Gratitude, in whatever form it arrives".

### 3.3 V3: Magic Moments
- Below "Right now", a **"Magic Moments"** section: "Slow down and remember the wonderful things already in your life. Gratitude is the antidote to overwhelm", with a **"See moments"** link.
- The "Right now" header also shows **"5 minutes each"**.

### 3.4 V3: Master RPM
- **Master RPM**: "Go deeper than the weekly plan. Learn the system the way Tony teaches it." Right label **"2 ways in"**.
- Card **"TED coaching"**: "Dig into RPM with a guided course that will lift you to the next level."
- Card **"RPM event"**: "Two days of immersion, available virtually from anywhere."
- Bottom nav: Home, Tony AI, Programs, RPM.

### 3.5 V3: Weekly view, List
- Header "‹ Week of Dec 7 – 13 ›", subtitle **"30 actions · 21h 10m"**, a 7-day strip, and a segmented control: **List | Calendar | Schedule** (List selected).
- Actions **grouped by category**, each group with a total time:
  - **FAMILY FIRST** (e.g. Call Mom before Wednesday, Tue · 20m; No phone at the dinner table, Daily), **MILLION DOLLAR CRAFT** 7h 15m (8 actions, e.g. Finish the Q1 positioning deck, Mon · 90m; Clear the client inbox, Daily · 20m), **PEAK VITALITY** 7h 10m, **FINANCIAL FREEDOM** 1h 5m, **LIFELONG LOVERS** 2h 20m, **FORCE FOR GOOD** (Mentor call with Elena, Wed · 45m).
- Each action row shows a checkbox, the title, and a day plus duration.
- A **must-only filter** state shows **"8 must · 6h 45m"** with starred must actions (e.g. Finish the Q1 positioning deck; Lift Monday, Wednesday, Friday (3x · 50m)).
- **Method note [ASSUMPTION]:** the List groups actions by *category*, not by *Result/Block*. In RPM the unit is the block (Result + Purpose + MAP, course §4). Whether each category group corresponds to a block, and where Result and Purpose appear, is [OPEN].

### 3.6 V3: Weekly view, Schedule (day view)
- "‹ Mon, Dec 7 ›", "9 actions · 3h 25m", Schedule selected.
- **"NO TIME PLANNED · 5"** shown as colored chips: No phone at the dinner table; Lights out by 10:30; Two litres of water a day; Move 10% into the index fund; Share the scholarship post.
- **"SCHEDULED · 4"**: 6:30am Lift Monday, Wednesday, Friday (50m); 8:30am Clear the client inbox (20m); 9am Finish the Q1 positioning deck (90m); 1pm Walk 30 minutes after lunch (30m). Each row has a colored category bar.
- **Method note [ASSUMPTION]:** the split between "No time planned" and "Scheduled" likely reflects the backend's "actions vs. events" distinction that the meeting calls awkward (§2.8). Unconfirmed.

### 3.7 V3: Weekly view, Calendar
- The meeting lists **Calendar** as one of the three weekly views, and the segmented control shows it. **No screenshot of the Calendar view itself was captured.** Its layout is [OPEN].

### 3.8 V3: Category detail
- **PEAK VITALITY**, subtitle **"THE ATHLETE"** (a role), with a hero photo.
- **"THE BIG PICTURE"** with an **ULTIMATE VISION** card: "I live in a body that can say yes. At sixty I am still taking the ridge trail at dawn, still lifting my grandchildren over my head, still present at nine at night instead of collapsed in front of a screen."
- **ULTIMATE PURPOSE** card (partially visible): "Because energy is the currency…".
- Content below the fold was not captured.

### 3.9 What V3 does not show
No screenshots exist for: onboarding, the chat drawer, the check-in conversation, Capture Action, Plan My Week, the Calendar view, projects, block detail, the change-notification modal, or the top-left menu. All are [OPEN] as designs.

### 3.10 Jay's three-screen concept
File name on screen: "TR-Device-RPM-screens-1-2.png".
1. **Side menu** (blue-purple gradient): close button; "TONY ROBBINS"; **My Events**, **1:1 Coaching**, **RPM**, **Priming**, **New Chat**; then a "Conversations" list of past chats (including "RPM Planning").
2. **"TR | RPM" Weekly Capture**, "SEPT 18 - OCT 4, 2026": collapsible category sections **VITAL FORCE** (Go to the gym; Healthy breakfast; "Go Deeper" + "ASK TONY"), **SPIRITUAL FOUNDATION** (Afternoon meditation; "Go Deeper" + "ASK TONY"), **THE ABUNDANCE ARCHITECTURE** (No Actions; "+ ADD AN ACTION"), and a partially visible "SACRED CIRCLE".
3. **"TR | RPM" calendar, MAY 2026**: month grid with May 12 selected; day card "FRIDAY - MAY 12, 2026" listing 6:30AM Yoga Class ("From Your Mind Studio") and 6:30AM Friday Party ("2, Floor bar"); "+ ADD AN EVENT".
- **[OPEN]** **Bottom navigation in Jay's concept: Home, Tony AI, Programs** (no RPM tab). This matches the meeting's placement under Programs.
- [ASSUMPTION] The side menu is the "top-left submenu" the meeting refers to.
- [ASSUMPTION] Jay's category names differ from V3's (Vital Force, Spiritual Foundation, The Abundance Architecture vs Family First, Peak Vitality, …), which suggests category names are user-defined or sample data. Unconfirmed.

---

## 4. Constraints

### 4.1 Time
- **[DECIDED 2026-12-14]** Mid-January ship, roughly one month from the meeting, across the holidays. Wireframe fidelity is fine for the scaffolding handoff.

### 4.2 Data model
- **[DECIDED 2026-12-14]** The existing RPM database is likely kept; hierarchy **category → project → event/block** stays.
- **[DECIDED 2026-12-14]** Categories "largely unchanged from current software".
- **[OPEN]** The exact fields on each entity (Alex is to send "field requirements" [ASSIGNED]).
- **[OPEN]** How the backend represents blocks, Results and Purposes, and how "event" maps to Block Time.
- **[DECIDED 2026-12-14]** Pain points to design around or flag: fixed week start, actions vs events split, convoluted block logic. Onboarding asks for a week start day (§2.7), which conflicts with the fixed week start unless the backend changes. [OPEN]

### 4.3 Calendar
- **[DECIDED 2026-12-14]** No server-side writes. Tony proposes; the user confirms in the UI.
- **[DECIDED 2026-12-14]** Chronify could not categorize incoming events; alternatives to be evaluated; security concerns about full calendar access (§2.9).
- **[OPEN]** Whether the app can *read* the user's calendar in January, and through what mechanism.
- **[ESTEBAN 12-09]** D4: calendar is read-and-propose; writes only on one-tap approval. Consistent in spirit with the meeting's propose-and-confirm approach, but the meeting does not say the proposal is written to the external calendar.

### 4.4 Security
- **[ASSIGNED]** Spork's sweep of the RPM repo, including PII at rest and calendar connection security, before native integration.

### 4.5 Tony AI SDK abilities (as stated in the meeting)
- **[DECIDED 2026-12-14]** Can send **page-context updates during a live call**.
- **[DECIDED 2026-12-14]** Can surface backend **change notifications** as a modal with a deep link.
- **[DECIDED 2026-12-14]** Gets an **RPM custom prompt** when the user is in RPM.
- **[OPEN]** Structured output from a voice conversation into RPM records; writing to the RPM database; proactive messages or pushes. None of these is stated in the meeting notes.

---

## 5. Design deliverables and owners, in priority order

| # | Deliverable | Owner | Label | Notes |
|---|---|---|---|---|
| 1 | **Categories**: wireframes + field requirements | Alex → Alex Hall | [ASSIGNED] | "high confidence"; first to scaffold |
| 2 | **Weekly views**: List, Calendar, Schedule; wireframes + field requirements | Alex → Alex Hall | [ASSIGNED] | Second to scaffold |
| 3 | **Scaffolding** in the app for 1 and 2 | Alex Hall | [ASSIGNED] | Basic; not pixel-perfect |
| 4 | **UI iteration** on Jay's early screens and the V3 prototype; fix inconsistencies between screens | Esteban with Alex | [ASSIGNED] | Starting point for the mobile concepts |
| 5 | **Navigation placement** confirmation | Jay | [ASSIGNED] | Before Alex Hall builds |
| 6 | Security sweep | Spork | [ASSIGNED] | |
| 7 | Tony AI access to RPM tooling (test twin first) | Ian | [ASSIGNED] | |
| 8 | RPM Go retirement plan | No owner named | [ASSIGNED] | After Tony AI RPM covers full functionality incl. Android |

- **[OPEN]** Deadline for Esteban's wireframes relative to sprint planning prep on Dec 16.
- **[ASSUMPTION]** Other screens (homepage, onboarding, chat drawer, check-in) will follow after categories and weekly views. Not stated in the meeting.

---

## 6. Working assumptions for the January MVP

Everything in this section is **[ASSUMPTION]** unless tagged otherwise. These are reconciled with the Dec 14 meeting; where a draft said otherwise, the meeting wins.

### 6.1 Product shape
- **[ASSUMPTION]** January is a **native mobile planner UI inside Tony AI** built on the existing RPM hierarchy (categories, projects, blocks/events), not the pitch's conversation-plus-thin-list. Basis: meeting §2.2, §2.3, §2.8. The pitch's January scope (3-minute kickoff, MAP list, two triggers) is **[PITCH]** only.
- **[ASSUMPTION]** The **week** is the operational center: the homepage opens on the week's plan, and Plan My Week is the weekly ritual entry.
- **[ASSUMPTION]** Tony AI is a **layer over the planner** (chat drawer, check-ins, prompts), not the only surface.

### 6.2 AI behavior
Below, **[ESTEBAN 12-09]** is shorthand for [DECIDED 2026-12-09, Esteban's call, not yet aligned with stakeholders].
- **[ESTEBAN 12-09]** **D1: AI proposes, user owns.** Tony AI may draft an Outcome/Result and a Purpose; the user confirms or edits them **in their own words** before anything is committed. Unconfirmed drafts are not scheduled or used for proposals.
- **[ESTEBAN 12-09]** **D2:** keep a MAP list, but review by Result. A repeated rollover offers RPM moves (keep, move to another action from the menu, chunk, leverage, delete/not needed) and never just reschedules. The "3x rollover" trigger itself is [PITCH].
- **[ESTEBAN 12-09]** **D3:** "rules and excuses" interventions, if any, are curious coaching questions in Tony's voice, never accusing, and dismissible. The feature is [PITCH].
- **[ESTEBAN 12-09]** **D5:** overload is shown as neutral information, never red; no shame or overdue lists.
- **[ESTEBAN 12-09]** **D6:** in a full weekly ritual, "Shape the plan" (priority, duration, Must star, leverage) cannot be skipped; in a short kickoff, the AI suggests musts and must time and the user confirms.
- **[ESTEBAN 12-09]** **D7:** "Imagine it done" belongs to the daily loop, not the weekly ritual.
- **[ASSUMPTION]** Backend changes made by Tony AI appear to the user through the change-notification modal with a deep link (§2.8), which gives the user a chance to review. How that modal relates to D1's confirm gate is [OPEN].

### 6.3 What to carry from the RPM method into each screen
Citations point to the course file. These are design inputs, not decisions.

| Screen | Method to carry | Course § |
|---|---|---|
| **Categories list** | Categories are "drawers" for constant improvement, with juicy names; balance across areas; measured at least weekly. Counts vary (most people 5–8); "7" is the software's number, not a course rule. | 3.4, 3.7 |
| **Category detail** | Per-category Magnificent 7: Ultimate Vision, Ultimate Purpose, Roles, 3-to-Thrive, Resources, 1-year and 90-day Results, RPM action plans. 1-year and 90-day outcomes belong to the **category**, not to projects; a 90-day outcome becomes a project or a block depending on size. V3 shows vision, purpose and a role subtitle. | 3.6, 9.4 |
| **Driving Force** (if surfaced) | Ultimate Vision, Ultimate Purpose, identity; reviewed weekly (Stage 1). Code of Conduct sits next to it. | 3.2, 12.3, 8.3 |
| **Weekly List** | Stage 3: capture category by category, chunk into blocks, build blocks with Result, Purpose, MAP; musts; Top Three ("3-to-Thrive" in the workbook). Show Result and Purpose above actions so it doesn't read as a to-do list. | 8.3, 4.1–4.7, 5.2 |
| **Weekly Calendar / Schedule** | Commit to **Block Time** against a Result; Block Time can move but does not go away. Fixed items vs Block Time. Weekly commit grid reveals overload (neutral, D5). "You don't plan your days when you're planning your weeks." | 6.4, 8.3, 10.8 |
| **Day view** | 5 Master Steps for the day; Complete, Measure, Celebrate; marking key (done, leveraged, not needed, partial, carried). | 6.1–6.6 |
| **Homepage** | Weekly core outcomes ("Five to Thrive"); reconnecting with categories. | 8.3 |
| **Plan My Week** | Four stages: connect to Driving Force; own categories, roles and goals; create the master plan; set yourself up to win. About an hour in TOYL. | 8.1–8.4 |
| **Capture Action** | Capture anytime; default target is the week; every item resolves into a block, a new block, or deletion. | 5.1, 6.2 |
| **Check in with Tony / Coach** | Complete, Measure, Celebrate; "Did I get the result?"; learn from the past; magic moments. | 6.6, 8.3, 12.4 |
| **Projects** | Size, not deadline, makes a project; Ultimate Result, Ultimate Purpose, Key Results (each a block). Projects are optional. | 7.1, 3.7 |
| **Onboarding** | Psychology first; categories and vision are setup done once and rarely changed. Voice brain dump = Capture. | 2.9, 3.1, 5.1 |
| **Magic Moments / Right now** | Magic moments are "the juice of life"; gratitude. | 12.4, 12.7 |
| **Master RPM** | Learning the system; mastery through repetition. | 2.9 |

### 6.4 Terminology
- **[ASSUMPTION]** UI copy may say "Outcome" (pitch, V3 "core outcomes") or "Result" (TOYL). TOYL treats them as near-synonyms (course §4.2). Which word the product uses is [OPEN].
- **[ASSUMPTION]** "Five to Thrive" (V3, meeting) vs workbook "3-to-Thrive" (top 3–5 results, course §8.3). Treat "Five to Thrive" as the product label for this week's core outcomes [DECIDED 2026-12-14 as the homepage element]; the count is [OPEN].

### 6.5 Existing RPM software
- **[ASSUMPTION]** For January, the **existing data structures are a constraint** (meeting §2.8), and categories are largely unchanged from the current software (§2.3). The **old UI is still not a design reference**. See §10.

---

## 7. Proposed next steps for Esteban

All items **[ASSUMPTION]**: a proposed sequence, not agreed.

1. **Prepare for sprint planning prep, Wed 2026-12-16.** Bring a screen inventory (§9), the list of inconsistencies between Jay's screens and V3, and the open questions in §8 that block categories and weekly views.
2. **Categories list and category detail.** Align with Alex's wireframes and field requirements; decide what of the Magnificent 7 shows (vision, purpose, role, 1-year/90-day outcomes); resolve "7 areas" vs "All 6 categories".
3. **Weekly views: List, Calendar, Schedule.** Define how blocks (Result + Purpose + MAP) appear; decide how the "No time planned" / "Scheduled" split is presented; propose the Calendar layout (not captured).
4. **Homepage.** Five to Thrive cards with Check in, week strip, Capture Action / Plan My Week / Coach, Categories, and what sits below (Right now, Magic Moments, Master RPM).
5. **Onboarding flow.** Planning day, week start, check-in time → category setup → plan-your-week walkthrough; voice brain dump entry; new-user prompts.
6. **Chat drawer and check-in.** 75% drawer over RPM screens; Check in with Tony on outcome cards; change-notification modal; call ends when leaving RPM.
7. **Navigation.** Bottom nav vs Programs placement vs top-left menu, pending Jay.
8. **Hand off** wireframe-fidelity screens to Alex for Alex Hall.

---

## 8. Open questions

All **[OPEN]**.

**Navigation and placement**
1. Final placement: under Programs + top-left menu (meeting, pending Jay) or an RPM tab in the bottom nav (V3)? Jay's concept has no RPM tab.
2. Is the top-left submenu Jay's side menu?

**Homepage and outcomes**
3. How many core outcomes make "Five to Thrive", and how are they chosen (top results of the week, per category)?
4. Why does V3 say "7 areas of life" but show "All 6 categories"?
5. What do Check in, Coach / Coach Me, Capture Action and Plan My Week each open?
6. Are "Right now", "Magic Moments" and "Master RPM" in January scope?

**Categories**
7. Which fields does a category hold in the existing DB (vision, purpose, role, outcomes, image)?
8. Are there exactly 7 categories, or can users add, rename or remove them? Onboarding creates "a few".
9. Do 1-year and 90-day outcomes appear on category detail?

**Weekly views and data**
10. How does the backend's "event/block" map to RPM blocks and Block Time?
11. How are Result and Purpose stored and displayed for a week's blocks?
12. Can the actions vs events split be hidden or merged in the UI?
13. Can week start become configurable (onboarding asks for it; backend is fixed)?
14. What does the Calendar view look like?
15. Are projects surfaced in January, and where?

**Tony AI**
16. What does the voice brain dump produce, and where does the user confirm it?
17. Can Tony AI write to RPM data, and does the user confirm via the change modal?
18. Does the "call ends when leaving RPM" rule apply to the chat drawer too?
19. What is in the RPM custom prompt?

**Calendar**
20. Can the app read calendars in January? Which providers?
21. Where does a confirmed proposal land: only in RPM, or also in the external calendar?

**Scope and process**
22. Product name in the UI.
23. Exact January date and release type.
24. Existing RPM users' data: shown as-is on first open?
25. Visual direction: does V3's light gradient style carry over? (Earlier sources note Tony dislikes black UI; unconfirmed for this work.)
26. Who approves method fidelity and final designs?

---

## 9. Screen inventory for mobile concept work

All priorities are **[ASSUMPTION]** except P1 for categories and weekly views, which follow the Dec 14 order [ASSIGNED].

Priority: **P1** = needed for the first scaffolding (categories, weekly views); **P2** = next; **P3** = later or scope unclear. Status: **V3** = in the V3 prototype; **Jay** = in Jay's concept; **New** = no existing screen.

| Screen | Purpose | Key elements | RPM method served (course §) | Status | Priority |
|---|---|---|---|---|---|
| Categories list / grid | See all areas of life | Category cards with image and name; "7 areas of life"; all-categories entry | Categories as drawers (3.4) | V3 (grid on home), Jay (sections) | P1 |
| Category detail | Vision and purpose for one area | Name, role subtitle, Ultimate Vision, Ultimate Purpose; possibly 1-yr/90-day outcomes, projects | Magnificent 7 (9.4); outcomes per category (3.6) | V3 | P1 |
| Category create / edit | Guided setup and edits | Name, image, vision, purpose | Setup once, rarely changed (3.1) | New | P1 |
| Weekly List | See the week's actions by category | Week header, totals, day strip, List/Calendar/Schedule switch, category groups, must filter | Stage 3 master plan; blocks (8.3, 4) | V3 | P1 |
| Weekly Calendar | See the week on a calendar | Not captured | Block Time (6.4, 10.8) | V3 (tab exists), Jay (month + day) | P1 |
| Weekly Schedule (day) | See one day | "No time planned" vs "Scheduled", times, durations | Day plan; schedule (6.5) | V3 | P1 |
| Block detail / editor | Build or edit one RPM block | Result, Purpose, MAP actions with priority, duration, must, leverage | The RPM Block (4) | New | P1 [ASSUMPTION] |
| RPM homepage | Week at a glance, entry to planning and AI | Five to Thrive cards + Check in; week strip; Capture Action, Plan My Week, Coach; Categories | Weekly ritual; top results (8.3) | V3 | P2 |
| Right now / Magic Moments | Quick state and gratitude actions | "Get out of overwhelm", "Capture a magic moment", Magic Moments | Chunking (5.2); magic moments (12.4) | V3 | P3 |
| Master RPM | Learn the system | TED coaching, RPM event | Mastery (2.9) | V3 | P3 |
| Capture Action | Capture quickly | Input (voice/text), target week/category | Capture (5.1) | New (Jay: "+ ADD AN ACTION") | P2 |
| Plan My Week | Weekly planning ritual | Stages, chunking, blocks, commit | Four stages (8.2–8.4) | New | P2 |
| Check in with Tony | Reflect on one outcome | Voice/chat with outcome context | C-M-C (6.6) | New (button in V3) | P2 |
| Chat drawer | Talk to Tony while in RPM | ~75% height drawer, page context | AI as coach (13.4) | New | P2 |
| Onboarding 1: patterns | Planning day, week start, check-in time | Pickers | Weekly cadence (8.1) | New | P2 |
| Onboarding 2: categories | Guided creation of a few categories | Category suggestions, naming | Categories (3.4) | New | P2 |
| Onboarding 3: plan your week | Walkthrough | "Get out of overwhelm", "learn to think RPM-style" | Weekly ritual (8) | New | P2 |
| Voice brain dump | Onboarding entry | Voice capture | Capture (5.1) | New | P2 |
| Change notification modal | Review backend changes | Message (e.g. "Category added"), deep-link button | User owns the plan (D1) | New | P2 |
| Calendar proposal confirmation | Confirm Tony's proposed schedule | Proposed blocks, confirm/edit | Block Time; propose-and-confirm (6.4) | New | P3 |
| Projects list / detail | Multi-result efforts | Ultimate Result, Purpose, Key Results | Projects (7) | New | P3 |
| Navigation: Programs entry, top-left menu | Reach RPM | Programs section; side menu with RPM | n/a | Jay (side menu) | P2 |
| Driving Force | Life-level vision | Ultimate Vision, Purpose, identity; Code of Conduct | Driving Force (3.2) | New | P3 |

---

## 10. Guardrails for Claude when mocking up

1. **Mobile-first, native, inside the Tony AI app.** Design for phone screens in the Tony AI app's navigation. Not a web planner, not a standalone RPM app. [DECIDED 2026-12-14]
2. **Do not invent decisions.** Keep labels. Present anything based on [ASSUMPTION], [OPEN] or [PITCH] as a proposal or variant, and say which.
3. **The method comes from the course file.** Use `rpm-master-context.md` for RPM concepts, order and vocabulary. Do not import method claims from product drafts.
4. **"AI proposes, user owns."** [DECIDED 2026-12-09, Esteban's call, not yet aligned with stakeholders] Tony AI may draft; the user confirms or edits in their own words. Calendar proposals are confirmed by the user in the UI. [DECIDED 2026-12-14]
5. **Existing RPM software: data vs UI.** The earlier rule was "don't use the current RPM software as a design reference." It has changed in one respect: the January build likely keeps the existing RPM database and hierarchy (category, project, event/block), and categories are "largely unchanged from current software." [DECIDED 2026-12-14] So **existing data structures are a constraint** on what screens can show. The **old UI is still not a design reference.** The course file's rule 0.4 still applies to the old software's interface.
6. **Respect the data model.** Don't propose screens that need entities or fields the hierarchy doesn't have without labeling them as requiring backend work.
7. **Calendar limits.** No server-side calendar writes. [DECIDED 2026-12-14]
8. **Start from what exists.** Iterate from Jay's screens and the V3 prototype [ASSIGNED]; resolve inconsistencies rather than starting over, unless Esteban asks.
9. **Wireframe fidelity is enough** for the scaffolding handoff. [DECIDED 2026-12-14]
10. **Don't turn RPM into a to-do list.** Keep Result and Purpose visible with actions (course §2.10, Appendix A).

---

## 11. Conflicts between the Dec 9 drafts and the Dec 14 meeting (meeting wins)

| # | Draft position (2026-12-09, unreviewed) | Dec 14 meeting | Resolution |
|---|---|---|---|
| 1 | January = pitch V1: 3-minute voice kickoff, MAP list, calendar read-and-propose, two triggers; conversation is the entry (roadmap-v2, pitch-analysis) | Native RPM section with homepage (Five to Thrive + Categories), weekly views, onboarding | Meeting wins: January is a native planner section. Pitch scope is [PITCH] only. |
| 2 | Categories and Driving Force deferred to April (roadmap-v2 §2.4) | Categories are a core homepage element and the first scaffolding priority | Meeting wins. |
| 3 | Existing RPM user data and migration cut from January (roadmap-v2 §2.4) | If existing DB is kept, existing RPM users get their data immediately | Meeting wins. |
| 4 | Existing RPM software is not a reference; build clean (brief, IA v2) | Existing DB likely kept; categories largely unchanged from current software | Data model is a constraint; old UI still not a design reference (§10.5). |
| 5 | Phase 2 / full method targeted at April (roadmap-v2, stakeholder Q12) | RPM event moved to first week of February | Meeting wins; April is no longer the reference date. |
| 6 | Platform: mobile inside Tony AI, iOS/Android; web to confirm (drafts' pitch reading) | Native, "not a web app" | Consistent; meeting confirms native. |
| 7 | Calendar: read Google/Apple, write on one-tap approval (D4, pitch) | No server-side writes; Tony proposes, user confirms in UI; Chronify limits | Meeting wins on mechanism; D4's user-approval principle is compatible. |
| 8 | IA v2: standalone planner, Week hub, web/tablet first; mobile tabs Week · Today · + · Wins · More | Native section under Programs in Tony AI | Meeting wins. |
| 9 | Onboarding: path chooser, first Result, Driving Force draft (IA v2 §4) | Planning day/week start/check-in time → categories → plan-your-week walkthrough; voice brain dump entry | Meeting wins. |
| 10 | Name OUTCOME™ | "RPM in TonyAI" | Name [OPEN]. |
