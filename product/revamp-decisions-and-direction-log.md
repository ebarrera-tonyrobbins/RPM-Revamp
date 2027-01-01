# RPM revamp — decisions and direction log (collected sources)

> **Why this file is not named `decisions-log.md`:** the repo already has [product/decisions-log.md](decisions-log.md), which records the December 9, 2026 OUTCOME™ decisions D1–D7. Writing to that path would overwrite it, so this log is a separate file. Merge the two only if Esteban wants one log.

**Status:** a factual record of what the collected sources say, compiled January 1, 2027. It is not an approved brief or decided scope. Where a later source changes an earlier direction, the earlier entry is marked **superseded** or **changed**, with the later source. Entries are in date order.

Paths are relative to the repository root after these additions are merged.

---

## 2026-12-04 — Early RPM product direction (Granola)

Source: [meetings/2026-12-04-billing-page-design-coaching-updates-and-dashboard-strategy.md](../meetings/2026-12-04-billing-page-design-coaching-updates-and-dashboard-strategy.md), section "RPM Product Direction and Typography".

- "RPM approach: greenfield, design-engineer role means AI can unblock dev walls".
- "Product philosophy: progressive disclosure, like a game introducing mechanics layer by layer". First release: "just categories (vision, result, purpose, massive action)"; planning and scheduling come once categories are mastered; pull in Time of Your Life content interactively as users go deeper.
- Esteban to start listening to Time of Your Life the next week.

## 2026-12-09 — Launch planning with Alex (Granola)

Source: [meetings/2026-12-09-rpm-software-launch-planning-and-calendar-integration-with-alex.md](../meetings/2026-12-09-rpm-software-launch-planning-and-calendar-integration-with-alex.md).

- New RPM software needed for an event in the first week of February (post-summit). **Hard deadline: January 15 for the initial deliverable.**
- Vision: less manual data entry, more AI-driven; "a visual layer on top of Tony AI"; not a task management system.
- Scope still unsettled: no formal brief or requirements from Justin and Jay yet. **No engineering work should start until requirements are defined.** Esteban to hold on design work until then.
- Calendar integration is a confirmed requirement regardless of final scope: read/write access to external calendars; Google, Apple and Microsoft 365 (Exchange optional); calendar data injectable into AI context. Chronify is unreliable and expensive; building in-house preferred if feasible. Alex to research alternatives. Privacy is a major concern.
- Alex and Esteban to complete the RPM mini course in the Breakthrough app.

## 2026-12-14 — RPM in Tony AI (Granola)

Source: [meetings/2026-12-14-rpm-in-tonyai.md](../meetings/2026-12-14-rpm-in-tonyai.md).

- RPM event moved from April to the first week of February. Target: RPM natively in the Tony AI app by mid-January. Long-term: Tony AI RPM replaces both the existing RPM software and RPM Go.
- RPM as a native tab/section under Programs, also reachable from the top-left submenu. Homepage: core outcomes / "Five to Thrive" for the week, and Categories.
- Calendar: server-side writes not feasible (provider review); Tony proposes a schedule and the user confirms in the UI. Avoids depending on Chronify.
- Onboarding: planning day and week start day, preferred check-in time; then category setup; then a "plan your week" walkthrough.
- Database: current assumption is to keep the existing RPM database; ideal path if time allows is a new database, run in parallel, and migrate users.
- Next steps included Esteban working with Alex on UI, iterating from Jay's early screens and the V3 prototype.

## 2026-12-14 — Jay Lane on visual direction and imagery (Slack DM)

Source: [research/slack/2026-12-14-jay-visual-direction-imagery.md](../research/slack/2026-12-14-jay-visual-direction-imagery.md).

- Esteban: "Tony's main desire for RPM was to use bright, vivid colors and strong imagery to evoke emotion to the user's experience".
- Jay: "see the use of colored gradient over the photo"; "something like this would make the imagery feel more consistent with the UI"; "i'm thinking about ways to make it feel more harmonious with the type of imagery he wants".
- Imagery source: AIR. Jay: "you have an account for AIR"; "you can ask Ginny Kim"; "she knows the imagery really well".
- Jay: "I have psd files that I used for the designs. you can grab the layers"; "things like background and design elements you can use in the UI".
- Not yet collected: the PSDs and AIR imagery (see [MISSING.md](../MISSING.md)).

## 2026-12-16 — Esteban's feedback on Alex's prototype (Slack DM)

Source: [research/slack/2026-12-16-esteban-feedback-alex-prototype.md](../research/slack/2026-12-16-esteban-feedback-alex-prototype.md), thread reply at 15:00 EST.

