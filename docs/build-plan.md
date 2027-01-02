# Build plan: the first complete draft

One working draft of the whole product, on branch `build/full-draft`. Started January 1, 2027. A new session can pick up from here: read this file, then the newest entry in the log at the end.

**Status words:** not started, building, in review, done. "Done" means it passed the checks at the bottom.

## What existed at the start (PR 5)

| Area | What was there | What was missing |
|---|---|---|
| Today | One Result with its why and plan, a day calendar, a musts filter, a one-step close of the day | Morning planning, picture it done, a real rough-day mode, settling each open action, a day that was never planned |
| This Week | Captured list, grouping by keyword, 3 to Thrive, hours by day, week calendar | The guided weekly plan, drag to group, month view, last week's wins and misses |
| Results | Result, Purpose, role, actions, musts, minutes, Block Time | Check-ins and hand-off, who it's for, reorder, keyboard and touch dragging |
| Projects | List and detail with smaller Results | Musts among its Results, reusable plans, finishing a project |
| My Life | Vision, purpose, categories with five fields | 3 to Thrive and resources per category, several outcomes, archive, color choice |
| Journal | Wins and magic moments | Looking back over a season or year |
| First visit | Six steps, one question per screen | Still feels like a form. No path for people who know RPM. |
| Everywhere | Capture by typing, one-step undo | Dictation, search, Learn RPM, settings, AI, import, dark mode, browser tests |

## Decisions made while planning

- **No side panels.** Today, This Week and Projects each had a fixed left column, which is the sidebar layout Esteban rejected. Every page becomes one main column. What used to sit in the side panel is one tap away.
- **One light per screen.** The colored light behind a Result stays, but only behind the one thing that matters most on that screen. Everything else is quiet.
- **No paper tickets.** The notched tickets and the tear-off stub go. They lean toward the paper look that was rejected.
- **Real addresses.** Pages move from `#today` to `/today`, so Back, links and reload work the way people expect.
- **Screens don't know about the frame.** Screens live in `src/screens/`, the navigation around them in `src/components/frame/`. Tony AI can supply its own frame later.

## Who owns which files

| Files | Owner |
|---|---|
| `src/lib/**`, `src/styles/**`, `src/app/**`, `src/components/ui/**`, `src/components/shared/**`, `src/components/frame/**`, `docs/**`, `package.json` | Lead only. A builder who needs a change here asks. |
| `src/screens/<area>/**`, `tests/<area>*.spec.ts` | The builder of that area |

## Stages

| # | Stage | Parts | Status |
|---|---|---|---|
| 0 | Foundation | Data shapes, data layer, tokens with dark mode, shared components, frame, addresses, browser tests | done |
| 1 | Daily loop | Capture, Result opened in full, Today, morning planning, rough day, close the day | done |
| 2 | Weekly loop | Everything captured, grouping, guided weekly plan, 3 to Thrive, calendar with day, week and month | in review |
| 3 | First visit | Two or three structures shown to Esteban, then new to RPM, already knows RPM | building |
| 4 | Life and proof | My Life, Projects, Leverage, Journal | building |
| 5 | AI | Server route, every step with a by-hand version | not started |
| 6 | Around it | Import, settings, Learn RPM, search | not started |
| 7 | Polish | Motion, dark mode, accessibility, empty, error, offline, back after a month | not started |

## The first visit: three structures

Pictures: [one page](pictures/first-visit-1-one-page.jpg), [the other two](pictures/first-visit-2-and-3.jpg), [all on a phone](pictures/first-visit-phones.jpg). None is approved yet.

1. **One page that grows (recommended).** It opens with one sentence: "Right now I want more from my family, health, love..." Picking a word turns the page that color. What they want and why sit at the top from then on. They empty their head below it, the thoughts gather into a few groups, and one becomes the first Result. Then the page turns into Today.
2. **Inside an empty Today.** The real app from the first second, with the big card waiting for their first words. Most honest about what the app is, but a lot of empty app to face on a first day, and grouping has no natural place.
3. **Talk first.** They say everything, and the app drafts it all at once. The most striking, but it depends on a microphone and on AI, and it speaks for people before they've found their own words. Talking is part of the first structure too.

## Product choices the course doesn't teach

Ours, so they're easy to change:

- Closing the day moves an unfinished Result to the next day with its whole plan, unless someone picks something else.
- Time given to a Result starts as long as its musts, between 30 minutes and 2 hours, without a clock hour.
- A day past the usual most says "a full day" in normal text, with one suggested move.
- When a Result is reached, its leftover actions become "not needed".
- From the planning day on, the guided plan suggests next week.
- Two thoughts make a group. One alone goes to "Everything else".
- Taking a Result out of a week sends its Block Time to wait for a new day.

## Open questions and their defaults

Each default is one value in `src/lib/product-choices.ts`.

| Question | Default |
|---|---|
| What does Today show during the day? | One Result at a time, with the whole day one tap away |
| Do groups show their category? | Yes, a small label |
| How do people who know RPM get in? | Their own path, straight to planning the week |
| Are Projects a main page from the start? | Yes |
| When do people create an account? | After their first Result |

## A stage is done when

- It works from start to finish at 1440, 768, 390 and 320 pixels wide, by mouse, touch and keyboard.
- Someone has looked at the real screens.
- Type check, lint and build pass, and the main flows have browser tests.
- Text is easy to read against its background, and nothing typed is lost on reload.
- A separate reviewer has checked the method against the course files and used the screens as a first-time user.

## Log

- **January 1, 2027:** Plan written. Foundation started.
- **January 1, 2027:** Foundation in place: data shapes and rules of the method with tests, browser saving behind one interface with undo and cross-tab sync, light and dark tokens, shared components, frame, every address with a placeholder screen. How to build a screen: [building.md](building.md). Stage 1 started.
- **January 1, 2027:** Capture, the opened Result and the time dialog merged. Stage 2 started alongside the end of Stage 1, since it only needed those three.
- **January 1, 2027:** Today merged. The daily loop works from start to finish and goes to a separate reviewer.
- **January 1, 2027:** The daily loop's review found 5 serious problems and about 18 smaller ones. All the serious ones are fixed: typing that got lost between actions, closing the day without asking about the Result, a button that could be misread, opening a closed day again, and reached Results vanishing from the plan. Stage 1 is done. [Pictures](pictures/daily-loop.jpg).
- **January 1, 2027:** This Week, gathering, 3 to Thrive, the guided plan, the hours and the calendar merged. The weekly loop works from start to finish and goes to a separate reviewer. [Pictures](pictures/weekly-loop.jpg). My Life, Projects, Journal and Leverage started on their own branches.
