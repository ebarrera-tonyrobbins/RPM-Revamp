# Review: PM's RPM-in-Tony-AI prototype (V3 only)

Prototype: https://tony-rpm-tab-poc.netlify.app/ (V3 = the "V3 — working copy" in the version switcher; V1/V2 ignored).
How I read it: curl'd the single 171 KB HTML file (inline CSS/JS, no bundle), read the source, then rendered V3 headless (Chrome via Playwright, 393x852 @2x) and clicked every control. Screenshots: /workspace/pm-prototype-review/shots/ and the contact sheets contact-home.png, contact-cat.png, contact-week.png, contact-day.png, contact-peak.png.
Status of my notes: working opinions, not an approved brief. Alex says "the big chunks are there, but smaller details are missing", so structure is treated as roughly settled and the weight is on details.

## 1. What V3 contains

Shell: phone frame, status bar, floating frosted 4-tab bar (Home, Tony AI, Programs, RPM). Home / Tony AI / Programs are stubs. No TONY ROBBINS top bar, hamburger or "E" avatar.

**RPM Home (one scroll, about 2,050 pt):**
1. "Week of Dec 7 – 13", then "Weekly Plan", then eyebrow "FIVE TO THRIVE".
2. Five to Thrive: horizontal carousel of 5 cards, one per category (Family First, Peak Vitality, Million Dollar Craft, Financial Freedom, Lifelong Lovers). Each has a one-sentence statement and a "Check in" button. No page dots.
3. Week card: Week | Day toggle, "16h 30m planned ›", Mon–Sun ring strip (today is a solid disc, other days are category-colored rings), legend "CRAFT · FAMILY · LOVERS · ADVENTURE +3 MORE". Day mode swaps it for a donut ("2h 45m MON 7") plus the top 3 categories.
4. Three buttons: Capture Action, Plan My Week, Coach Me.
5. Categories ("6 areas of life"): 2x2 photo tiles (Family First, Peak Vitality, Million Dollar Craft, Financial Freedom) and an "All 6 categories" pill. Force For Good and Lifelong Lovers are hidden behind it.
6. Right now ("5 minutes each"): "Get out of overwhelm" (tag RPM CHUNKING) and "Capture a magic moment" (icons: text, mic, video, photo).
7. Magic Moments (December): photo collage with dates 2, 9, 14, 21, 27, 30.
8. Master RPM ("2 ways in"): "TED coaching" and "RPM event" offer cards.

**Week page** (tap the week card; X closes it; tab bar stays):
- Header: X, "Must only" toggle (top right), prev/next arrows, title ("Week of Dec 7 – 13" or "Mon, Dec 7"), count line ("30 actions · 21h 10m"), ring strip, and a List | Calendar | Schedule control.
- List: actions grouped by category with group time totals. Each row has a tappable star (must), a title and "Tue · 20m", "3× · 50m", or "Daily".
- Calendar and Schedule are day-only. Choosing either, or tapping a ring, jumps to a day ("swipe to change day"). Calendar is a 6am+ timeline of colored blocks. Schedule has a "No time planned · N" chip pool plus "Scheduled · N" rows with a start time and duration.
- Must only: filters to starred rows, headline becomes "8 must · 6h 45m" (week) or "2 must · 2h 20m" (day), non-must rings go grey, button fills. An empty must-only state exists: "Nothing here is starred yet. Your musts are the few things that make the week count."
- Next week (Dec 14–20): empty state "Nothing planned for this week" with "Plan it with Tony" and "Back to this week".

**Category list** ("6 categories · 1 set up"): photo cards with role or "Not set up yet", and "+ Create new category".
**Category detail:** only Peak Vitality is authored (role "The Athlete", Ultimate Vision, Ultimate Purpose plus sub-line, 3 secondary purposes, 1-year and 90-day outcomes with a "% through · days left" bar, stats: actions, time this week, week streak 12, and a "This week" link). The other five show "Role not set" and "Not set up yet … A category without those is just a coloured folder." with a "Set it up with Tony" button.

**Not functional (toast "Opening …" only):** every Five to Thrive card and Check in, Capture Action, Plan My Week, Coach Me, Get out of overwhelm, Capture a magic moment, Magic Moments, TED coaching, RPM event, Create new category, and "Plan it with Tony". There is no month view, no completion state, no add or edit, and rows are not tappable.

## 2. Esteban's feedback, point by point

