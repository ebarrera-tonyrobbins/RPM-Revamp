# The file format for plans

This is how plans travel. Someone who has used the RPM app for years brings their plans in with one file, and anyone can save everything from here into the same kind of file.

It's our own format. In November 2024 the RPM app could only export blocks, and we haven't seen a real file yet. So this page says what we'd like to get, and the last part is the list of what we need from the RPM team.

There are two kinds of files:

- **A full file (JSON)** holds everything: categories, projects, people, blocks, calendar, captured items and wins.
- **A table (CSV)** holds blocks only. That's what the RPM app could export, and what a spreadsheet can make.

The code that reads and writes this is in `src/lib/transfer`. Sample files are in `tests/files/import`.

## The short version

- Only a few fields are required. Leave out what you don't have. Don't fill it with a guess.
- Every item has an `id`. It's unique inside its list and the same in every export. This is how the same file is recognized the second time.
- Things point to each other by `id`: a block says which category it belongs to with `categoryId`.
- Dates are `2026-11-03`. Times of day are `07:30`, where the person lives. Lengths are in minutes.
- Text is plain text in UTF-8, and line breaks are fine. Formatting isn't kept.

## A small full file

```json
{
  "format": "rpm-plans",
  "version": 1,
  "app": "rpm-planner",
  "madeOn": "2026-11-03",
  "person": { "name": "Maya" },
  "categories": [
    { "id": 13, "name": "The Studio", "area": "Professional", "color": "#3d6fd9", "vision": "The place in town where shy kids find their voice.", "roles": ["Teacher"], "oneYear": ["Sixty students"] }
  ],
  "people": [{ "id": 2, "name": "Ines Duarte" }],
  "projects": [
    { "id": 21, "categoryId": 13, "result": "Open the second room", "purpose": "So no child hears “we're full” again.", "by": "2027-02-01" }
  ],
  "blocks": [
    {
      "id": 101,
      "categoryId": 13,
      "projectId": 21,
      "result": "Find a room with good light and no neighbors",
      "purpose": "It has to feel like a place where you can be loud.",
      "createdOn": "2026-10-25",
      "plannedOn": "2026-11-02",
      "actions": [
        { "id": 1, "text": "Visit the old bakery", "must": true, "minutes": 60 },
        { "id": 2, "text": "Ask the landlord about evenings", "minutes": 15, "person": 2 },
        { "id": 3, "text": "Measure the back wall", "minutes": 20, "status": "done", "doneOn": "2026-10-31" }
      ]
    }
  ],
  "time": [{ "id": 201, "kind": "block", "blockId": 101, "day": "2026-11-05", "start": "10:00", "length": 90 }],
  "captured": [{ "id": 301, "text": "Call the piano tuner", "categoryId": 13, "createdOn": "2026-10-31" }],
  "wins": [{ "id": 402, "day": "2026-10-03", "kind": "moment", "text": "Theo fell asleep while I was still singing" }]
}
```

## Every part

### The file itself

| Field | Required | What it is |
|---|---|---|
| `format` | yes | Always `rpm-plans` |
| `version` | yes | Always `1`, until this page says something else |
| `app` | yes | Who made the file. The RPM app writes `rpm-planner`. Never write `rpm`: that's this app, and its files come back exactly as they were, without any of the sorting below. |
| `madeOn` | yes | The day the file was made. What's old and what's recent is measured from here. |
| `person` | no | `{ "name": "Maya" }`. We greet them with it. Please don't put an email or a login in the file. |
| `vision`, `purpose` | no | The Ultimate Vision and purpose for their whole life |

Then the lists: `categories`, `people`, `projects`, `blocks`, `time`, `captured` and `wins`. Each one can be left out. At least one of them has to hold something.

### `categories`

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `name` | yes | In the person's own words |
| `area` | no | `Personal` or `Professional`. Personal if it's missing. |
| `color` | no | Like `#3d6fd9`. We take the closest of our seven colors. |
| `vision`, `purpose` | no | Ultimate Vision and Ultimate Purpose |
| `roles`, `thrive`, `resources` | no | Lists of text. `thrive` is the 3 to Thrive. |
| `oneYear`, `ninetyDays` | no | Lists of text: the one-year and 90-day outcomes |
| `archived` | no | `true` if it was put away |

### `people`

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `name` | yes | The name only. We don't need an email or a phone number, so please leave them out. |

### `projects`

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `result` | yes | The Result, or the project's name if it has none |
| `categoryId` | no | |
| `purpose` | no | |
| `by` | no | The day it should be done |
| `achievedOn` | no | The day it was finished. Only for finished ones. |
| `createdOn` | no | |
| `ideas` | no | What was captured for it: a list of text, or of actions |
| `archived` | no | `true` if it was put away without being finished |

### `blocks`

