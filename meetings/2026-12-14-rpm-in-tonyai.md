# RPM in TonyAI — 2026-12-14

**Source:** Granola note https://notes.granola.ai/d/not_1p6jheduq1eu3q  
**Meeting time (calendar start, as recorded):** 2026-12-14T15:00:00-04:00  
**Known participants:** Esteban Barrera (note creator) ([email redacted]), Alex Hoisington from Robbins Research International ([email redacted])  
**Transcript:** not available — Granola transcripts require a paid Granola plan, so only the AI summary (and private notes, if any) could be exported.  
**Export:** Granola connector, read-only, January 1, 2027. Summary text is verbatim as returned.

## Private notes

*(none — status: empty)*

## AI summary

### Context and Timeline Shift

- RPM event moved from April to first week of February (due to Tony’s health/schedule changes)
- Target: RPM natively in the Tony AI app by mid-January
- Long-term: Tony AI RPM replaces both the existing RPM software and RPM Go

### Product Direction: RPM in Tony AI App

- RPM as a native tab/section under Programs (not a web app, not a separate experience)
- Also accessible via top-left submenu
- Two core homepage elements agreed on:
  - Core outcomes / “Five to Thrive” for the week
  - Categories (7 areas of life, largely unchanged from current software)
- Tony AI should be context-aware across the whole app, not siloed to the RPM section
  - If user is in RPM, Tony gets a custom prompt indicating that context
  - SDK supports sending page-context updates during a live call
- Key interaction patterns:
  - “Check in with Tony” button on each core outcome card
  - Capture action, Plan My Week, Coach controls on the homepage
  - Chat drawer (slides up ~75% of screen) while navigating RPM screens
  - Voice brain dump as onboarding entry point
- Call/session scoping: call started in RPM ends when user leaves that section
  - May apply this pattern globally across all programs
- Calendar integration: server-side writes not feasible (requires provider review)
  - Approach: Tony proposes schedule, user confirms via UI (clarify-and-verify step)
  - Avoids third-party dependency on Chronify; builds internal control
  - Chronify limitation noted: couldn’t categorize incoming calendar events

### Onboarding Flow

- Onboarding questions to set up user patterns:
  - Preferred planning day and week start day
  - Preferred check-in time
- Secondary onboarding: category setup (guided creation of a few categories)
- Tertiary: “plan your week” walkthrough
- “Get out of overwhelm” and “learn to think RPM-style” prompts for new users

### Database and Backend Assessment

- Current assumption: keep existing RPM database (minimizes Ian’s rework)
  - Ian’s tooling is heavily tied to it; reuse is feasible with some logic tweaks
  - Core hierarchy (category, project, event/block) stays the same
- Known pain points worth examining:
  - Fixed week start day (everyone shares the same start, can’t customize)
  - Actions vs. events distinction disrupts continuity (needed for calendar sync but awkward in-app)
  - Block relationships and logic are convoluted
- Ideal path (if time allows): new database, run in parallel, migrate users over
- Practical constraint: one month, so existing DB likely wins by default
- If existing DB is kept, existing RPM users get their data in the new experience immediately
- Ian to give Tony AI (main) access to RPM tooling; will provide a test twin/chat ID first
- Change notifications: backend signals a value change, native app shows a modal (e.g., “Category added”) with a deep-link button; SDK supports this

### Security, Privacy, and Next Steps

- Security concerns raised around native calendar integration:
  - Full calendar access (PII at rest, connection security) is a bigger surface than Chronify
  - Chronify may be painful, but that pain may exist for good reason
  - Need to evaluate alternatives to Chronify for scope of native integration
- Spork to run security sweep of RPM repo (not recently reviewed) and expand existing sweeps to cover it
- Immediate next steps agreed:
  - Alex to send Alex Hall mockups/wireframes + field requirements to begin scaffolding
  - Alex Hall to build basic scaffolding (categories first, then weekly views) without pixel-perfect design
  - Esteban to work with Alex on UI, iterating from Jay’s early screens and the V3 prototype
  - Jay to confirm final navigation placement (expected: under Programs + top-left menu)
  - Ian to unlock Global Tony AI access to RPM tooling once there’s something to hook up
  - Plan for retiring RPM Go once Tony AI RPM covers full functionality (including Android)
- Sprint planning prep: Wednesday

### Next Steps

