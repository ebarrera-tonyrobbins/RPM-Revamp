# Restyle the RPM screens: Alex's visual language, my UX

You're working in my Expo rebuild of the Tony AI app (this repo, mobile/). Read CLAUDE.md first; its rules still apply. I'm the designer, not a developer, so explain what you changed in plain language when you finish.

## What I want
My RPM mockups (the 31-frame "RPM in Tony AI – app mockups" PDF we made together) have the right product: the full RPM method, edge states, Plan My Week, review, month view and Tony's drafts. Alex's V3 prototype (https://tony-rpm-tab-poc.netlify.app/, V3 is the default) looks better. Your job is to make every RPM screen look like it belongs next to Alex's and the real Tony AI app, **without dropping a single state, number, flow or decision from my mockups**. If a piece of my content doesn't fit, move it one level deeper (a sheet, a detail screen, a "more" row). Don't delete it.

If the RPM screens aren't in the repo yet, build them from my PDF frames using the rules below. Put them under src/app/rpm/ with their own components in src/components/rpm/. Don't change the replica screens (Home, Tony AI tab, Programs, Settings and so on), except for adding the RPM entry points listed below.

Open Alex's prototype in a headless browser (Playwright) and screenshot it before you start, so you can see what I'm describing. The parts to study are: RPM home, the week card, the week page (List / Calendar / Schedule, "Must only", the arrows, an empty week), a category spotlight (Peak Vitality), an empty category (Family First) and the categories list.

## Decisions that stay mine, not Alex's
- RPM lives as the **top card in Programs** and as an item in the top-left menu. **Don't add a 4th "RPM" tab** like Alex has.
- Home leads with **Today + the week's 3 to Thrive** (weekly Results). Alex's "Five to Thrive" cards are category intentions; I'm keeping my meaning and using her card form.
- The Month view is in the MVP.
- AI proposes, the user decides: every Tony draft keeps Accept / Edit / Discard, and Tony never pre-fills a Purpose. He only gives a hint.
- Tony has **one** entry point on the RPM home (an "Ask Tony" tile). Alex shows Tony in five places, so don't copy that.

## The design rules (apply everywhere in RPM)
Use the tokens in src/theme/tokens.ts. Add RPM tokens there; don't hard-code values in screens.

1. **Four text tiers, plus one eyebrow, per screen. Nothing else.**
   - Display: 28–30 pt, **Regular** (font.regular), line height 1.2, tracking -0.5. Used for "Week of Jan 12 – 18", a Result on its detail screen, and step titles in Plan My Week. This matches the app's own type.display ("Hi Esteban / What do you want…") and Alex's 27 px light "Week of Dec 7 – 13".
   - Section: 19–20 pt SemiBold, for "Today", "3 to Thrive", "Categories".
   - Body: 15–16 pt **Regular**, line height 1.4, for Result sentences, actions and list rows. This is type.body / rowTitle size, but Regular.
   - Meta: 12–13 pt Regular at 60% white, for times, durations and "Tue · 20m".
   - Eyebrow: 11–12 pt SemiBold, UPPERCASE, tracking +1, 70% white, with a 6 pt category-color dot before it. For example "● PEAK VITALITY" or "FIVE TO THRIVE".
   If you need a sixth style, you're putting too much on the screen. Move the content down a level instead.
2. **Weight goes down as size goes up.** Big text is Regular. SemiBold is only for section titles, eyebrows, buttons and the one number that matters. **Never bold a sentence that wraps to two lines.** Today most of my Result titles are bold and wrap, which is why everything shouts at once.
3. **One focal point per screen.** Above the fold there's exactly one hero (the Thrive card carousel, a category photo, or the Result title). Everything else is calm rows.
4. **Metadata is at most one line per item.** The pattern is eyebrow → sentence → one meta line or a progress shape. "3 of 3 musts · Others: 1 in progress, 1 not needed" becomes a small ring (3/3) with the details on the Result detail screen.
5. **Show progress as shape, not sentences.** Use Alex's day rings (each ring segment is a category color), thin progress bars for outcomes, and check circles for actions. Numbers sit beside the shape in Meta style.
6. **Colour has jobs.**
   - Lime (limeStart→limeEnd) is for the single primary button on a screen and for "done / on track". It's never used for decoration.
   - Category colours appear only as dots, ring segments, a 3 pt left edge on rows, and chips in the Month view.
   - Text is white at 100% / 70% / 50%. That's at most three text colours per screen, plus lime.
7. **Light by default, navy for focus.**
   - RPM home, the week, a category and a Result sit on the app's sky gradient (skyTopLeft → skyTopRight → skyBottomRight), like Tony AI Home and Alex.
   - Cards are navy glass: about rgba(20,28,90,0.55), a 1 px border of white at 14%, and a 16 pt radius (radius.md, or radius.lg=24 for hero cards).
   - The full navy gradient (chatTop → chatBottom, like the app's chat screen) is only for focused modes: onboarding, the call with Tony, the 4-step Plan My Week, and Close out the day.
   - Most of my mockups' inner screens are flat dark navy today, and that's the biggest reason they look heavy.
8. **Spacing rhythm.** Page padding is 20 (space.page). Cards have 16–20 inner padding. Rows inside a card are 12 apart. Cards are 12 apart. Sections are 32–36 apart (space.section). Prefer spacing over hairline dividers; use at most one divider style per screen.
9. **Copy budgets.** A Result is 2 lines at most on summary screens. A Purpose quote is 1 line on summary screens and in full on the detail screen. Buttons are 1–3 words. Section headers have no explanatory sentence under them. If one is needed, it goes in a "?" sheet.
10. **Imagery.** Each category has one image, used on its grid tile and as its spotlight hero, with a dark gradient at the bottom for legible text. Use placeholders named by category (assets/rpm/categories/peak-vitality.jpg…) so we can swap in licensed RRI photography later. Don't hot-link Unsplash. Put no other images in RPM.

Affordances and motion (Reanimated/Moti, already in the stack):
- The Thrive carousel snaps, and the next card peeks about 24 pt.
- Sheets slide up with a grabber.
- Tapping a ring selects that day.
- The week page header condenses on scroll, as Alex's does.
- Rows get a press state (scale to 0.98 and lift opacity).

## Screen by screen (keep everything listed under "keep from my mockups")

**Programs → RPM card + menu item** (frames 01–03): keep my card. Restyle it to match the real Programs cards (key art, a lime "NEW" chip, a one-line subtitle).

**Onboarding** (frames 04–09: intro with R / P / M, planning day and time, brain dump, call with Tony, "Tony drafted your first blocks", returning user "Welcome back"):
- Use navy focus mode.
- One display title per step, one control group, and one lime CTA pinned at the bottom.
- The R / P / M rows become three glass rows with a lime letter badge.
- Keep the "Used RPM before? Your plan is already here" path and the returning-user screen.
- On the drafted-blocks screen, Purpose stays an empty field with a Tony hint chip.

**RPM home** (frames 10–13, Alex's home):
- Top: "Week of Jan 12 – 18" in Display Regular, with nothing above it but the top bar.
- Hero: the **3 to Thrive** as Alex-style horizontal cards. Each card has:
  - an eyebrow (category + dot),
  - the Result as a Body sentence (2 lines max),
  - a must-progress ring with "2 of 3 musts" in Meta,
  - a "Check in" ghost pill.
  The All / Must toggle moves into a small chip at the top right of the section.
- Week card (Alex's): a Week / Day segmented control, "14h 50m planned ›", 7 day rings, and a category legend. Planned / Must / Blocked hours move to the Week page header. Tapping the card opens the Week page.
- Three action tiles: **Capture**, **Plan my week**, **Ask Tony**.
- **Today**: max 3 rows (check circle + Body + one Meta), then "All today ›". "Moved to Wed" becomes a Meta line with an arrow icon.
- **Inbox** row: "Carried over 1 · Unsorted 3" → Sort. This is one row, not two cards.
- **Also this week · 2**: collapsed into one row that expands.
- **Categories**: Alex's 2-column photo grid with name + role, then "All 6 categories ›". Show only categories with Results this week first.
- **Weekly review**: on planning day it replaces the Thrive hero ("Review last week, plan this one" lime CTA). On other days it's a row at the bottom.
- The "Results, not to-dos" guide goes at the very bottom as one row.
- Empty first week (frame 10): use Alex's empty-state card pattern (icon, Section title, one Meta sentence, one lime button "Plan with Tony", a text link "Plan it myself").

**Week page** (frame 14, Alex's week page):
- Header: Alex's centred "‹ Week of Jan 12 – 18 ›", a Meta line "30 actions · 14h 50m planned · 10h 25m must · 12h blocked", and the day rings. Rings replace my "Blocked time by day" bar chart; tapping a ring shows that day's hours.
- Segmented control: List / Calendar / Schedule / **Month** (Month is mine).
- "Must only" is a star chip in the top bar.
- List: first group "3 to Thrive", then one group per category with Alex's eyebrow header + time total. Rows are Alex's glass action rows (star = must, a 3 pt category edge, Body + Meta). Keep carried-over and moved states as Meta lines.
- Keep the empty-week state and the arrows to other weeks.

**Day** (frames 15–16, Alex's Calendar + Schedule):
- Keep my "Today's Results #1–3" as a compact header strip.
- The timeline shows blocks as glass cards with a category edge. Google Calendar appointments are outlined ghost blocks with a calendar icon.
- "Not scheduled" uses Alex's chips. Keep the Must mode.
- After 8 pm the top shows a "Close out today" lime pill.

**Close out the day** (frame 17): navy focus mode.
- "Wins" are check rows with a short lime flash on appear.
- "One magic moment" is an input card.
- "Not done" rows carry a Move / Not needed chip.
- One lime "Done for today".

**Month** (frame 18): light sky.
- Day cells are glass squares (radius 10). Results appear as category-colour chips (max 2, then "+2").
- Today has a white 1.5 pt outline. The selected day's Results list sits under the grid.
- Keep the Done / Planned / Carried-over legend as dots.

**Result (block) detail** (frames 19–20; Alex has no equivalent, so use her category-spotlight vocabulary):
- Eyebrow: "● MILLION DOLLAR CRAFT · THE BUILDER".
- The Result in Display Regular.
- The Purpose is a quote card: a glass card, a 2 pt lime left bar, Body Regular, the full text.
- Status: "In progress · due in 3 days" in Meta, with "Mark achieved" as the one lime button.
- Massive Action Plan: Alex's action rows with a star for must, the duration on the right, a leverage avatar, and a "not needed" strike-through. Keep the All / Must chip.
- The Tony draft is a dashed glass card with Accept (lime) / Edit / Discard.
- Block Time rows go at the bottom.
- Keep the "starting out" state (frame 19) with "Find time with Tony / I'll do it myself".

**Categories list + category spotlight** (frames 21–22, Alex's list and spotlight):
- List: Alex's full-width photo tiles with name + role. "Not set up yet" is a 50% Meta line. Then "+ Create new category".
- Spotlight hero: Alex's photo, the name in Display, and the role as an eyebrow chip.
- Then my content in this order:
  - Ultimate Vision (quote card),
  - Ultimate Purpose,
  - Outcomes (1-year / 90-day: eyebrow "1 YEAR · BY DEC 31", Body title, thin lime progress bar, Meta "Best 2:08 → 1:55"),
  - This week (Results in this category, with "Weekly plan ›").
- Keep "The example for Mateo" as Meta under the role.
- An empty category uses Alex's "Not set up yet" card with "Set it up with Tony".

**Capture** (frame 23): keep my sheet.
- It's a frosted sheet over the sky with a grabber, a large text field and a lime mic button.
- "Goes to" is a This week / Pick a day segmented control. Save is a lime button.
- "To sort this week · 4" goes under it as Meta rows.

**Plan My Week, 4 steps** (frames 24–28: review and celebrate → sort captures → build blocks → pick top Results → protect the time): navy focus mode.
- At the top: a 4-segment progress bar, "Skip to Block Time" as a text button, and a step eyebrow ("PLAN MY WEEK · REVIEW").
- One Display question per step. One list. One lime CTA pinned at the bottom.
- Wins and magic moments show the category dot.
- Tony's grouped captures use the dashed draft card with Accept / Merge / Discard.
- Purpose fields stay empty with a hint chip.
- Block Time rows are a glass list with lime check circles. Keep "Also add to Google Calendar" as a toggle row.

**Tony nudges** (frames 29–30): the in-chat nudge uses the real chat screen styling (composer.tsx and chat/[id]). "This one keeps moving" is a sheet with four option rows (Keep it / Chunk it smaller / Leverage it / Mark it not needed) and a lime "Talk it through with Tony".

**Confirmation** (frame 31): a small toast at the top, "Result added to Lifelong Lovers", with View / Undo. It isn't a full screen.

## How to work and check
1. Start with tokens: add rpmType (display / section / body / meta / eyebrow), rpmColors (glass, glassBorder, textHi/Mid/Lo, category colours) and the spacing above to tokens.ts.
2. Build shared pieces first:
   - ThriveCard
   - WeekCard with DayRing
   - ActionRow
   - QuoteCard
   - DraftCard (Accept / Edit / Discard)
   - CategoryTile
   - EmptyState
   - FocusModeShell (navy + progress + pinned CTA)
   - Sheet
3. Do one screen at a time in this order: RPM home → Week → Result detail → Category spotlight → Plan My Week → the rest.
4. After each screen, screenshot it in the web build at 390 × 844 and put it next to the matching frame from my PDF and the closest Alex screen. Check these:
   - Did any content from my frame disappear without a new home one tap away?
   - Count the text styles on the screen. Is it 5 or fewer?
   - Is there exactly one lime button?
   - Is there exactly one hero above the fold?
5. Don't wire up anything outside RPM. Inside RPM, every tap in the flows above must work with mock data, including Accept / Edit / Discard, Must toggles, week arrows, ring taps, sheets and the four Plan My Week steps.
6. When you're done, give me a short list: screens restyled, anything you moved to a deeper level (and where), and anything you weren't sure about.