One block is one Result with its purpose and its plan.

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `result` | yes, if there is one | A block without a Result still comes along if it has a purpose or actions |
| `purpose` | no | |
| `categoryId` | no, but it helps a lot | Without one, the block goes to "Not sorted yet" |
| `projectId` | no | |
| `role` | no | |
| `createdOn` | yes | |
| `plannedOn` | no | The last day, or the Monday of the last week, it was planned for |
| `status` | no | See the words below. `open` if it's missing. |
| `achievedOn` | yes, for finished ones | The day it was reached. It decides where it goes in the Journal. |
| `by` | no | |
| `must` | no | `true` or `false` |
| `setAside` | no | `true` if it waits outside of every plan |
| `archived` | no | |
| `actions` | no | In the person's order |

If a block has no `status` and no `achievedOn`, and every one of its actions is done, we take it as reached.

### `actions`, inside a block

| Field | Required | What it is |
|---|---|---|
| `text` | yes | |
| `id` | yes | Unique inside its block is enough |
| `must` | no | `true` for a starred action |
| `minutes` | no | How long it takes. 30 if it's missing. |
| `status` | no | See the words below |
| `doneOn` | no | |
| `person` | no | The `id` of the one person it's leveraged to |

### `time`

What's on the calendar: time for a block, or an appointment.

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `kind` | yes | `block` or `appointment` |
| `blockId` | yes, for a block | |
| `title` | yes, for an appointment | |
| `day` | yes | |
| `start` | no | `10:00`. Without it, it has a day and no hour yet. |
| `length` | no | In minutes. 60 if it's missing. |

Something that repeats is written once for every day it's on. Two months ahead is enough.

### `captured`

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `text` | yes | |
| `createdOn` | yes | |
| `categoryId` | no | |
| `done` | no | `true` if it was done |

### `wins`

What they celebrated, and magic moments.

| Field | Required | What it is |
|---|---|---|
| `id` | yes | |
| `day` | yes | |
| `text` | yes | |
| `kind` | no | `win` or `moment`. A win if it's missing. |
| `categoryId`, `blockId` | no | |

A finished block becomes a win by itself. It doesn't have to be in this list too.

### Words for `status`

Capitals, spaces and signs don't matter. A word we don't know comes in as open, and the person is told.

| It means | We understand |
|---|---|
| Open | open, to do, new, not started, active, planned, pending, scheduled, incomplete, no, or nothing |
| Started | in progress, started, ongoing, underway, doing |
| Done | done, complete, completed, achieved, accomplished, finished, closed, yes, or a date |
| With someone else | leveraged, delegated, handed off, assigned |
| Moved on | carried, carried over, moved, rescheduled, postponed |
| Not needed | not needed, canceled, deleted, dropped, abandoned, removed |

## A table of blocks (CSV)

The first line names the columns. Each line after it is either one block with its whole plan in one cell, or one action with its block repeated next to it. Both of these say the same:

```csv
Category,Result,Purpose,Actions,Completed,Date Created
The Studio,Find a room with good light,It has to feel like home,"★ Visit the old bakery (1h); Ask the landlord (15 min)",No,2026-10-25
```

```csv
Category,Result,Purpose,Action,Minutes,Must,Status,Date Created
The Studio,Find a room with good light,It has to feel like home,Visit the old bakery,60,Yes,Open,2026-10-25
,,,Ask the landlord,15,,Open,
```

**Required:** one column we know as Result, Purpose, Action or Actions. Everything else is optional. An `ID` column makes sure a block that was reworded is still recognized the next time. Without it we recognize it by its words, its category and its dates.

**Column names we know.** Capitals, spaces, accents and signs don't matter.

| Field | Names |
|---|---|
| Id | id, uuid, key, block id, external id |
| Result | result, outcome, ultimate outcome, what do I really want, what, goal, objective, block, block name, title, name |
| Purpose | purpose, why, why do I want it, reason, ultimate purpose |
| The whole plan | actions, massive action plan, map, action plan, plan, action items, tasks, steps |
| One action | action, action item, action name, task, step |
| Category | category, category name, area of life, life area |
| Project | project, project name |
| Role | role, identity |
| Must | must, starred, star, priority |
| Status | status, state, completed, complete, done, achieved |
| Reached on | achieved on, completed on, completion date, finished on |
| Made on | created on, created at, date created, start date |
| Planned for | planned on, week, week of, date, day, scheduled for |
| Needed by | by, due, due date, deadline, target date |
| Length | minutes, duration, estimated time, total time, time needed, or hours |
| Start | start, start time |
| Person | person, leverage, leveraged to, who, assigned to |
| Set aside | set aside, on hold, someday |

The full list, with a few words in other languages, is in `src/lib/transfer/names.ts`.

**A plan in one cell.** Put each action on its own line, or between semicolons. `★` or `*` in front means it's a must, `[x]` means it's done, and `(30 min)` or `(1h 30m)` at the end is how long it takes.

**What else we can handle**