- **Send Alex Hall mockups and field requirements** (Alex)

  Prioritize categories (high confidence) and weekly view screens; wireframe fidelity is fine, no pixel-perfect needed.
- **Begin RPM scaffolding in the app** (Alex Hall)

  Start with categories and weekly list/calendar/schedule views; flag any data or display blockers early.
- **Work with Alex on UI iteration** (Esteban)

  Use Jay's early screens and V3 prototype as a starting point; resolve screen-level inconsistencies.
- **Confirm RPM navigation placement in the app** (Jay)

  Expected: under Programs tab and top-left menu; circle back to confirm before Alex Hall builds.
- **Run security sweep on RPM repo** (Spork)

  Expand existing sweeps to include RPM; assess PII at rest and calendar connection security before native integration.
- **Unlock Global Tony AI access to RPM tooling** (Ian)

  Provide a test twin/chat ID first; hold off on live access until the app has something to connect to.

## Shared-screen screenshots (machine-generated descriptions)

- **0:00** (attachment a4823ff5-9f78-4e58-9aae-3a71654889d8): A Tony Robbins app RPM-tab prototype, marked V3, shows the week of Dec 7–13 and a “Weekly Plan” under “Five to Thrive.” The Family First card says, “Show up for my family with kindness and support, no matter what,” with a Check in button. The week view shows 16h 30m planned and controls for Capture Action, Plan My Week, and Coach. Below, Categories is labeled “7 areas of life,” with Family First and Peak Vitality cards visible; the bottom navigation includes Home, Tony AI, Programs, and RPM.
- **1:20** (attachment 761d2b7e-4db6-4c46-b225-5c6e73ffe4e6): The V3 RPM prototype shows a Categories grid labeled “7 areas of life,” with cards for Family First, Peak Vitality, “Million Dollar Cr...” and Financial Freedom, plus an “All 6 categories” button. Below, a “Right now” section contains “Get out of overwhelm” and “Capture a magic moment” cards. The week calendar, Capture Action, Plan My Week, Coach controls, and bottom navigation are also visible.
- **1:40** (attachment e8f40ecf-9257-48f4-b549-8b441a77b129): The V3 Tony Robbins RPM-tab prototype is captioned “proof of concept” and “working copy, iterating from V2”; Home, Tony AI, and Programs are identified as stubs. The screen shows the Dec 7–13 Weekly Plan, a Family First outcome card, 16h 30m planned, Capture Action, Plan My Week, and Coach controls, plus Categories with Family First and Peak Vitality cards.
- **1:50** (attachment f70bc64f-adce-41e6-8ea5-59b7a602cd9f): The V3 Tony Robbins RPM prototype displays a Peak Vitality core outcome: “Move my body every day and be in bed before ten,” with a Check in button. The weekly view shows 16h 30m planned and Capture Action, Plan My Week, and Coach Me controls. Below, Categories is labeled “7 areas of life,” with Family First, Peak Vitality, Million Dollar Cr..., and Financial Freedom cards visible.
- **16:23** (attachment f87be8a2-9e75-4af3-a08c-0707d3dc73f7): The V3 Tony Robbins app prototype’s RPM tab shows a “Master RPM” section beneath a photo collage, described as going deeper than the weekly plan and learning the system the way Tony teaches it, with “2 ways in.” Two cards offer “TED coaching,” a guided RPM course, and an “RPM event,” described as two days of immersion available virtually from anywhere. Bottom navigation shows Home, Tony AI, Programs, and RPM, with RPM selected.
- **16:54** (attachment ab83798b-b36d-4851-9615-24e3409f0737): (no description returned)
- **17:13** (attachment dc001118-738f-468b-ad4b-62fcc1d09e9b): (no description returned)
- **21:03** (attachment 14a7efa3-b430-4797-9015-8b013b4d9bfa): (no description returned)
- **25:27** (attachment 787ee9bd-34d8-4539-9e90-b3781d22a112): (no description returned)
- **32:32** (attachment eaf6d098-e816-451c-ac98-469fb4a09b1c): (no description returned)
- **32:43** (attachment c6ffc38a-8941-4fec-8083-dbb41ae3b22c): (no description returned)
- **33:22** (attachment 5fe9126b-c870-42c4-93bf-3a345f09fd66): (no description returned)
- **35:13** (attachment fee38348-51dd-4254-b86d-a9505d1241b2): (no description returned)
