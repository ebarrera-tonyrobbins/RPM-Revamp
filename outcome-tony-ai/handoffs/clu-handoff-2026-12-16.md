# RPM <> Tony AI app: handoff from Clu (Dec 16, 2026)

## 1. Priorities research (Slack + Granola, Dec 15–16)
- The initiative: put RPM into the Tony AI app. Jay kicked it off Dec 8 (https://rriteam.slack.com/archives/C0CQLEYNLUS/p1796747473819839). Target is mid-Jan, for an early-Feb event.
- Ranked priorities:
  1. Categories (life areas) plus a vision for each, first. Alex in Esteban's DM, Dec 2: "nail days 1–4: focus, time, state, categories, vision" (https://rriteam.slack.com/archives/D0BPJV3SS15/p1796244899343429).
  2. Five to Thrive weekly outcomes on the RPM home screen (Dec 14 Granola: https://notes.granola.ai/d/not_1p6jheduq1eu3q).
  3. Four-step weekly flow: capture, plan, schedule, celebrate.
  4. A "life planner, not a task manager": purpose over tasks.
  5. Tony AI drives it: voice brain dump, "Check in with Tony", context-aware.
  6. Bright, vivid, light visuals. This is from Esteban's Dec 14 message to Jay (https://rriteam.slack.com/archives/D0CSM641GS0/p1797277283921069).
- Deprioritized: planning and scheduling come after categories. The calendar is reduced to Tony proposing a schedule that the user confirms. Blocks come later.
- Unresolved conflict: Jay's doc (https://docs.google.com/document/d/124-LsILkMSLnq0hPXKn93G8VU0NSGaETMgAWs3Yew7c/edit) describes a different MVP: calendar sync, a 3-minute weekly voice flow, a MAP task list, and no categories. This still needs settling with Jay and Alex.
- Caveat: most of the evidence comes from unattributed Granola AI summaries.

## 2. Alex's RPM tab prototype (https://tony-rpm-tab-poc.netlify.app/), my notes from Dec 15
- Tony shows up in 5 places on the RPM tab, and also has its own tab. It needs one clear entry point, which ties to Jay's nav question.
- Category count: the copy says 7, but the list shows 6. Adventure only appears in the week chips.
- Home topics (Finances, Business…) use different words from RPM categories (Financial Freedom…), so the two read as separate systems.
- The tab runs long. Lead with the plan and put everything else one level down.
- Copy mismatches: "before ten" vs "10:30", "litres", and "1 of 5" next to "3 of 5 actions done".
- Esteban still owes Alex his big-picture takeaways. A Slack-ready version exists in the PM bot's own chat (Dec 15, ~1:57 PM). It hasn't been sent.

## 3. Claude mockup artifact reviews (Dec 16, 12:55–1:53 AM)
Artifact: https://claude.ai/artifact/U598e49pUb4tmqhaKpbFYu (needs a claude.ai login; Esteban exports PDFs). It was reviewed against the Page "RPM in Tony AI: what it should show": https://cursor.com/canvas/store-cd819517-6086-4700-b8f9-818fe531ec93/394da346-e28b-48b3-910a-683394cc9188
- V1 (27 screens). Results-first now works. Problems:
  - no open-decision notes
  - Must mode never shown
  - Tuesday screens contradicted each other
  - Home counted actions
  - empty category cards
  - Tony pre-filled the Purpose
  - durations didn't add up
  - odd capture groupings
- V2 (29 screens). Content and number fixes landed. Still failing:
  - no notes
  - Purpose still pre-filled
  - switch on its own row
  - New problems: time totals wrapping, Home week strip lost its hours, Capture shrank to a pill
- V3 (30 screens). All 8 follow-up fixes pass with no regressions. It now has an "Open decisions" page with 3 notes:
  - where RPM lives (shown: under Programs + the top-left menu)
  - what Home leads with (shown: Five to Thrive + week strip)
  - Month view in MVP (shown: not built)
- Two small items remain:
  - the Must switch on Day and Week shrank to a small pill when it moved into the header
  - Home and Week still say "7 of 21 actions done" in All mode
- I told Esteban V3 is ready to show Alex.
- Files (shared box): rpm-artifact-review/ contains the V1 crops, v2/ and v3/ (each with hi/ full pages and crops/), and the brief text (brief-canvas.txt, claude-prompt.txt, esteban-279.txt).

## 4. Open items
- Settle categories-first vs Jay's calendar/voice MVP with Jay and Alex.
- Send Esteban's takeaways to Alex (draft only; Esteban sends).
- Optionally fix the two V3 nits before showing Alex.
