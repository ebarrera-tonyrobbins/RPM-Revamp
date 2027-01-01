# RPM Revamp — Information Architecture v2

**Draft v0.1 · 2026-12-09.** Companion to `product-brief.md`. Source rule: TOYL primary; 2025 guide and Fast Track secondary; TOYL wins conflicts. Not derived from the current software.

**Hub decision:** the **Week** is the home of the product. The first screen after setup is the week. Everything else feeds the week or is fed by it. Today is the week's execution view. Life is the week's anchor. Projects, Leverage and Wins are the week's supporting data.

---

## 1. Objects and relationships

```mermaid
flowchart TD
  subgraph LIFE["Life: set once, reviewed weekly"]
    DF["Driving Force<br/>Ultimate Vision + Ultimate Purpose + Identity"]
    COC["Code of Conduct<br/>be-states, daily check"]
    CAT["Category of Improvement<br/>juicy name, vision, purpose, 1-yr and 90-day Results, wheel score"]
    ROLE["Role<br/>juicy identity, a tag"]
    DF --> CAT
    DF --- COC
    CAT --- ROLE
  end

  subgraph WORK["Work: changes every week"]
    PROJ["Project<br/>ultimate Result + Purpose, key Results"]
    BLOCK["Block<br/>Result + Purpose + MAP"]
    ACT["Action<br/>PRI, DUR, Must star, LEV, status"]
    CAP["Capture item<br/>Ideas/Wants/Needs or Communications"]
    LEV["Leverage hand-off<br/>who or what, check-ins"]
    CAT -->|"1-yr/90-day goal becomes"| PROJ
    CAT -->|"filters"| BLOCK
    PROJ -->|"each key Result is a"| BLOCK
    BLOCK -->|"MAP is a menu of"| ACT
    ROLE -.->|"tags"| BLOCK
    CAP -->|"chunks into"| BLOCK
    CAP -->|"or is deleted"| TRASH(("deleted"))
    ACT -->|"or whole Block"| LEV
  end

  subgraph TIME["Time: the hub"]
    WEEK["Week Plan<br/>Top Three, commit grid, challenges + backup"]
    DAY["Day Plan<br/>timeline, C-M-C"]
    BT["Block Time<br/>hours against a Result, movable"]
    FIX["Fixed item<br/>appointment, immovable"]
    WEEK -->|"assigns Blocks and hours to days"| BT
    BT --> DAY
    FIX --> DAY
    WEEK -->|"Mon to Sun"| DAY
  end

  subgraph SCORE["Score: closes the loop"]
    WIN["Win<br/>achievement, magic moment, lesson, who I was"]
    PATH["Pathway to Power<br/>saved Block, Project or plan"]
  end

  DF -.->|"read back at start of"| WEEK
  CAT -.->|"reviewed in Stage 2"| WEEK
  BLOCK --> BT
  DAY -->|"C-M-C"| WIN
  WEEK -->|"C-M-C"| WIN
  PROJ -->|"project C-M-C"| WIN
  WIN -->|"feeds Learn from the past"| WEEK
  ACT -->|"carry over: next day, week capture, or copy Block"| CAP
  BLOCK -.->|"save"| PATH
  PATH -.->|"reuse"| BLOCK
```

### Object definitions