- Commas, semicolons, tabs or `|` between the cells.
- Quotation marks around text, with line breaks inside. Two of them (`""`) for one that belongs to the text. If one never closes, we read on from the next line and say so.
- A title or a date above the line with the column names.
- Dates like `2026-11-03`, `11/3/2026`, `3.11.2026` and `Nov 3, 2026`. If any date in the file can only have the day first, like `25/3/2026`, we read all of them that way. Otherwise the month comes first.
- UTF-8, UTF-16 and the older Windows way of storing letters.

## Where everything goes

The person sees this before anything is added, and can change it.

| In the file | Here |
|---|---|
| A category | A category. One with the same name as one that's already here joins it, and the words that were here stay. |
| An open block from the last 21 days | Waits for when they plan their week |
| An older open block | Set aside: out of every plan, and nothing says it's late |
| A finished block | A win in the Journal, on the day it was reached. The whole block, if they ask for it. |
| A canceled block | Stays in the file |
| A block without a category | A category called "Not sorted yet", which can be renamed or joined with another |
| A project | A project. An archived one stays in the file unless they want it, and its blocks still come. |
| Captured items | Recent ones wait for the week, older ones are set aside, and done ones stay in the file |
| Time that has gone by | Stays in the file |
| Time that's still ahead | Goes on the calendar only if they say yes |
| A date something was due that has gone by | Left off, so nothing comes in late |
| An action with a person | Shows up in With others |

The 21 days are counted back from `madeOn`. If nothing in a list has a date, up to 10 blocks and 30 captured items count as recent. More than that is an old pile, and all of it is set aside.

**The same file again.** What's already here isn't added twice. What changed only in the file is offered as a change. If both sides changed, the person chooses, and theirs stays until they do. What they took out since stays out. This depends on ids that stay the same.

**Anything we can't read** is listed with its place and the reason. The rest still comes in.

**Everything happens in the browser.** The file isn't sent anywhere.

**How large.** We tried ten years with nine blocks a week: 4,680 blocks, a file of about 3 MB. It's read in well under a second. A browser keeps about 5 million characters for a site. Ten years as wins take about a third of that, and as whole blocks nearly all of it. If it doesn't fit, we bring in the newest part and say what stayed behind. We don't open files over 60 MB.

## Files this app saves

They're full files with `"app": "rpm"`. Blank fields are left out, and these are added so that everything comes back exactly as it was: `groups`, `handoffs`, `savedPlans`, `weeks`, `days`, `words`, `seen`, `imports`, `knowsRpm` and `settings`. Inside those, the fields are the ones in `src/lib/data/types.ts`.

`oldId` on an item is the id it had in the app it first came from.

If the format ever changes in a way an older page can't read, `version` goes up. A page that gets a newer file says so and asks for a reload.

## What we need from the RPM team

### Files

1. **One real export as it is today.** The CSV of blocks, from a test account with invented plans and no customer data. It should have:
   - a finished block, an open one, a canceled one and one that was carried over
   - a block without a category, one in a project and one without actions
   - an action that's a must, one that's leveraged and one that's done
   - text with commas, quotation marks, line breaks, accents and an emoji
2. **The same account as a screenshot of each page,** so we can check that every field means what we think it means.
3. **The list of tables and fields** for the parts on this page: names, types and which can be blank. No data.
4. **One full file in the format on this page,** made from the same test account, as soon as there's a first version of it.

### Questions about today's export

1. Can people still export their blocks themselves? Where, and is it only CSV?
2. What are the exact column names, and does a line stand for a block or for an action?
3. Which blocks are in it: all of them, or only some weeks? Are finished and archived ones included?
4. Which date format and which separator does it use, and does either change with the person's country?
5. Does every block have an id in the file? Is it the same in the next export?

### Questions about the data

1. What does "completed" mean for a block? Is there a date for it, or does it count as done when all of its actions are?
2. Which statuses can a block, an action and a project have? Please send the full list with the exact words.
3. What happens to a block that's carried over to the next week: is it the same block with a new date, or a copy with a new id?
4. What happens when someone deletes something: is it gone, or only hidden? Hidden items shouldn't be in the file.
5. Is an action's time stored in minutes? Is there one for the whole block too?
6. Can an action be leveraged to more than one person?
7. In which time zone are dates and times stored? We need them the way the person saw them.
8. Is there formatted text (HTML) in any field?
9. Are wins and magic moments stored on their own, or only with the block or the week they were written for?
10. Where are the life vision and purpose, the roles and the 3 to Thrive stored, and can any of them have more than one version?
11. Which calendar events are the person's own, and which come from Google or Outlook? We only want their own.
12. How large is a large account: how many blocks, actions and captured items, and how many years?

### Decisions

1. Can you add a full export in this format? If not, what's the closest you can offer, and when?
2. Who can make the file: the person themselves, or only support? If it's support, how does it reach the person safely?
3. How long will the old app stay open after people move, so that nobody loses what stayed in their file?
4. Who do we call when a real file doesn't read well, and may we see it if the person agrees?
