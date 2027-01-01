# Audit: Claude's RPM-in-Tony-AI mobile mockups

Source: Claude artifact "RPM in Tony AI – app mockups" (17 frames + 2 sticky notes, six groups). I read it from screenshots in Chrome on Esteban's Mac, not from source, so type sizes and colors are estimates. Real app references are /workspace/tony-ai-capture/. Product notes are working drafts, not an approved brief.

## 1. Verdict
The shell is better than "slop" suggests: tab bar, wordmark top bar, X+TR modals, onboarding look and chat composer are copied closely. What fails is everything inside the shell. Every screen is packed with tiny tracked-caps labels, pills and identical navy cards, and the lime-highlight headline trick appears on seven screens. The RPM thinking is the strongest part (Result, Purpose, MAP, must time, leverage initials), but the schedule drifts into scheduling single actions, and frame 17 breaks "AI proposes, user decides". It reads as a convincing first pass that no designer has edited yet. It needs a hard cut in density and a real type system, not a reskin.

## 2. Why it reads as AI slop
- **Same headline formula.** Sentence plus lime last words: 04 "Get out of *overwhelm.*", 05 "Set your *rhythm.*", 06 "…*refuse to neglect.*", 03 "*busywork.*", 13 "Make it *yours.*", 14 "protect *your week.*", 16 "This one keeps *moving.*". The real app uses lime emphasis once per slide (47, 49, 50). Here it is a template.
- **Eyebrow overload.** Tiny caps labels sit on nearly every card: "FIVE TO THRIVE", "MILLION DOLLAR CRAFT" (08, 09), "RESULT · WHAT I WANT / PURPOSE · WHY I WANT IT / MASSIVE ACTION PLAN" (13), "TONY NOTICED SOMETHING" (16), "UPDATED BY TONY" (17), "THE ROCK/THE ATHLETE" (06). A card then carries four text levels in about 120 pt: eyebrow, title, body, meta. Nothing leads.
- **Weak hierarchy and rhythm.** Headings are heavy and tight, while eyebrows, meta and durations (7h 15m, 90m, "Mon · 90m") sit at roughly 9–11 pt, with low-contrast lilac on navy. Real app copy is regular or medium weight with generous leading. Spacing is one constant 8–12 pt gap everywhere, so there are no groupings or pauses. Typography is the main slop tell.
- **Every card is the same card.** Rounded navy rectangles with an inner border, nested cards inside cards (07: card > card > chips; 14: card in sheet in card; 13: three identical stacked boxes). Containers replace hierarchy.
- **Pill and badge soup.** 08: Week/Day toggle, 7 day circles, 3-button row, "NEW"; 09: segmented List/Calendar/Schedule plus "Must only"; 10: five habit chips; 14: Suggest 1h / Keep it; 15: "SEEING: OUTCOME #1"; 16: four reply chips; 07: capture chips + "+11". Lime means CTA, highlight, selected, current day, progress, "Heard" and checks all at once.
- **Placeholder imagery.** Gray boxes labelled "Family photo", "Training photo", "Category photo" (08, 12), and "Unleash The Power Within poster" (01), when real posters exist in captures 30–36. The real app is photography-led; this is a dashboard.
- **Numbers without labels.** 08 "16h 30m planned" vs 09 "21h 10m" for the same week, with no explanation. Dates follow the 2026 calendar (Mon Jan 12), but Jan 2027 starts the week on Jan 11.
- **Sloppy details.** "Add4blocks to my week" (14), "10:00amSend revised proposal" (10), missing spaces in 08/14 buttons.
- Not an issue: generic gradients (they are the app's own), centered-everything (only 04 and 03), default-Tailwind look.

## 3. Fidelity to the current Tony AI UI
**Matches**
- Floating frosted 3-tab bar (Home / Tony AI / Programs): 01, 08–11 vs 01-home, 30-programs.
- "TONY ROBBINS" wordmark top bar with hamburger and avatar: 01, 08 vs 01-home.
- X + TR modal sheets: 03, 12–17 vs 09-priming, 37-program-detail-playbook.
- Onboarding: 04–06 are close to 47–50 (dot-grid navy, Skip pill, dot pager, white round → button). Strongest fidelity.
- Chat composer (+ Ask Tony, mic, green call), plain assistant text with copy/like/dislike, light-blue user bubble: 15 vs 20, 21.
- Conversation titles in the menu are the real ones (02 vs 07-menu-open).

**Misses**
- **Density and tone:** real Home (01-home) has a greeting and 2–3 big cards per screen. Frame 08 stacks about 12 elements above the fold. This is the biggest gap.
- **Header logic:** 08 uses avatar "E" (correct, opens Settings, see 40-settings). 09–11 swap it for "TR" and add a back arrow while keeping the tab bar. Real drill-downs are modals with X+TR and no tab bar (37, 39).
- **Menu (02):** invents "1:1 Coaching". Real items are My Events and Priming only (07).
- **Programs entry (01):** custom "Rapid Planning Method" key art plus a gray placeholder. Real cards are full-bleed posters with a tag and title (30). Plausible, but the second card should be real art.
- **Type:** real is Suisse Intl, sentence case, modest weights, one eyebrow per screen (09, 49, 50). Mockup is heavier and caps-heavy.
- **Chat as a bottom sheet over the week (15):** a new pattern. The real chat is full-screen with back, TR, new-chat controls (20). Fine as a proposal, but flag it as new.
- No empty state, although the real app has them (08-my-events).

## 4. RPM method accuracy
**Right**
- Block = Result, Purpose, MAP (13), with priority numbers, must stars, durations, leverage initials (JR, AK) and "5h · must 2h 45m". This matches course §4.6–4.8. Role sits under Purpose (§3.5).
- Voice onboarding asks the Purpose: "Why is closing the Ardent deal a must?" (07). Good R→P order.
- Category detail has Ultimate Vision, Ultimate Purpose, 1-year and 90-day outcomes (12; §3.4, §3.6).
- Rollover options: chunk, leverage, move, not needed (16). Meetings with no outcome get challenged (14).
- Week List groups actions under their Result and Purpose (09).

**Wrong or shaky**
- **Block Time attaches to single actions.** 10 and 14 schedule "Call Dana 9:00 30m" and "Lock the February budget". The course commits time to a Result, not to actions (§10.8). Also, "Plan the cabin weekend" and "Lock the February budget" are action-sized.
- **Areas vs categories.** "Areas of Management" is Level 5, Personal/Professional (§3.3). The mockups use "areas of life" (06, 08) for categories, which are Level 4. This is inherited from the V3 label and should be resolved on purpose.
- **Categories set up casually.** 06 says "Start with a few", and Tony pre-checks four. Course §3.4: categories are permanent drawers where nothing gets left out, typically five to eight.
- **Purpose ghost-written.** 13 pre-writes "I want to be the leader who delivers" in the user's voice. The course says purpose must carry the user's own juice (§4.3).
- **Result wording drifts.** "Sign the Ardent partnership by Friday" (08/09) vs "…at $1.2M ARR by Friday, Jan 16" (13).
- **Top-down chain missing.** There is no Driving Force, no Personal/Professional, and no 90-day outcome → block/project link.
- **Projects absent.** There is no project level and no C-M-C or review loop.

## 5. Product and UX audit
- **AI proposes, user decides.** Holds in 13 ("Make it yours"), 14 ("Nothing changes until you confirm") and 15 ("Review"). Violated in 17: Tony already *added* a category and offers Undo after the fact. In 14 all four blocks are pre-checked and "Add to Google Calendar" is on by default. In 13 "Looks right" is the primary and "Edit in my words" the secondary.
- **Mobile ergonomics.** 11 puts a 7-column week calendar on a phone: block labels are about 8 pt and unreadable, and tap targets are tiny. 09–11 stack nav arrows, a 3-way segmented control and a day strip before any content. 07 puts a live waveform, a transcript and a growing result list on a voice call screen; text is too small and too many things are moving.
- **Flow gaps.** The Capture button (08) has no destination, and there is no capture inbox or chunking UI. There is no manual path to build or edit a block without AI, no first-run empty state (everything is full), no Complete/Measure/Celebrate step, and no all-categories screen. States are missing for mic permission (real app shows it, 21), offline, and a failed calendar read.
- **Weekly ritual.** The Stage 1–4 weekly planning flow (§8.2) is reduced to a voice dump. 05 picking a fixed planning day and time is a good touch (§8.1).
- **Voice.** 16 asks "What's the story you're telling yourself?" and 16's "Results Coach" upsell is invented. Neither is in the product notes ([PITCH]/[OPEN] at best).

## 6. Top 8 fixes
1. **Cut density.** One job per screen. 08 = Five-to-Thrive stack with one lead card, one primary CTA. Move the week strip and categories below the fold. Demote Capture and Coach.
2. **Define a type scale.** Suisse Intl or the closest match, 3 sizes, 2 weights, 12 pt minimum body. One eyebrow per screen at most. Retire the lime-word headline except on onboarding.
3. **Match nav patterns.** Tab screens get hamburger + "E". Drill-downs are modals with X + TR and no tab bar. Fix 09–11 and delete "1:1 Coaching".
4. **Use real imagery.** Replace the gray placeholders with poster and photo art from the captures. Keep photos as the main visual on categories.
5. **Flatten cards.** One hero card per screen. Lists become rows with dividers. Use a single accent meaning (CTA) and drop the extra pills.
6. **Fix the RPM model.** Schedule time against the Result (the block), with actions inside. Label categories vs Areas correctly. Ask the user for Purpose instead of writing it. Keep the P/must/D/L columns.
7. **Fix AI agency.** 17 becomes a proposal with Accept/Edit before anything is added. In 14 leave blocks unchecked or default to one, and set calendar write off. In 13 give "Edit in my words" equal weight.
8. **Fill the gaps.** Capture inbox with chunking, first-run empty states, week review/C-M-C, permission and error states. Make the calendar a day or 3-day view on phone.

**Paste-ready redirect for Claude Code:**
"Keep the current Tony AI shell (3-tab frosted bar, TONY ROBBINS top bar with hamburger + 'E', X+TR modals, onboarding look from tony-ai-screens 47–50), but redesign every RPM screen for far less density. One primary job per screen, at most one eyebrow label, no more than one accent use, and no nested cards. Use Suisse Intl (or the nearest stand-in) in regular/medium weights, with a 3-size scale and 12 pt minimum body text, and stop using the lime-highlighted-word headline except on onboarding. Drill-down screens must be modals with no tab bar. Replace every placeholder with real posters or photography from the captures and remove invented menu items. Fix the RPM logic: Block Time belongs to a Result, not to single actions; do not ghost-write Purpose; never add categories or blocks before the user confirms; calendar write defaults to off. Fix typos ('Add 4 blocks', '10:00am Send…') and the year on the dates."

*Comparison images:* /workspace/claude-mockup-review/compare-A-home-programs.png, compare-B-onboarding.png, compare-C-chat-menu.png.