Feedback, not decisions. "TLDR: the structure is right, so my thoughts are mostly about what would make RPM feel like RPM rather than a to-do app."

1. Lead with Results, not tasks.
2. Close the loop: checking things off, carrying unfinished items to next week, and a weekly review where magic moments get celebrated.
3. Show how Tony and the user work together: Tony drafts, the user reviews and confirms, always a "do it myself" path; one clear entry point for Tony.
4. Calm the first fold: Five to Thrive and the week, one primary action, fewer but bigger categories, Must-only more prominent.
5. Define Day / Week / Month: Day is today's commitments, Week is the plan, Month is the bigger picture.

## 2026-12-16 — RPM integration deadline and handoff (Granola)

Source: [meetings/2026-12-16-rpm-integration-deadline-and-wealth-mastery-tool-handoff-with-alex.md](../meetings/2026-12-16-rpm-integration-deadline-and-wealth-mastery-tool-handoff-with-alex.md).

- "RPM deprioritized before Christmas break; Alex building it out directly with Alex Hall". Goal: get something into the Tony AI app before the post-summit RPM event.
- **Old and new RPM software will run in parallel initially, both pulling from the same database.**
- **Desktop/web RPM experience still TBD**; needed long-term but not the current focus.
- Esteban's RPM design ideas: send them over, being collected alongside Justin's.
- Esteban taking over the Platinum Financial OS / Wealth Mastery tool from Justin.

## 2026-12-19 — Esteban starts the ground-up RPM rebuild

Source: Esteban's request to the Product Manager agent on December 19, 2026, as recorded in that conversation (relayed for this collection). No Slack or Granola record of it was collected.

- Esteban asked for help brainstorming the entire RPM product from the ground up. He is working on it alone, in stealth, to have a demo ready after the holidays.
- Areas he named: onboarding that teaches RPM in 60 seconds and sets up the foundation (to be defined); a landing page (the first thing users see, depending on onboarding; possibly Ultimate Vision and categories setup); pages/tabs; profile and settings (general, calendar, feature toggles, permissions); coaching videos, or more realistically coach marks and guided tutorials that teach the platform and RPM language; anything else the product needs.
- He called the old RPM software UI "just food for thought" for the revamp; it is not the design reference.
- Relation to Dec 16: this is a separate, from-scratch rebuild of the RPM software, distinct from the RPM-in-Tony-AI integration that Alex and Alex Hall were building (the two initiatives were split on Dec 16, 2026).

## Naming rule — Katie Hackett, Jun 5, 2025 (Slack)

Source: [research/slack/2025-06-05-katie-hackett-spell-out-rapid-planning-method.md](../research/slack/2025-06-05-katie-hackett-spell-out-rapid-planning-method.md).

- "on the main page of the website and any external facing mentions top of funnel for RPM, can we please spell out as Rapid Planning Method? This comes direct from Tony from the exec meetings...RPM doesn't carry the meaning externally that we hold internally."
- Also suggested a tagline or descriptor "to evoke some emotion".
- Follow-up, Jun 6: Katie still saw the abbreviation and suggested removing it or spelling it out; Jesse replied "switched it back to the original homepage'".

## AI training note — Vanessa Duarte, Dec 22, 2026 (Slack)

Source: [research/slack/2026-12-22-vanessa-duarte-rpm-ai-vs-tony-ai-training.md](../research/slack/2026-12-22-vanessa-duarte-rpm-ai-vs-tony-ai-training.md).

- "they are not the same. While the AI on the RPM software knows a lot of Tony content, it is primarily trained on Rpm related content while Tony AI is trained on all TR content."

## Design system — affectUI (Jan 1, 2027)

Source: repo [docs/design-system/](../docs/design-system/affectui.md) and CLAUDE.md (already in the repo).

- Esteban chose affectUI as the base of the whole design system for the RPM revamp, and said he has affectUI Pro.

---

## Status notes

- **Jan 15 deadline (Dec 9):** tied to the RPM-in-Tony-AI deliverable. On Dec 16 the notes say RPM was "deprioritized before Christmas break" and handed to Alex with Alex Hall. Whether Jan 15 still applies to the Dec 19 ground-up rebuild is not stated in the collected sources.
- **"No engineering work should start until requirements are defined" (Dec 9):** recorded as said; no later source collected here reverses it.
- **Old and new RPM in parallel on the same database (Dec 16):** recorded for the Tony AI integration; not confirmed for the ground-up rebuild.
- **Desktop/web TBD (Dec 16):** still open in the collected sources.
