# How to build a screen

For anyone, person or agent, who builds a part of the first draft. Read this whole file first. Status and ownership are in [build-plan.md](build-plan.md).

## The product in five lines

RPM is Tony Robbins' Rapid Planning Method, rebuilt from scratch. It calms the noise in someone's head by asking three questions, always in this order: **what do I really want (Result), why is it a must (Purpose), what could get me there (Massive Action Plan)**. It serves people new to RPM and people who have used it for years. It's a responsive website that will later live inside another app.

## Rules of the method that can't be broken

1. A plan is a menu of actions. A few are starred as musts. A Result can be won with actions left over. Never show "3 of 7 done", a percentage or a progress bar.
2. Block Time belongs to a Result, never to one action. It can move, and it never just disappears. Appointments have a fixed time and can link to a Result.
3. Captured thoughts go to the week unless the person picks a day.
4. A group is a temporary cluster of captured thoughts that becomes a Result. Every Result belongs to a category. Categories are lasting.
5. The weekly plan opens with the person's vision and purpose, before any list.
6. Nobody gets punished. No red, no "overdue", no streaks, no points, no guilt. Too many hours in a day is neutral information.
7. A Result never appears in a plan without its why close by.
8. Don't invent RPM ideas. If the course doesn't teach it, it's a product choice: say so in your report. On how RPM works the course wins, and Time of Your Life wins over the other courses. [LIBRARY.md](../LIBRARY.md) maps each topic to the exact file and track. Never invent a quote.
9. The app never schedules, sends or shares anything without a clear yes.

## Look and feel

Calm, warm, alive, and real software.

- **Each screen has one main thing and one obvious next step.** One primary button per surface. If you can remove something, remove it.
- **The person's own words are the biggest thing on the screen.** The app's words are small and muted. No explaining paragraphs: put the explanation in a `<Tip>`.
- **Color means a part of life.** Never decoration, never importance. Always beside the category's name.
- **One light per screen** (`<Lit>`), behind the one thing that matters most. Everything else is quiet. From `md:` up, words on it stay in the left 60%. Below that they stay under the top 35%. The light switches at the same width, so don't narrow words at any other one. Mark words that can get long with `data-words`, and the light ends above them.
- Weight 500 for titles, 400 for the rest. Hierarchy comes from size and ink, not from boxes. Prefer space and a hairline over a card. Never a card inside a card.
- **Rejected already, don't bring back:** a sidebar layout (no fixed side panels at all), pages as zooming circles, handwriting or paper, anything like a slide deck, onboarding or flows that ask one question per screen with Next buttons.
- **Motion has three jobs:** settle thoughts into groups, connect a Result to a day, celebrate. Nothing else moves beyond a press and a fade. Everything has a still version (`isStill()`, and the global rule handles CSS).

### Words

Plain words, short sentences, as you'd say them to a friend. Sentence case in buttons and headings. No em dashes, no exclamation marks, no Title Case labels, no "Step 1 of 4", no jargon without a Tip. Say "Result" with a capital. Errors say what happened and what to do. Use "they" for anyone whose pronouns aren't known.

## The pieces

| Need | Use |
|---|---|
| Read and change data | `useData()`, `update(change, message?)`, `quietly()`, `undo()` from `@/lib/data/store` |
| Changes with rules (achieve, mark, move time, capture, group) | `@/lib/data/actions`. Never write these yourself. |
| Questions about the data | `@/lib/data/select` |
| New things | `@/lib/data/make` |
| Dates and times in words | `@/lib/dates` |
| Grouping and splitting without AI | `@/lib/grouping` |
| Open product questions | `CHOICES` in `@/lib/product-choices` |
| A page | `<Page title sub actions back width>` |
| Ask the surrounding app for something | `useUi()`: `go`, `openResult`, `openCapture`, `openTime`, `openCloseDay`, `openHandoff`, `openSearch`, `celebrate`. Never import from `frame/`, `next/navigation` or `next/link` in a screen, apart from `useSearchParams` for a view in the address. |
| Text edited where you read it | `<InlineText>`. Use `{ merge: "a-key" }` in `update` while typing, so Undo takes back a burst. |
| Short lists | `<ListEditor>` |
| A Result in a list, with its why | `<ResultRow>` |
| A Massive Action Plan | `<ActionList>` |
| The calendar, one day or more | `<TimeGrid>` |
| The day in one line | `<DayRibbon>` |
| Category name, or choosing one | `<CategoryLabel>`, `<CategoryPicker>` |
| One-minute answers | `<Tip id>` from `@/lib/learn/tips` |
| Drag, swipe, talk, glide | `useDrag`, `useSwipe`, `useDictation`, `useSettle` (and `intoPile`) |
| Help from Claude | `ask(step, input)` from `@/lib/ai/client`. It gives back null when AI is off, slow or wrong, and then the screen goes on without it. `<AiInvite>` asks once, `<Reading>` shows it's busy, and `ResultHelp`, `WhyHelp` and `ActionHelp` are ready to use. |
| Who has a Result | `handedOver` and `withWhom` from `@/lib/data/select` |
| Empty places | `<EmptyNote>`: what goes here, and one way to start |
| Buttons, fields, dialogs, menus and so on | `@/components/ui/*` (affectUI, MIT items only). Don't edit these files. |

