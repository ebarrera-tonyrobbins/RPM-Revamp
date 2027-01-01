# RPM handoff: build my RPM functionality, leaning toward Alex's UI

For Claude Code, working in this repo: \`~/Documents/Claude/TR Projects/RPM-TonyAI/mobile\`.
From Esteban Barrera (senior product designer, not a developer). Please explain what you did in plain language.

Read first: \`CLAUDE.md\` in the repo root (its rules still apply), then this note, then look through \`rpm-references/\`.

## 0. References (in \`rpm-references/\`, next to this file)
- \`alex-v3/\`: screenshots of **Alex's V3 prototype**, https://tony-rpm-tab-poc.netlify.app/ (pick V3 in the version switcher). Captured Dec 16, 2026. This is the **visual reference** for look and feel. Alex is a woman (she/her). Her screens are mostly a visual shell: many of her buttons only show a toast that says "Opening …".
- \`esteban-pdf/\`: my mockups, one PNG per PDF page, named by page number and screen (e.g. \`esteban-p12-rpm-home-active-week-all.png\`). This is the **content and logic reference**.
- \`esteban-rpm-mockups.pdf\`: the same PDF, "RPM in Tony AI – app mockups", 31 pages.
- \`tony-ai-app/\`: screenshots of the real Tony AI app (Home, Programs, menu drawer, chat). RPM has to feel native to this app.

When they disagree: **content, flows and states come from my PDF. Visual style comes from Alex's V3, inside the Tony AI app's existing look.** If something is in my PDF but not on Alex's screens, it still gets built. Give it the closest Alex pattern.

## 1. Goal and scope
Build my RPM functionality inside the Expo rebuild: every screen, flow and state in my PDF. Style it leaning toward Alex's V3.

- **RPM lives as the top card in Programs** (PDF p02), and as an "RPM · NEW" item in the top-left menu (PDF p03). **Do not add a 4th "RPM" tab** like Alex's.
- **This is a working first pass across all screens.** We will refine the visuals together afterwards. Covering every screen and having every RPM interaction actually work matters more than pixel perfection.
- Priorities, in order:
  1. Everything RPM works.
  2. No functionality from my PDF is missing.
  3. The look leans toward Alex.

## 2. Product rules (non-negotiable)
1. **AI proposes, the user decides.** Tony suggests Results, groups, plans and times. Nothing is written until the user confirms. Every Tony draft has **Accept / Edit / Discard** (or Review → Accept).
2. **The user writes the Purpose.** Tony never pre-fills it. Tony may show a hint, like "Hint from Tony: 'Ten years in. What do you want Sam to feel that weekend?'" (p26). Purpose fields start empty.
3. **RPM order:** Result (what you want), then Purpose (why it matters), then Massive Action Plan (how). Results, not to-dos.
4. **Categories plus vision first.** Categories are life areas with a role (The Builder, The Athlete…), a vision, a purpose, and 1-year / 90-day outcomes. Every Result belongs to a category.
5. **3 to Thrive on the RPM home.** These are the week's top 3 Results (weekly outcomes), with "X of 3 on track". Other Results sit under "Also this week".
   - Alex's "Five to Thrive" cards show category intentions. Keep **my meaning** (the week's 3 Results), but use **her card form**.
6. **Home leads with Today, then the week's 3 to Thrive** (PDF p01, decided).
7. **Month view is in the MVP** (p01, p18).
8. **Musts:** some actions are musts (★). Must mode filters to musts. Musts get time first.
9. Use the PDF's mock data (week of Jan 12 – 18, 2026; today is Tue, Jan 13). Don't invent RPM concepts the courses don't teach (\`rpm-master-context.md\` is the authority on the method).

## 3. Screen and flow inventory (states each must handle)
"PDF" is my page. "Alex" is the visual to emulate; see the table in section 6.

### Entry
- **Programs: RPM as the top card** (p02). Key art card, lime "NEW" chip, "Weekly Planner · Plan your week around what you really want, with Tony." Tap → RPM onboarding (first time) or RPM home.
- **Menu drawer: RPM · NEW** (p03). Tap → same as above.

### Onboarding (navy focus mode)
- **Intro** (p04): "Stop scheduling busywork." R / P / M rows. Buttons: "Plan with Tony" (lime), "Plan it myself", and the link "Used RPM before? Your plan is already here."
- **Planning day and time** (p05): day chips Fri–Mon, planning time (5:00 PM), daily check-in (7:30 AM).
- **Brain dump** (p06): a lime mic button, "Tap and talk · about 3 minutes", "Type instead", "Plan it myself". Voice is faked: tapping the mic goes to the call screen.
- **Call with Tony** (p07): a call screen with a timer, Tony asking "What do you want this week?…" and "Why does that matter to you?", a transcript, "Heard so far…" and "That's everything". Faked with scripted steps.
- **Tony drafted your first blocks** (p08): states per draft: Confirmed (with the user's Purpose), draft with an empty Purpose field ("Accept Edit Discard"), and draft to "Review". Shows "new category" tags. "See my week" → RPM home.
- **Returning user, "Welcome back, Esteban"** (p09): the 6 categories with roles, "Still open from Jan 5 – 11" with carry-over counts, "Review last week and plan this one", "Go to RPM".

### RPM home (light glass)
- **First week, empty** (p10): "Results, not to-dos.", "Plan with Tony", "Plan it myself", "Just capture something for now".
- **First week, 2 Results** (p11): Result cards with Purpose and action progress, a "Next step" nudge from Tony ("Suggest a time" / "I'll pick a time"), "Add another Result".
- **Active week, All** (p12) and **Active week, Must** (p13):
  - The "Capture" button.
  - **Today** (Tue, Jan 13 · 3 of 4 done): done, musts done and "Moved to Wed" states.
  - **3 to Thrive · 3 of 3 on track**: All / Must toggle; in Must mode the header shows "4 of 8 musts done".
  - **Also this week · 2**.
  - Hours Planned / Must / Blocked plus a week strip.
  - Categories with Results this week, plus "All categories (6)".
  - Unsorted captures · 3, Carried over · 1 (Sort).
  - Weekly review "Opens Sun 5:00 PM".
  - The "Results, not to-dos" guide.

### Week / Day / Month (light glass)
- **Week view** (p14): Planned / Must / Blocked, "3 to Thrive: 3 of 3 on track", carried over and unsorted with Sort, blocked time by day, 3 to Thrive with Purpose quotes, Also this week, "New block", "Plan with Tony", All / Must, Today / Month links.
- **Day view, All** (p15) and **Must** (p16):
  - Today's Results (#1–3 = 3 to Thrive).
  - Timeline with Block Time blocks and Google Calendar appointments, carried-over and not-needed actions.
  - "Not scheduled today" with the no-opening explanation and carry-over.
  - "Close out today".
- **Close out the day** (p17): "4 of 6 musts done today. Celebrate first.", wins, "One magic moment", not done (moved / not needed), "Done for today".
- **Month view** (p18): January grid with Result chips per day (done / planned / carried over / Plan), "+2 more", legend, selected day list ("Tue, Jan 13 · today · 3 of 4 done"), future weeks "Plan".

### Result (block) detail (light glass)
- **Starting out** (p19): Result, Purpose, actions (leveraged, not needed), Tony's suggestion, "Find time with Tony" / "I'll do it myself".
- **Fluent** (p20):
  - Category · role, Result, Purpose, status "In progress · due in 3 days", "Mark achieved".
  - Massive Action Plan with All / Must, numbered actions, durations, must stars, leveraged-to, carried-over, in-progress and not-needed states.
  - "Add action".
  - **Tony's draft with Accept / Edit / Discard**.
  - Block Time list (Done / Tomorrow) and "Block more time".
  - Edit.

### Categories
- **Categories list** (p21): name, role, this week's Result and hours, "No Result this week", "Add category".
- **Category detail** (p22): role and "The example for Mateo", Ultimate Vision, Ultimate Purpose, Outcomes (1-year / 90-day with progress), This week (Result, Purpose, planned / must hours). Edit.
- **Empty category**: Alex's "Not set up yet" card with "Set it up with Tony" (see her empty Family First).

### Capture
- **Capture sheet** (p23): voice + text "What's on your mind?", "Goes to: This week / Pick a day", "Save", "To sort this week · 4" with sources (Carried over, Mon, Just now), "Sort now".

### Plan My Week (navy focus mode, 4 steps)
1. **Review and celebrate** (p24): last week's Results achieved / not achieved, top wins (+ add a win), magic moments, "Carry into this week" (moved once already / to capture), "Skip to Block Time".
2. **Sort your captures** (p25): Tony's grouped drafts (joins an existing block / new Result), Accept / Merge / Discard / Move, "Not sorted yet" with New block / Add category / Keep for later, "0 of 4 placed", "Done sorting", "Group them myself".
3. **Build blocks** (p26): built blocks, Tony drafts that need the user's Purpose (empty field + hint), "Review", "New block myself", "Next: pick your top Results".
4. **Pick your top Results** (p27): pick and order the top 3 = 3 to Thrive, must hours, "Next: protect the time".
5. Then **Protect the time** (p28): Tony's draft Block Time per Result planned around calendar appointments, "No 45-minute opening… Pick a time", "Also add to Google Calendar" toggle, "Confirm Block Time · 12h 00m", "I'll place them myself". Nothing is added until confirmed.

### Tony nudges and confirmations
- **Nudge in chat** (p29): a slipped action, Tony's question, a draft must with Accept / Edit / Discard. Build this as an RPM chat screen that reuses the real chat styling.
- **"This one keeps moving" sheet** (p30): Keep it and protect the time / Chunk it smaller / Leverage it / Mark it not needed, "Talk it through with Tony", "Not now".
- **Confirmation** (p31): a toast "Result added to Lifelong Lovers" with "View Result" / "Undo".

## 4. Mock data model and state (local only, no backend)
Create \`mobile/src/data/rpm/\` with types, seed data copied from the PDF content, and a store.

Suggested model (keep it simple and typed):
\`\`\`ts
type Category = { id; name; role; color; image?; vision?; purpose?; secondaryPurposes?; outcomes: Outcome[]; setUp: boolean };
type Outcome = { id; horizon: '1y' | '90d'; due; title; progressLabel; progress: number /* 0..1 */ };
type Week = { id; startDate /* ISO */; planningDay; resultIds: string[]; top3: string[] /* 3 to Thrive, ordered */; reviewed: boolean };
type Result = { id; weekId; categoryId; title; purpose: string /* '' until the user writes it */; due?; status: 'notStarted'|'inProgress'|'achieved'|'notAchieved'; isDraft: boolean; carriedFromWeek?: string };
type Action = { id; resultId; title; durationMin; must: boolean; status: 'todo'|'inProgress'|'done'|'notNeeded'; leveragedTo?: string; carriedOver?: boolean; movedTo?: string; slipCount?: number };
type BlockTime = { id; resultId; date; start; end; done: boolean };
type Appointment = { id; title; date; start; end; source: 'google' };
type Capture = { id; text; capturedAt; source: 'voice'|'text'|'carryOver'; destination: 'thisWeek'|date; sortedInto?: string /* resultId */ | 'later' };
type TonyDraft = { id; kind: 'result'|'action'|'grouping'|'blockTime'; payload; status: 'pending'|'accepted'|'edited'|'discarded' };
type Win = { id; text; weekId }; type MagicMoment = { id; text; date };
type Settings = { onboarded; returningUser; planningDay; planningTime; checkInTime };
\`\`\`

**State:** one React context store (\`RpmProvider\`) mounted in \`src/app/_layout.tsx\`, persisted with \`@react-native-async-storage/async-storage\` if it's already installed. If it isn't, use a tiny storage helper: \`localStorage\` on web, in-memory on native. Don't add packages without asking me. Include a hidden **"Reset RPM demo data"** control (e.g. long-press the RPM title) so we can replay flows.

**Interactions that must actually work** (not just navigate):
- Create a Result (new block), edit it, mark it achieved.
- Write or edit a Purpose. It starts empty.
- Add an action, toggle done, **toggle must (★)**, mark not needed, leverage.
- All / Must toggles on Home, Week and Day. Must mode recomputes the counts.
- Capture: save to "this week" or a day. It appears in unsorted captures and the count updates.
- Sort: Accept / Merge / Discard / Move, New block, Keep for later. The placed count updates.
- Plan My Week: move through all steps, pick and reorder the top 3 (saved as 3 to Thrive), confirm Block Time (blocks appear on Day, Week and Month).
- **Accept / Edit / Discard on every Tony draft** (onboarding drafts, Result detail, sort, build blocks, chat nudge). Edit opens the text for editing. Discard removes the draft.
- Week arrows, day rings picking a day, and the Month selected day.
- Close out the day: move or mark not needed, save the magic moment.
- The "keeps moving" options change the action's state.
- The confirmation toast's Undo reverts the last change.

## 5. Visual system (lean toward Alex's V3)
Use the tokens in \`mobile/src/theme/tokens.ts\`. Add RPM tokens there; don't hard-code values in screens.

**The 10 rules**
1. **Four text tiers, plus one eyebrow, per screen.**
   - Display: 28–30 pt \`font.regular\`, tracking -0.5. E.g. "Week of Jan 12 – 18". \`type.display\` is 30/37 regular; Alex uses 27 px light for the same title.
   - Section: 19–20 pt \`font.semibold\`.
   - Body: 15–16 pt \`font.regular\`, line height about 1.4.
   - Meta: 12–13 pt \`font.regular\` at 60% white.
   - Eyebrow: 11–12 pt \`font.semibold\`, UPPERCASE, tracking +1, 70% white, with a 6 pt category-color dot.
2. **Weight goes down as size goes up.** Big text is Regular. SemiBold is only for section titles, eyebrows, buttons and the one key number. Never bold a sentence that wraps.
3. **One focal point per screen.** Above the fold there's exactly one hero (the Thrive carousel, a category photo, or the Result title).
4. **One metadata line per item.** Pattern: eyebrow → sentence → one Meta line or a progress shape. Move the rest one tap deeper (detail screen or sheet).
5. **Progress as shape.** Day rings, thin progress bars and check circles, with numbers in Meta beside them.
6. **Color has jobs.**
   - Lime (\`limeStart\`→\`limeEnd\`) is for **one primary CTA per screen** and for "done / on track".
   - Category colors appear only as dots, ring segments, 3 pt row edges and Month chips.
   - Text is white at 100 / 70 / 50%.
7. **Light glass by default, navy for focus** (see below).
8. **Spacing rhythm:** \`space.page\` 20 · card padding 16–20 · 12 between rows and cards · \`space.section\` 36 between sections. Use spacing rather than hairlines.
9. **Copy budgets:** Results 2 lines max on summaries, Purpose 1 line on summaries, buttons 1–3 words, no explainer sentence under section titles.
10. **One image per category**, used on its tile and its hero, with a dark bottom gradient.

**Light glass screens** (sky gradient \`skyTopLeft\` → \`skyTopRight\` → \`skyBottomRight\`, navy glass cards about rgba(20,28,90,0.55) with a 1 px white 14% border, radius \`radius.md\` 16 or \`radius.lg\` 24 for heroes):
- RPM home, Week, Day, Month
- Result detail
- Categories list and category detail

**Navy focus screens** (the chat navy \`chatTop\` → \`chatBottom\`; one display question, one list, one pinned lime CTA; a step progress bar where there are steps):
- Onboarding (intro, planning time, brain dump, call with Tony, first drafts, welcome back)
- Plan My Week (all steps)
- Close out the day
- The "keeps moving" sheet

**Sheets** (Capture, and any picker) are frosted over the screen behind, with a grabber.

**Components to build once and reuse** (\`src/components/rpm/\`):
- \`ThriveCard\` (carousel card)
- \`WeekCard\` with \`DayRing\`
- \`DayRing\`: a circle whose segments are category colors sized by that day's blocked time; today is a filled white circle with a navy number, as in Alex's week card
- \`ActionRow\` (glass row, ★ must, 3 pt category edge, Body + Meta)
- \`QuoteCard\` (Purpose / vision: glass, 2 pt lime left bar, Body regular)
- \`DraftCard\` (dashed glass card with Accept / Edit / Discard)
- \`CategoryTile\` (photo, name, role)
- \`EmptyState\` (icon, title, one Meta sentence, lime button, text link)
- \`FocusModeShell\`
- \`Sheet\`
- \`Segmented\`
- \`Toast\`

**Category imagery:** don't use Unsplash or hot-linked images. Use placeholders: a category-color gradient tile with the category icon is fine for the first pass. Or reuse imagery already bundled in \`mobile/assets/tony/\` (programs, playbook, home) where it fits, clearly marked as placeholder. Leave a simple map (category id → image) so we can swap in licensed RRI photography.

**Motion** (Reanimated / Moti, already installed): the carousel snaps with about 24 pt of the next card showing, sheets slide up, rings respond to taps, the week header condenses on scroll, and rows have a press state.

**Web prototype:** I want a shareable web prototype later, so keep every component **react-native-web compatible**. Use \`expo-linear-gradient\`, \`react-native-svg\` and \`expo-blur\` (with a fallback) rather than native-only APIs. Avoid native-only modules, and test that \`npm run web\` renders the RPM screens.

## 6. Per screen: visual reference (Alex) vs content reference (my PDF)
| Screen | Emulate visually | Content and logic from |
|---|---|---|
| Programs RPM top card | real app \`tony-ai-app/30-programs.png\` cards | \`esteban-p02-programs-rpm-top-card.png\` |
| Menu entry | real app \`tony-ai-app/07-menu-open.png\` | \`esteban-p03-menu-rpm-entry.png\` |
| Onboarding intro | \`alex-18-week-next-empty.png\` (empty-state card rhythm), \`alex-24-category-empty-family-first.png\` | \`esteban-p04-onboarding-intro-rpm.png\` |
| Planning time, brain dump, call | Alex's glass rows and segmented chips (\`alex-10-week-list.png\`) | p05, p06, p07 |
| Tony drafted first blocks | \`DraftCard\` from Alex's glass rows | \`esteban-p08-onboarding-tony-drafted-first-blocks.png\` |
| Welcome back | \`alex-26-categories-list.png\` | \`esteban-p09-returning-user-welcome-back.png\` |
| RPM home, empty | \`alex-18-week-next-empty.png\` | \`esteban-p10-rpm-home-first-week-empty.png\` |
| RPM home, first week | \`alex-01-rpm-home.png\` | \`esteban-p11-rpm-home-first-week-2-results.png\` |
| RPM home, active | \`alex-01-rpm-home.png\`, \`alex-07-rpm-home-five-to-thrive-scrolled.png\`, \`alex-02-rpm-home-scroll-1-categories.png\` | \`esteban-p12-…-all.png\`, \`esteban-p13-…-must.png\` |
| Week | \`alex-10-week-list.png\`, \`alex-12-week-list-condensed-header.png\`, \`alex-13-week-must-only.png\`, \`alex-18-week-next-empty.png\` | \`esteban-p14-week-view.png\` |
| Day | \`alex-14-day-calendar.png\`, \`alex-16-day-schedule.png\` | \`esteban-p15-day-view-all.png\`, \`esteban-p16-day-view-must.png\` |
| Month | Alex's day rings and category colors (\`alex-10-week-list.png\`) on glass day cells | \`esteban-p18-month-view.png\` |
| Close out the day | Alex's action rows and empty-state rhythm | \`esteban-p17-close-out-day.png\` |
| Result detail | Alex's spotlight vocabulary: \`alex-20-category-spotlight-peak-vitality.png\`, \`alex-22-category-spotlight-scroll-2-goals.png\` | \`esteban-p19-result-detail-starting-out.png\`, \`esteban-p20-result-detail-fluent-with-tony-draft.png\` |
| Categories list | \`alex-26-categories-list.png\` | \`esteban-p21-categories-list.png\` |
| Category detail | \`alex-20…\`, \`alex-21…\`, \`alex-22…\`, \`alex-23-category-spotlight-scroll-3-stats-this-week.png\` | \`esteban-p22-category-detail-peak-vitality.png\` |
| Empty category | \`alex-24-category-empty-family-first.png\` | (none in PDF; add this state) |
| Capture | Capture tile on \`alex-01-rpm-home.png\`; frosted sheet | \`esteban-p23-capture-sheet.png\` |
| Plan My Week | Alex's glass rows, dots and rhythm | p24, p25, p26, p27, p28 |
| Tony nudge in chat | real app \`tony-ai-app/20-chat-conversation-bottom.png\` | \`esteban-p29-tony-nudge-in-chat.png\` |
| Keeps moving | Alex's glass rows in a sheet | \`esteban-p30-keeps-moving-sheet.png\` |
| Confirmation | Alex's toast style (\`alex-08-check-in-toast-stub.png\`) | \`esteban-p31-confirmation-result-added-toast.png\` |

## 7. Build order
1. **Foundations:** RPM tokens in \`tokens.ts\`, the data model, seed data, the store with persistence, and reset. Then the shared components in section 5.
2. **Entry:** the RPM top card in Programs and the menu item. These are the only changes allowed to existing screens.
3. **RPM home:** empty, first week and active (All / Must).
4. **Week, Day, Month.**
5. **Result detail** (starting out and fluent), including draft Accept / Edit / Discard.
6. **Categories list, category detail, empty category.**
7. **Capture sheet and sorting.**
8. **Plan My Week**, all steps.
9. **Onboarding**, including returning user.
10. **Close out the day, Tony nudge, keeps moving sheet, confirmation toast.**
11. **Pass over everything:** check the web build, and list anything left.

**Check each screen against the references in the simulator** (iPhone simulator with Expo Go, or the web build at 390 × 844):
- Screenshot the screen.
- Put it next to the Alex reference (look) and my PDF page (content).
- Check:
  - Is every item and state from my page present, or one tap away?
  - Are there 5 or fewer text styles?
  - Is there at most one lime button?
  - Is there one hero above the fold?
  - Do the interactions in section 4 work on this screen?

Save the comparison screenshots in a new folder, \`review/rpm/\`, and don't overwrite anything in \`review/\`.

## 8. Guardrails
- **Don't touch the non-RPM replica screens** (Home, Tony AI tab, Programs, Settings, chat, and so on) beyond adding the RPM entry card in Programs and the RPM item in the menu drawer. Mounting \`RpmProvider\` in the root layout is fine if it changes nothing visible.
- **No interactions for non-RPM features.** RPM interactions must work; elsewhere, leave behaviour as it is.
- Add new files under \`src/app/rpm/\`, \`src/components/rpm/\` and \`src/data/rpm/\`. Don't overwrite existing files in \`rpm-references/\` or this note.
- Don't publish or deploy anything.
- If a design choice depends on something still open, pick the option my PDF shows, note it, and keep going.

## 9. When done, tell me
- The screens built, and how to reach each one.
- Anything from my PDF you couldn't fit, and where you moved it.
- Anything you weren't sure about.
- Where the comparison screenshots are.
