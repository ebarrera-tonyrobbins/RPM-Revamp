# RPM-Revamp: rebuilding the RPM software

**For any RPM question, start with [LIBRARY.md](LIBRARY.md).** Look up the answer in this library; do not guess.

## What this project is
**RPM-Revamp is a from-scratch rebuild of the RPM software**, Tony Robbins' Rapid Planning Method app. Esteban Barrera, senior product designer at RRI (Tony Robbins), is building it as the design engineer. He's a designer, not a developer: explain technical choices in plain words, and suggest a default instead of asking open-ended stack questions.

This is a long-running effort with no fixed end date. It's separate from the RPM-in-Tony-AI integration (repo `RPM-TonyAI`). Nothing here is an approved brief. Scope is still being decided.

## Current focus
- **The whole product, as one working first draft** (Esteban, January 1, 2027). The plan and the status of every part are in [docs/build-plan.md](docs/build-plan.md). Read it before starting work.
- **No accounts, database or live calendar yet.** Everything saves in the browser, behind one data layer (`src/lib/data/`) that a real database can replace. Account and calendar screens exist and say they aren't connected. Use invented sample data only.
- **AI is real but optional, and local only.** It runs through a server route with `ANTHROPIC_API_KEY` from `.env.local`. Without a key the app uses simple built-in rules and says so. Don't deploy the AI route publicly until there are accounts and spending limits.
- **Responsive from the start.** One app that works on desktop and mobile. Design and check each screen at both sizes.
- **Build order:** the daily loop, the weekly loop, the first visit, then My Life, Projects, Leverage and Journal, then AI, then import, settings, Learn RPM and search, then polish. Each stage works from start to finish before the next one depends on it.

## Stack (proposed default, not final)
- **Next.js** (App Router) with **TypeScript**, deployed on **Vercel**.
- **[affectUI](https://www.affectui.com)**: on January 1, 2027, Esteban chose this React 19 component library, which has an MCP server, as the base of the whole design system. Esteban has affectUI Pro. The Calendar, Day, Week, and Block Time views need to be designed and checked for both desktop and mobile.
- **Theme tokens in one shared file** (colors, type scale, spacing, radii), named to match the Figma variables.
- Keep components small and reusable. Before adding any other library, explain why in plain words.

## Design system
- **affectUI is the base** of the whole design system. Follow [docs/design-system/rules.md](docs/design-system/rules.md).
- Use the affectUI MCP to search and pull components. Setup: [docs/design-system/affectui.md](docs/design-system/affectui.md).
- This repo is public. Commit **MIT** items only. Never commit Pro source or keys.
- Do theming first: [docs/design-system/theming.md](docs/design-system/theming.md). Every part of life has its own color, and the person's why leads each screen.

## Working with Figma
Esteban works in Figma and Claude Code at the same time. Figma is the source of truth for how things look. Code is the source of truth for how things behave. When they disagree, or a screen has no design yet, say so and propose something instead of guessing silently.

## Where things live
- LIBRARY.md: lookup guide for any RPM question. Start here.
- README.md: index of this repository.
- docs/design-system/: affectUI setup, rules, theming plan, and draft component map.
- The Next.js app lives at the repo root (`src/`, `package.json`). Run `npm install && npm run dev`.
- course/: the original course material. course/transcripts/ has the audio transcripts; course/reading/ and course/source-pdfs/ have the workbooks and guides. The **Time of Your Life (TOYL) main course is the primary reference** and wins any conflict on how RPM works. Course material wins over summaries and notes.
- rpm-master-context.md: a detailed summary of the three RPM courses (TOYL main course, mini course, RPM Fast Track). It's very large (~42k words), so read only the sections you need.
- notes/: distilled notes, session notes, and Esteban's course notebook. Distilled notes are working drafts.
- product/: product brainstorms, research, information architecture, roadmaps, and user flows. **These are drafts, not an approved brief or decided scope.**
- quizzes/: TOYL learning quizzes and their question data.
- outcome-tony-ai/: context for the separate RPM-in-Tony-AI integration (OUTCOME™), including outcome-product-context.md. These are drafts. Treat Tony AI-specific parts as related context only. Items marked [DECIDED <date>] came from meetings about the Tony AI integration; they are not automatically decisions for RPM-Revamp.

The existing RPM software is food for thought only. Rebuild from the method, not by copying the old app.

Keep course content separate from product notes. Don't mix product proposals into the course files.

## Rules
1. **Method first.** If any doc, note, or old app conflicts with the course material on how RPM works, the course material wins. The TOYL main course comes first (its audio is primary); the 2025 guide and Fast Track are secondary.
2. **Results, not to-dos.** A block is one Result (specific, measurable), its Purpose (in the user's own words), and a Massive Action Plan (a menu of actions with durations, musts starred). Block Time is committed to a Result, not to single actions. Categories are permanent. 1-year and 90-day outcomes belong to categories. Don't invent RPM concepts the courses don't teach.
3. **Respect the labels** in the product notes. Don't assume a product document is approved because its filename says "brief" or "decisions." Flag it when a design depends on a proposal or assumption.
4. **Don't present working drafts as briefs.** Drafts are proposals, not decisions Esteban has received or signed off on.
5. **Branches and pull requests.** Work on a branch and open a PR. Esteban reviews and merges everything himself, so never push to `main`.