1. **First fold shows too much: agree, but refine.** The fold holds header, Five to Thrive, week card, three buttons and the category tops, and it isn't cluttered so much as flat: three same-weight glass containers and three equal buttons, so nothing leads. Decision: lead with Five to Thrive + the week strip (results first), make one button primary, and push Categories to the second fold.
2. **Categories too small, show 2–3 big plus "view all": agree on size, refine on count.** At about 140 pt wide with 10 pt captions, the 2x2 tiles read as thumbnails, and "All 6" overlaps the grid. Categories are permanent "drawers", so don't hide the set. Show 2 large cards (the ones with something due this week) plus a clear "All categories (6)" row, and put role and this week's time on each card.
3. **Chunking + capture + magic moments together: agree on capture + chunk, push back on magic moments.** Capture Action sits near the top, while "Get out of overwhelm / RPM chunking" is about 700 pt lower. They are one flow (capture, then chunk, then block) and should be one entry. Magic moments belong to Complete/Measure/Celebrate. One shared "Capture" sheet with a type switch (Action | Magic moment) is fine, but magic moments should live with the weekly wins.
4. **Master RPM: agree, with a caveat.** Right now it is two upsell cards ("TED coaching", "RPM event"), not the ethos. Add a one-line "what RPM is" ("Results, not to-dos") and Tony's voice. The bigger ethos risk is that the Week list is a to-do list (see 3.2).
5. **Must-only hidden, should change the UI more: agree.** It is a small pill top-right, and the effect is subtle (list shrinks, rings grey). Promote it to a visible All | Must control under the title, show it on Home ("8 musts · 6h 45m"), make must time the headline, and ghost the non-musts instead of hiding them. Add progress ("3 of 8 musts done"), which needs a completion state (missing).
6. **List is straightforward: agree it's clear, but that's the problem.** It is actions grouped by category with durations. The method puts Result and Purpose above actions so it doesn't read as a to-do list. It also has no checkboxes, no tappable rows, and inconsistent meta ("Tue · 20m", "3× · 50m", "Daily" with no time).
7. **Calendar only shows the week: partly agree, refine.** V3 has Week and Day (Home toggle, ring strip, and Calendar/Schedule are day-only). What's missing is Month and a clear definition. Proposal: Day = today's commitments, musts first, time-blocked. Week = the plan, distribution and Five to Thrive. Month = the arc (90-day outcomes, wins, magic moments), lightweight and P3. Also fix that the Calendar tab silently switches from week to day.
8. **Schedule hard to understand: agree.** Specifics: it shows a start time and a "50m" chip but no end time or span, a chip pool of unscheduled items with no durations, no category name (color only), and "Calendar" and "Schedule" show the same day data, so it's unclear why both exist. Missing: end times, gaps and free time, conflicts, and the user's external calendar.

**AI agency (already answered separately):** V3 doesn't yet support the model; it only gestures at it. Every Tony touchpoint is a dead button, there is no draft, review or confirm state, and the empty states only offer "with Tony" with no "do it myself". The stars are the only manual action. Nothing writes to a calendar, which is safe.

## 3. My additional feedback

### 3.1 Hierarchy / IA
- Home has no single "what do I do now". Pick one primary action (Plan My Week, or Capture).
- Header stack is redundant: "Week of Dec 7 – 13", "Weekly Plan", "FIVE TO THRIVE", and a "Week" label on the next card. One title and one eyebrow is enough.
- Five to Thrive is a carousel with no counter or dots, so users won't know there are five (the count itself is an [OPEN] question in my notes).
- RPM as a 4th bottom tab conflicts with the real 3-tab bar and with the Dec 14 meeting note (under Programs + the top-left menu, still [OPEN]). Make this an explicit decision.
- The week page keeps the tab bar but also has an X, so it is neither a tab nor a modal. The real app's drill-downs are modals with no tab bar.