| Object | What it holds | Key rules (source) |
|---|---|---|
| **Driving Force** | Ultimate Vision, Ultimate Purpose, Identity ("who are you going to be?"). Carries the Code of Conduct. | One per user. Rarely changes: "two-thirds of it you will never have to do again" [TOYL D8 T04], but is read weekly [TOYL D8 T05]. Always editable ("use pencil" [TOYL D7 T08]). |
| **Roles** | Juicy identity titles ("Adonis", "Fun Phantom"). | A **tag** on categories and blocks, not a top-level structure: "some people try and manage your life through roles. But … I got dozens" [TOYL D3 T10]. "Roles are to categories what purpose is to results" [TOYL D3 T11]. A week prompt: "who am I going to be this week?" [TOYL D4 T01]. |
| **Category of Improvement** | Name, vision, purpose, 1-yr and 90-day Results, wheel score, resources. Belongs to the Personal or Professional area. | **User-defined count.** Most people have 5–8 [TOYL WB p.33; D3 T07]. Soft cap 12. Tony has about 20 [D3 T04]. "Categories don't go away" [D7 T07]. They are filters, "instead of the fears, instead of the short-term desires" [D7 T02]. The six wheel spokes are examples only [TOYL D3 T05; SC Day 3]. |
| **Project** | Ultimate Result, Ultimate Purpose, key Results (each its own Block), project calendar, total and Must time. | "More than a day, more than a week" [TOYL D7 T04]. A key Result is "merely a shortcut name for an RPM block" [D7 T07]. A project is a pointer in the week, not a copy [D8 T08]. |
| **Block** | **Result** (optional "how I'll know" [D9 T05]), **Purpose**, **MAP**, category, optional role tags, optional project parent, Total and Must time. | Result centre, Purpose right, MAP left [TOYL D5 T07]. Allowed as a draft without Purpose; **cannot be committed without it** [TOYL WB p.60]. A Result need not come from a capture item [TOYL D6 T08]. |
| **Action** | Title, **PRI**, **DUR**, **Must** star, **LEV**, status. | The MAP is "a menu of choices, not a list of 'have-tos'" [TOYL WB p.60]. Musts are the 20% that give 80% [WB p.73]. Status uses the TOYL key: ✘ done, ○ leveraged, ■ not needed, ✔ partial or in progress, ➜ carried [TOYL WB p.76; D6 T09]. |
| **Capture item** | Text, bucket (Ideas/Wants/Needs or Communications), target (week by default, or a specific day), category hint. | Resolves into a block or is deleted [TOYL D6 T05]. |
| **Block Time** | A block, a day, hours, and an optional start time. | Booked against the Result. Movable, but "does NOT go away" [TOYL WB p.67]. Shows as "busy" on an external calendar [WB p.96]. |
| **Fixed item** | An appointment or other scheduled item, usually involving others. | Immovable: "schedule things don't move" [TOYL D6 T11]. Never owned by a Result. |
| **Week Plan** | Week-of date, ritual progress, Top Three (3, up to 5; or 3 professional and 2 personal [TOYL D8 T08]), profound musts, "likely challenge → backup" notes, commit grid, project pointers, last-week review. | One per week. Built in the four-stage ritual. |
| **Day Plan** | Date, blocks pulled from the week, day capture, timeline, morning and evening questions, C-M-C. | Planned on the day [TOYL D8 T08]. 4–6 blocks max [TOYL D6 T02]. |
| **Leverage hand-off** | An action or a whole block, the person or tool, hand-off text (Result and Purpose, optional map), check-in dates, effort time vs elapsed time. | You remain responsible [TOYL D6 T05]. Hand-off test: "they don't have to ask you anything" [Mini T04]. Check-ins at roughly ⅓ of the timeline, before it's due [FT S5; Guide S5 p.30]. |
| **Win** (celebration) | An achievement (a Result, not an action), a magic moment, a lesson, "who I was", all with a date and source. | Journal 4–6 a day [TOYL D6 T04]. Weekly: 5–12 [D8 T08]. Two lists in the workbook: achievements and magic moments [WB p.77]. |
| **Pathway to Power** | A saved Block, Project or Plan, "any RPM Plan that's already created that you can use or adapt" [TOYL SC p.29]. | Phase 2. |