Styles are Tailwind with our tokens: `text-display result heading title body label caption`, `text-ink muted life-ink must`, `bg-page surface subtle life life-soft`, `border-line`, `rounded-card control small`, `shadow-card float`, `ease-rpm`, `press`, `settle`. Wrap anything that belongs to a category in `colorOf(data, categoryId)`. No raw colors. affectUI buttons set their own margin, so a margin on one needs `!`. Every color must work in dark mode.

## Every screen also handles

- Empty, very full (30 thoughts, 12 Results, a day with 14 hours), and very long text (a 200-character Result, a long word without spaces).
- 1440, 768, 390 and 320 pixels wide. Touch targets of 44px wherever a thumb is used: `thumb:` covers phones and every touch screen, `max-md:` only the narrow ones. What people write gets `dir="auto"`. Nothing that only works on hover.
- Keyboard: everything reachable, focus visible, Escape closes, arrow keys where there's dragging. Whatever can be dragged or swiped can also be done with a button or menu.
- Screen readers: real headings in order, labels on icon buttons, names that say which item ("Done: Call Mom").
- Reload: nothing typed is lost. Write to the store as people type, not on a Save button.
- Undo: any removal or bulk change passes a message to `update`, which shows Undo. No "Are you sure?" for things that can be undone.

## Working in your own copy

- You have your own folder and branch. Don't touch any other folder, and never push to `main`. Only change the files you own. If you need a change in a shared file, make the smallest version of it in your own folder and say so in your report.
- This repo is public. No keys, no private details, no affectUI Pro code. Invented people only.
- Start your app with `npm run dev -- -p <your port>` in the background. Stop only what you started.
- See your work: `PORT=<port> node tests/look.mjs <folder outside the repo> "/today" "/today?result=kids@result"`, then open the pictures. Also `THEME=dark`, `DATA=empty`, `WIDTHS=768,320`. For states behind a click, write a short Playwright script.
- To try it on a real phone, run `npm run dev:phone` and open this computer's address on the same wifi. AI is off there.
- Anything typed in a line uses `useDraft` from `@/components/shared/use-draft`, and a button that ends a step takes it with `takeDraft`.
- A new field in the data also goes into `src/lib/data/mend.ts`, which checks what was saved.
- Check: `npm run types`, `npm run lint`, `PORT=<port> npx playwright test tests/<area>.spec.ts`. Tests go in `tests/<area>.spec.ts` with the helpers in `tests/helpers.ts`, and run at desktop and phone size.
- Tests start at 10 in the morning, whatever the real time is. `AT=21:00 npx playwright test` tries another hour. A test that opens a Result on its own uses `/learn?result=<id>`, so no second button with the same name sits behind it.
- Look at every screen you made, at desktop and phone size, in light and dark. Ask: would a demanding designer be proud of this? Fix it, and look again. Most first versions have too many boxes, too many buttons and too much small text.
- Commit in small steps with plain messages. End each commit message with the co-author line you were given.

## Report back with

What works from start to finish, what doesn't, product choices you made that the course doesn't teach, changes you need in shared files, and the paths of your best screenshots. Be plain about anything skipped or failing.