### 3.2 RPM method accuracy
- **Weekly list is actions, not Results.** There is no Result, Purpose or block header; the groups are categories. Block Time should be committed to a Result, but the calendar and schedule place single actions ("Clear the client inbox 20m"). If the DB hierarchy is category, project, event/block, show the block as the scheduled thing with its must time and actions inside.
- **Five to Thrive statements aren't results.** "Show up for my family with kindness and support, no matter what." is an identity/purpose line. The method wants specific, measurable results for the week. One per category also fights "top 3–5 results" and profound musts (top 2–3).
- **Musts are correct in form**: a per-action star plus total must time (course §4.7) is good. But musts are quick fallback items (5–15 min) while a 90-minute deck is starred, so the labeling needs a decision.
- **Category detail matches the course** (Role, Ultimate Vision, Ultimate Purpose, secondary purposes, 1-year and 90-day outcomes). Gaps: "% through · days left" shows elapsed time, not progress against a measure, and "Week streak 12" is gamification not in the method. Purpose is first-person, which is right; keep it the user's words, with Tony only prompting.
- **Missing:** Complete/Measure/Celebrate loop (weekly review: what got done, what didn't, magic moments), Driving Force, projects.
- **"6 areas of life"** (notes say 7) reuses the "Areas of Management" wording. Decide it on purpose.

### 3.3 Fidelity to the real Tony AI app
- Missing: TONY ROBBINS wordmark top bar, hamburger, "E" avatar. Home content scrolls under the status bar and Dynamic Island with no top bar, so text collides with the clock.
- 4 tabs vs the real 3; drill-downs keep the tab bar.
- Type is Inter, not Suisse Intl; meta text is about 9–11 pt, below the 12 pt floor.
- The blue aurora gradient, photo-led cards and frosted bar do match. Overall this reads closer to the real app than Claude's mockups did.
- Real app drill-downs use X + TR modals. The chat drawer (about 75%) from the Dec 14 notes isn't shown.

### 3.4 AI agency
- No proposed-vs-confirmed visual state ("Tony suggested" marker, Accept / Edit / Skip per item).
- Empty states are Tony-only ("Set it up with Tony", "Plan it with Tony"). Add a manual "Do it myself".
- Nothing shows who made an item (user vs Tony). Tony's Purpose suggestions must never be pre-filled as the user's words.
- "Check in" and "Coach Me" overlap. Define what each does.

### 3.5 Mobile ergonomics
- The week page spends roughly 280 pt on X, Must pill, arrows, title, counts, ring strip and segmented control before the first row (it condenses on scroll, which is good).
- Ring strip targets are about 36 pt (under 44). Ring arcs are relative to the busiest day, so they show shape, not load.
- Color-only encoding for categories (legend about 8 pt caps) is inaccessible.
- Day swipe is touch-only, with a tiny hint.

## 4. Smaller details missing (prioritized)

**P1 (blocks the story)**
1. Completion: no checkbox or done state, no "3 of 8 musts done", no celebrate moment. Complete/Measure/Celebrate is core to the method.
2. Every primary CTA is dead. Needed states: Capture (listening, transcript, items captured, chunking), Plan My Week (Tony's draft, per-item accept/edit, confirm, "added to your calendar"), Coach Me, Check in.
3. Tony proposal and confirm state, plus a manual path in every empty state.
4. Row interactions: tap for detail/edit (day, time, duration, must, move, delete), add an action, reschedule.
5. Numbers disagree: Home says "16h 30m planned", the week page says "21h 10m" for the same week. Fix the source of truth, or label the difference (planned vs scheduled).
6. Schedule clarity: end times or spans, unscheduled items with durations, conflicts/overbooking, and why Calendar and Schedule differ.

**P2**
7. Must-only: persistent control, Home surfacing, stronger visual change, progress, and a must count on every day ring.
8. Day / Week / Month definitions, and stop Calendar silently switching week to day.
9. Five to Thrive details: counter, what "Check in" does, progress, what if fewer than five, how they're chosen.
10. First-run and empty Home (a new user has no categories). Add category setup, missing permissions, loading and error states.
11. Category content: only 1 of 6 authored; there are no edit controls. Fix "Adventure" in the legend (not a category) and 6 vs 7.
12. Copy consistency: Capture Action / Capture a magic moment / Get out of overwhelm / RPM chunking; "Plan My Week" vs "Plan it with Tony"; "Coach Me" vs "Check in"; "TED coaching" is unexplained; "coloured" is British spelling; fix the stacked "Week of… / Weekly Plan / FIVE TO THRIVE" headings.

**P3**
13. Month view, week start day configurable (a known pain in the old software), "today" consistency (Home uses Dec 7, category progress uses Dec 11), recurring items with no duration ("Daily").
14. Fidelity: top bar, avatar, 3-tab vs 4-tab, modal pattern, 12 pt type floor, 44 pt targets.

## 5. Top 3 holistic takeaways
1. **The structure is right; what's missing is behavior.** The hierarchy (Five to Thrive, then the week, then categories, with musts and category depth) is the strongest part, but nearly every button is a "Opening …" toast. The next step is making Capture, Plan My Week and a must/complete loop actually work, not adding sections.
2. **Make it feel like results, not a to-do list.** Lead Home with Five to Thrive + the week strip, merge capture + chunking into one flow, and put Result and Purpose above the actions. Musts, completion and celebrating wins make it RPM.
3. **Define the Tony/user contract in the UI.** Every Tony action needs a visible draft, a review and a confirm state with a manual alternative, and the product needs to match the real Tony AI app (top bar, modals, tab count) and its own numbers (16h 30m vs 21h 10m, 6 vs 7 categories).

## 6. Slack-ready version (Esteban's voice, ~260 words)

Went through the RPM prototype. The big chunks are there, so my notes are mostly about focus and finishing details.

**Home**
- The first fold is trying to show everything. I'd lead with Five to Thrive + the week strip, make one action primary (Plan My Week or Capture), and push categories to the second fold.
- Categories are too small as a 2x2. I'd show 2 big cards (what needs attention this week) plus "All categories".
- Capture and chunking should be one flow. Magic moments feel more like the celebrate/review part, so I'd pair them with weekly wins.
- Love Master RPM. I'd add a one-line "results, not to-dos" intro so it carries the ethos, not just two offer cards.

**Calendar & musts**
- Must-only is great but hidden top-right. Surface it on Home and in the week header, and make it change the UI more (musts solid, the rest ghosted, must time as the headline, "3 of 8 done").
- We need Day / Week / Month defined. Day is today's commitments, Week is the plan, Month is the arc.
- Schedule is hard to read. It needs end times or spans, durations on unscheduled items, and one clear view of the day.

**Details missing**
- No completion state yet. Most buttons (Capture, Plan My Week, Coach Me, Check in) are placeholders, and we need Tony's draft, review and confirm states with a manual alternative.
- Numbers don't match (16h 30m on Home vs 21h 10m in Week).
- The list shows actions, not Results/Purpose.
- Fidelity: top bar, avatar and modal pattern differ from the real app.