**Relationship rules** (these are the decisions the schema must keep):
1. The **same Result flows down**: 90-day goal → Project key Result → weekly Block → daily Block Time. We don't fork it into unrelated tasks.
2. **Carry-over lands in Capture** by default. For an unfinished block, the user can instead **copy the whole block** to a specific day or to next week. "I've already built the RPM block. I can just copy it." [TOYL D6 T09]
3. **Must exists at two levels:** Must *actions* inside a block (the interrupted-mode filter), and Top Three Must *Results* for the week.
4. **Block Time is hours first, clock time second.** The week assigns hours to days. Clock times are set in Today, except for profound musts, which are placed in Stage 4 [TOYL D8 T08–T09]. This satisfies every source variant on whether appointments or Block Time come first [KB §26 #4].
5. **Recurring Results are real.** "Every day, I know I'm going to make major progress on my physical body" [TOYL D6 T11]. We recur *Results*, never tasks. The mechanics are not taught [KB §27], so MVP is "copy to next week".

---

## 2. Navigation model

**Five destinations and one persistent action.** Home is **Week**.

| Destination | What it is | Opens on |
|---|---|---|
| **Week** (hub, default home) | The Hour of Power, the commit grid, Top Three, leverage "in flight", and the capture inbox. | Before the ritual is done: your Driving Force line and a "Start your Hour of Power" button. After it: the week board. |
| **Today** | The day's blocks, timeline, current-block view, interrupted mode, and C-M-C. | The block you're in now. |
| **Projects** | Project list and project pages, with key Results as blocks. | Active projects. |
| **Life** | Driving Force, Categories, Roles, Code of Conduct, wheel. | Driving Force. |
| **Wins** | Celebrations, weekly recaps, pathways. | Latest week. |
| **+ Capture** (persistent action, not a destination) | One field. Default target: this week. | Always available, including mid-ritual. |


```mermaid
flowchart LR
  CAPTURE(["+ Capture<br/>always available, defaults to this week"])
  subgraph HUB["Week: the hub"]
    S0["Stage 0<br/>Capture all week"] --> S1["Stage 1<br/>Connect to Driving Force"]
    S1 --> S2["Stage 2<br/>Own categories, roles, goals"]
    S2 --> S3["Stage 3<br/>Create the master plan"]
    S3 --> S4["Stage 4<br/>Set yourself up to win"]
  end
  LIFE["Life<br/>Driving Force, Categories, Roles"]
  PROJ["Projects"]
  TODAY["Today<br/>plan, run, C-M-C"]
  WINS["Wins"]
  LEVV["Leverage in flight<br/>inside Week and Today"]
  CAPTURE --> S0
  LIFE --> S1
  LIFE --> S2
  PROJ -->|"project check in Stage 3"| S3
  S4 -->|"hours assigned to days"| TODAY
  TODAY -->|"carry over to capture"| S0
  TODAY -->|"C-M-C"| WINS
  WINS -->|"Learn from the past, Stage 3a"| S3
  S3 -.-> LEVV
  TODAY -.-> LEVV
```

**Why this shape**
- Week, not Today, is home. Tony: "the cornerstone of RPM planning" [TOYL WB p.109]; "you don't want to load up Tuesday until I looked at my week as a whole" [TOYL D8 T05].
- Capture is **not** a place to browse, but it is **always one tap away**. It resolves inside the ritual, which prevents it becoming a to-do inbox [TOYL D1 T11].
- Life is a destination because "you can't have a plan for your day until you have a plan for your life" [Mini T02; TOYL D4 T15], but it is reached mostly *through* the ritual.
- Leverage is a view inside Week and a field on blocks. It is not a "People" tab.

**Platform hypothesis (open).** The ritual needs space: web or tablet first. Mobile owns Capture, Today and a simplified step-by-step ritual. Mobile tabs would be: Week · Today · **+** · Wins · More (Projects, Life).

**Rules for every screen**
- The first thing shown in the ritual is your own Driving Force, not a task list.
- A Result always appears with its Purpose.
- One question per screen in the ritual, in the order Tony asks it. "Sequence matters" [FT S3; TOYL D1 T10].
- No red overdue state anywhere (principle 9).
- Spatial grouping for chunking. "RPM is also a visual chunking system." [TOYL D5 T06]

---

## 3. Key screens per loop

### Loop A — Weekly ritual (target about 60 min; first runs about 50% longer [Mini T02])

| Stage | Screen | Content |
|---|---|---|
| **0 · Capture all week** | **Capture inbox** | Two buckets: Ideas/Wants/Needs and Communications. Category-by-category view ("a one-page typed list of all his categories" [TOYL D8 T08]). "Nothing left unchunked" counter. |
| **Enter** | **Hour of Power entry** | A recurring locked appointment ("Make it a 'must'!" [TOYL WB p.113]). Short state step: choose music, breathe, one question. A progress map and a resume option. |
| **1 · Connect** (5–10 min) | **Driving Force read-back** | Your Vision, Purpose and Identity, large. "A gut level" answer, not a perfect one [TOYL D8 T06]. Edit is secondary to read. |
| **2 · Own your categories** (about 10 min) | **Category cards** (one at a time) | "How am I doing here?" (wheel slider), vision, purpose, 1-yr and 90-day goals, roles. "What needs to happen now?" drops into Capture, tagged to the category [TOYL D8 T07; WB p.113]. |
| **3 · Create the master plan** | **3a Learn from the past** | Last week's wins as Results, magic moments, and "what didn't get done": outcomes and *why*, not actions [TOYL D8 T08]. This writes Win entries. |
| | **3b Project check** | Active projects, with "does a key Result move this week?" This leaves a pointer, not a copy. |
| | **3c Chunk** | Drag capture items into groups. Each group becomes a draft Result. Unmatched items prompt "create a block or delete". |
| | **3d Block builder** | Result → Purpose → MAP, in that order. A fourth step, "Shape the plan", adds PRI, DUR, Must star and LEV. Result and Purpose are always visible. |
| | **3e Commit grid** | Numbered blocks with keywords, assigned to days with hours. Per-day totals and an overload banner [TOYL D8 T08]. Total Must Time shown against free hours. |
| | **3f Top Three** | Pick 3 (up to 5; optionally 3 professional and 2 personal). |
| **4 · Set yourself up to win** | **Profound musts** | Place the top Results at specific times first, around fixed items [TOYL D8 T09]. |
| | **Anticipate** | For each profound must: "likely challenge → strategy → backup plan" [TOYL D8 T09; WB p.128]. |
| | **Imagine it done** | A short pause: "close your eyes and imagine … that day being done" [TOYL D6 T11]. |
| **Close** | **Week locked** | One-screen summary of Results and Purposes. Nothing pushes to Today until the user closes. |

### Loop B — Daily planning (10–15 min; beginners 30–40 [TOYL D6 T11])

| Moment | Screen | Content |
|---|---|---|
| Morning | **Plan the day** | Starts with the question "What's the most important Result of this day?" [TOYL D6 T02]. Shows blocks from the week, day-specific capture, and recurring Results. Soft cap of 6 blocks. |
| | **Timeline** | Fixed items plus Block Time labelled by Result. Hours from the week, clock times set here. Optional: morning power question and incantation. |
| During | **Current block** | The Result and Purpose in large type; the MAP as a menu. "Re-entry" view: "the purpose will bring the emotion back" [TOYL D6 T02]. |
| | **Interrupted mode** | One tap: show asterisked musts with total must time [FT S2–S3]. "Which one's next?" [TOYL D6 T11]. |
| | **Move a block** | Moves, never deletes [TOYL WB p.67]. |
| Evening | **Complete · Measure · Celebrate** | Mark actions with the key. "Did I get the result I was after?" [TOYL D6 T11]. Wins and magic moments. A configurable evening question (two canonical versions [KB §26 #13]). Carry-over targets: tomorrow, a specific day, this week's capture, or copy block. |

### Supporting loops

| Loop | Screens |
|---|---|
| **Capture** | Quick-capture overlay (single field, defaults to week, optional day or category). Capture inbox (above). "Resolve" sweep. |
| **Leverage check-in** | **Hand-off sheet** (Result, Purpose, optional map, recipient, effort time vs due date), **In-flight list** (grouped by next check-in), **Check-in nudge** ("before it's due, not after it's late" [Guide S5 p.30]), close-out (the leveraged Result is marked ○, then ✘ when achieved). |
| **Projects** | Project page (ultimate Result and Purpose; key-Result blocks; Must results; calendar [TOYL D7 T04]); project C-M-C ("Your completed Project is now a Pathway to Power" [TOYL WB p.89]). |
| **Life setup** | Driving Force editor; category setup (user-defined; suggestions as examples); roles; Code of Conduct with daily check "have I been this way today?" [TOYL D10 T08]. |

---

## 4. Onboarding

**Principle:** psychology before mechanics is how TOYL teaches, and it is how real users stay. But a new user can't wait ten days for a first win. We open with *one real Result* (the Fast Track on-ramp [FT S4; Guide S3 p.19]) and then pull the Life Plan in through the first weekly ritual. "Two-thirds of it you will never have to do again" [TOYL D8 T04], so setup happens once.

### Path chooser (first screen)
Three cards: **New to RPM** · **I took Time of Your Life** · **I use a paper planner**.

### Default path — "First Result, then your week"
1. **First Result in about 10 minutes.** The 3 questions in order: "What do you want? Why do you want it? How are you going to achieve it?" [TOYL D1 T10]. Push for specifics ("Fine, here's $2" [TOYL D1 T01]) and for an emotional purpose, not "a 50-cent word" [TOYL D1 T10]. Ends with a real Block.
2. **Choose your weekly hour.** Pick a time ("lock in the time and don't change it" [TOYL D8 T05]). Sends a calendar invite.
3. **Driving Force draft**, in your own words and rewritable. May be skipped; Stage 1 of the first ritual asks again.
4. **Categories.** Offer 6–8 examples (Physical, Emotional, Family, Friends, Finances, Career…), all renameable to something "juicy" [TOYL D3 T09; D3 T11], plus add your own.
5. **First guided ritual.** Long mode, with extra teaching text and a time expectation: "It takes longer at first; by the 10th time it takes a third" [Mini T02].

### TOYL graduate path — "Bring your workbook"
- Skips the teaching. Prompts mirror the workbook pages (Ultimate Vision and Purpose questions [TOYL WB p.121], Category pages, Magnificent 7 fields).
- Offers **import by typing or pasting** from the workbook, with a short form per page.
- Offers **links to the relevant TOYL audio day** for each step ("Why this step"). *Licensing is open.*

### Paper-planner path — "Bring your week"
Design aim: **no re-teaching, no re-entering everything, no loss of the paper's feel.**
1. **Skip the teaching.** Show a one-screen map from paper to product: Capture page → Capture inbox; Daily Dozen → Today; Weekly Dozen → the ritual; marking key → the same key.
2. **Paste or type this week's capture list.** Multi-line paste splits into items. (Photo OCR is Phase 2 and risky.)
3. **Type your category names** as they appear in the planner ("drawers"), with your Driving Force from the front of the book [TOYL D10 T10]. One screen each; no re-teaching.
4. **Rebuild this week's blocks in the Block builder.** It mirrors the paper layout (Result centre, Purpose right, MAP left [TOYL D5 T07]), and bulk-adds actions.
5. **Hybrid, not replacement.** Printable weekly commit grid and day pages come in Phase 2. Tony: "You can do it either way." [TOYL D5 T01]
6. **Skip the Fast-Track first Result** if they say they already have a block, but offer it later.

### First-run rules
- Don't ask a new user to "add tasks" on day one. It "would invert the teaching" [rpm-methodology-notes §4.4].
- Show progress and expected duration; never promise instant speed [Mini T02; TOYL D6 T11].
- No setup is blocking: every setup step can be skipped and is re-offered inside the ritual that needs it.

---

## 5. Changes from earlier drafts, and why

Earlier drafts: `rpm-methodology-notes.md` §4 (the draft IA, with 2025 updates) and `weekly-loop-flow-v0.2` (5-phase weekly flow), both in `/workspace/rpm-revamp/`. Neither was edited. The Design Engineer is rebuilding the flow to four stages; this IA is the spec for it.

| # | Earlier draft | IA v2 | Why |
|---|---|---|---|
| 1 | Weekly loop as 12 steps (notes §4.3) and 5 phases: Reconnect, Look back, Capture & Chunk, Build Blocks, Commit & Schedule (v0.2) | **Four TOYL stages**: Connect, Own categories, Create the plan, Set yourself up to win. Look-back, capture, chunk, build and commit become sub-steps of Stage 3. | The Esteban decision that TOYL is the primary source. The five phases came partly from the 2025 guide; TOYL teaches four [TOYL D8 T01; WB p.113]. |
| 2 | Step 10 places Block Time in time slots on the week grid ("drag Results into time slots") | The week assigns **hours per day** in a commit grid. Clock times are set in Today, except profound musts. | "You don't plan your days when you're planning your weeks" [TOYL D8 T08]. Also resolves the conflicting appointment-first vs Block-Time-first orders [KB §26 #4]. |
| 3 | The ritual described as 60–90 min | **About 60 min**, named the Hour of Power. | "To do it will take about an hour" [TOYL D8 T09]. |
| 4 | Capture "is not a primary destination"; Step 1 inside Today, This Week and Project, with an optional quick-capture control | Capture is a **persistent action by design** that **defaults to the week**, with a "nothing left unchunked" resolve state and a category-by-category capture view. | "90% of the time, I don't want to load up Tuesday" [TOYL D8 T05]; "they fit into an RPM plan or … we get rid of them" [TOYL D6 T05]. |
| 5 | Six nav items: My Life, Categories, Projects, This Week, Today, Journal | **Five**: Week (home), Today, Projects, Life (Driving Force + Categories merged), Wins. Plus the + Capture action. | The week is the hub. Driving Force and Categories are one anchor, reviewed in Stages 1–2. "Journal" becomes "Wins" to reflect the C-M-C emphasis [TOYL D6 T04; D8 T08]. |
| 6 | Look-back placed second and could "celebrate" before planning, and what-didn't-happen was per leftover action | Look-back is **Stage 3a**. "What didn't get done" is asked about **Results and why**, not actions. | [TOYL D8 T08]. |
| 7 | Carry-over "always lands in Capture and is re-chunked" | Adds **copy block** and **specific-day** targets. Capture stays the default. | "I've already built the RPM block. I can just copy it." [TOYL D6 T09]. |
| 8 | Leverage a column, with "People" a supporting directory | **Leverage is a first-class object**: a hand-off, check-ins at roughly ⅓ of the timeline, an "In flight" view, effort time vs elapsed time. | "You're still responsible" [TOYL D6 T05]; "I'd check in … three times … I don't pester him" [FT S5]. The audio makes it a loop, not a column. |
| 9 | Roles listed as one of the Magnificent 7 fields | Roles are **tags** on categories and blocks, also a "who am I going to be this week?" prompt. | "Some people try and manage your life through roles" [TOYL D3 T10]; [TOYL D4 T01]. |
| 10 | Wheel spokes "an open question" and the category count unspecified | **Categories are user-defined**, 5–8 typical, soft cap 12. The wheel uses the user's own categories. | [TOYL D3 T07; WB p.33; D3 T05]. |
| 11 | Notes §3.3: "Recurring actions, calendar sync, and AI are not taught" | **Recurring Results** and **calendar busy-holds** are in scope (phased). **Recurring tasks** are not. AI: suggest-only, and not in MVP. | [TOYL D6 T11; D8 T08; WB p.96]. Recurring tasks never appear. AI is never specified [FT S1]. |
| 12 | Notes §8.3 #5: "2025 does not teach a weekly ritual, so This Week is justified only by TOYL" | The weekly ritual is **current practice**, not legacy. | "It's mostly a weekly practice and then a little bit each day" [FT S3]. |
| 13 | Adopt 2025 labels PRI/DUR and drop L | Keep **PRI / DUR / LEV**. Show LEV in the "Shape the plan" step. | Tony speaks all three [TOYL D6 T06; KB implications #3]. |
| 14 | A "Simple block" (2025 grid) as default and "Full block" as opt-in | **One block, progressive.** Result, Purpose and MAP always. PRI, DUR, Must and LEV in a second step. The Must star is **not** hidden. | Musts drive interrupted mode [FT S2–S3]. The 2025 grid omits Must time [Guide S4]. |
| 15 | Daily blocks 3–5 | **Soft cap 6.** | "Five or six" [TOYL D6 T02]. |
| 16 | Top 3-to-Thrive: 3–5 | **Default 3, up to 5.** Optional 3 professional + 2 personal. | [TOYL D8 T08]; the term is workbook-only. |
| 17 | Stage 4 "Anticipate" noted briefly | **Backup plan per profound must**, plus an "imagine it done" pause. | "One plan is not good enough" [TOYL D8 T09]; [TOYL D6 T11]. |
| 18 | Seven Things, Feel-Good Menu, Winning rules, Focus Filter, Time Audit as 2025 supporting tools | **Later phases, not core IA.** Seven Things become capture prompts. Time Audit and Focus Filter are dropped. | Guide-authored or FT-only [KB §26 #31]; TOYL wins. |
| 19 | Time Targets an "optional tool" | **Phase 2 weekly check**, drawn as a target, and "Demand" is not coloured as failure. | "A quadrant doesn't do that" [TOYL D2 T04]; demand builds capacity [TOYL D2 T06]. |
| 20 | Onboarding: "Fast-Track on-ramp, then graduate" | The same shape, plus **three path choices** and a **paper-planner "Bring your week"** path. | Target-user hypotheses H1–H3 in the product brief. |
| 21 | Daily page held "morning/evening question" with one wording | **Configurable evening question** from the two canonical wordings. | [TOYL WB p.76; WB p.81]. |
| 22 | Interruptions not addressed | **Interrupted mode** (musts only, with must time) added to Today. | [FT S2–S3]. |
| 23 | One-vs-two personal and professional canvases was open | **One week plan**, captured category by category. | [TOYL D8 T08]. |

**Unchanged from earlier drafts (and confirmed):** Purpose is first-class; the Block is the basic unit with Result in the middle; Block Time against a Result; leveraged items stay yours; the Week is the operational hub; no task inbox as home; no use of the current software as reference.
