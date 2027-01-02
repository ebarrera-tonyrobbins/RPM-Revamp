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
| 2 | Weekly loop | Everything captured, grouping, guided weekly plan, 3 to Thrive, calendar with day, week and month | done |
| 3 | First visit | Two or three structures shown to Esteban, then new to RPM, already knows RPM | built with the first structure and reviewed. Esteban hasn't chosen yet |
| 4 | Life and proof | My Life, Projects, Leverage, Journal | done |
| 5 | AI | Server route, every step with a by-hand version | built, never tried with the real Claude because there's no key yet |
| 6 | Around it | Import, settings, Learn RPM, search | done, with invented files only |
| 7 | Polish | Motion, dark mode, accessibility, empty, error, offline, back after a month | done for the draft. See what nobody has checked yet |

## The first visit: three structures

Pictures: [one page](pictures/first-visit-1-one-page.jpg), [the other two](pictures/first-visit-2-and-3.jpg), [all on a phone](pictures/first-visit-phones.jpg). None is approved yet. The draft is built with the first one: [pictures](pictures/first-visit.jpg).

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
- "Nothing planned here lately" shows on a category after 21 days, as plain information.
- Thoughts captured while planning today go to the week, like any other.
- The first plan starts at least an hour from now, and late in the evening it goes to tomorrow at 9.
- Handing something over starts as asking. It's only with them once they said yes. The first check-in is suggested halfway to the day it's needed.
- When a whole Result is handed over, its Block Time stays until the person says to free it.
- A Result with someone else never pushes the person's own Results off the top of Today.
- Putting a part of life away asks once whether its open Results are set aside too. Two parts can be put together, and deleting one asks where its Results go.
- An outcome remembers the day it was written. Once its year or its 90 days have passed, it asks "Still what you want?", never as late or failed.
- Look back shows three memories per year in "All of it", and leaves out days that only say who someone was.
- From an old app, open Results from the last 21 days wait for the weekly plan. Older ones are set aside, and finished ones become wins.
- The app refuses a sixth top Result. Search remembers the last 12 things opened, in this browser only.
- Settings says what each one changes. In Light coaching an answer goes away once it's been read. Reminders are a calendar file the person adds themselves.
- Taking a Result out of a week sends its Block Time to wait for a new day.
- The app guesses a Result's part of life from its words. A Result made from captured thoughts needs one before it joins the week.
- Words still sitting in a line are kept: the big button that ends a step picks them up.
- On the first visit, "Keep going" stops once at the why if it's empty.
- In the look back, "I got it" dates the win to the last day the Result had time. "That time didn't happen" only talks about hours, never about the person.
- "Same hours as last week" gives every Result the hours it had. An hour that's taken by now stays open on that day.
- While planning, common parts of life are offered when someone has fewer than four. The ones their thoughts sound like come first.
- Without any hours, the plan ends with "You know what you want" and offers the first Result its first hour.
- The light takes the color of the newest win or the top Result. Dusk blue is for the whole life.

## How the AI works

[Pictures](pictures/ai.jpg). The answers in them are written for a test, not by the real Claude.

- **Off until someone says yes.** Their words leave the browser when Claude helps, so the app asks once, where it would help first.
- **What it does:** tells thoughts apart in a long rant, suggests groups and names, notices when a Result sounds like a task, asks for the why, offers words and actions, finds what fits on a rough day, and looks for what good moments have in common.
- **Nothing counts until the person picks it.** It never schedules, sends or shares, and it may not quote Tony.
- **Everything works without it.** When it's off, slow or wrong, the built-in rules and questions do the job. Full days and quiet categories are always plain rules.
- **Only on the computer it runs on.** `npm run dev` only answers this computer. `npm run dev:phone` also answers other devices on the same wifi, and turns AI off. There is a limit per minute and per day.
- **What it reads once it's on:** besides what someone asks it about, long captured thoughts and the Results they reached.
- **To turn it on:** put `ANTHROPIC_API_KEY=` and the key in a file named `.env.local` in this folder, and start the app again. Every use costs money on that key.
- **Model:** Claude Opus 5.6, which keeps what's sent for 30 days under Anthropic's rules. If it declines to answer, another Claude model may step in.

## When something goes wrong

- **The browser can't save.** A line says so, with a button to download everything. Another tab can't overwrite what isn't saved yet.
- **The saved data is damaged.** Only the damaged part is left out, and Settings offers the file as it was. If nothing can be read, the app says so and changes nothing.
- **A screen breaks.** A short page offers to try again, go to Today or download a copy.
- **No connection.** The finished app keeps its own pages on the device and opens without one. The development version doesn't, on purpose. Check it with `tests/offline.mjs`. A project made without a connection opens once there is one again.
- **Before real people use it:** the browser has room for about 5 MB. A real database, or the browser's bigger storage, comes before launch.

## What nobody has checked yet

- A real phone, with its keyboard and with talking instead of typing. Safari. A real screen reader.
- The real Claude, because there's no key yet.
- A real export from the old app.
- Small touch sizes that are left: the calendar on a phone lying down, and half hours in its grid.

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
- **January 1, 2027:** First visit built as one page that grows, for both groups, and reviewed. The weekly loop's review is worked in. My Life, Projects, Journal and With others merged.
- **January 2, 2027:** AI built, off by default and only on this computer. It's tested with a stand-in, not with the real Claude. Settings, account and calendar pages merged. Stage 4's review found 24 things. The ones about hand-offs, Today and This Week are fixed. My Life, Projects and Journal are being fixed on a branch. Import and Learn RPM with search are being built.
- **January 2, 2027:** Bringing in old plans merged, with the same file for a full copy out and back in. Tested with invented files only, since there is no real export yet. What we need from the RPM team is at the end of [import-format.md](import-format.md#what-we-need-from-the-rpm-team).
- **January 2, 2027:** Learn RPM, search and four guided tours merged, and the fixes to My Life, Projects and Journal. Stage 4 is done. [Pictures](pictures/life-and-proof.jpg). Every part now exists ([pictures](pictures/settings-import-learn.jpg)), and two new reviewers are going through the whole product: one against the course, one for access and odd conditions. Tests now start at 10 in the morning whatever the real time is, since some only passed in the evening. `AT=21:00` tries another hour.
- **January 2, 2027:** The two reviews of the whole product are in. The first found three serious problems, all fixed: words left in a line got lost, Results joined the week without a part of life, and Settings didn't say everything AI reads. The weekly plan got a second look. The second review found that the app handled a full browser, damaged data and no connection badly. That's fixed and tested. Words are now easy to read on the light at every width, and everything you touch is big enough for a thumb ([every page at three sizes](pictures/every-page.jpg)).
- **January 2, 2027:** The draft works from start to finish. Full test run: 377 passed at desktop size, 357 at phone size, plus 23 contrast tests that passed after the test itself was fixed. The finished build opens without a connection.
