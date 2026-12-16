# RPM-Revamp: rebuilding the RPM software

## What this project is
**RPM-Revamp is a from-scratch rebuild of the RPM software**, Tony Robbins' Rapid Planning Method app. Esteban Barrera, senior product designer at RRI (Tony Robbins), is building it as the design engineer. He's a designer, not a developer: explain technical choices in plain words, and suggest a default instead of asking open-ended stack questions.

This is a long-running effort with no fixed end date. It's separate from the RPM-in-Tony-AI integration (repo `RPM-TonyAI`). Nothing here is an approved brief. Scope is still being decided.

## Current focus
- **Frontend only, for now.** Use mock data. Shape it like the real RPM data model will likely be (categories, blocks, Results, Purpose, actions, Block Time, completion marks) so a real database can replace it later. No backend, auth, or API work yet.
- **Responsive from the start.** One app that works on desktop and mobile. Design and check each screen at both sizes.
- **Build order follows the user's journey from the beginning.** Start with first run and setup (including categories), then capture, chunking, blocks, the calendar and Block Time, and the weekly review. Don't jump ahead.

## Stack (proposed default, not final)
- **Next.js** (App Router) with **TypeScript**, deployed on **Vercel**.
- **[UI SDK](https://ui-sdk.dev/docs/react/components)** (`ui-sdk.dev`) for interactive pieces: dialogs, drawers, menus, tabs, segmented controls, checkboxes, toasts, date pickers, and so on. These components are unstyled, so all visual styling comes from our own theme, which matches the Figma design.
- Its Calendar component is a month date picker, not a planner. The Day, Week, and Block Time views are custom components.
- **Theme tokens in one shared file** (colors, type scale, spacing, radii), named to match the Figma variables.
- Keep components small and reusable. Before adding any other library, explain why in plain words.

## Working with Figma
Esteban works in Figma and Claude Code at the same time. Figma is the source of truth for how things look. Code is the source of truth for how things behave. When they disagree, or a screen has no design yet, say so and propose something instead of guessing silently.

## Where things live
- `rpm-master-context.md`: everything the three RPM courses teach (TOYL main course, mini course, RPM Fast Track). It's very large (~42k words), so read only the sections you need. It's the **primary reference for the method** and wins any conflict on how RPM works.
- `outcome-product-context.md`: working product notes and drafts, **not an approved brief or decided scope**. It was written for the RPM-in-Tony-AI integration, so treat its Tony AI-specific parts as related context only. Items marked `[DECIDED <date>]` came from meetings. Everything else is a proposal or assumption.
- Reference material on the existing RPM software is handled in a separate project and isn't part of this repo. Rebuild from the method, not by copying the old app.

Keep course content separate from product notes. Don't mix product proposals into the course file.

## Rules
1. **Method first.** If any doc, note, or old app conflicts with the course file on how RPM works, the course file wins.
2. **Results, not to-dos.** A block is one Result (specific, measurable), its Purpose (in the user's own words), and a Massive Action Plan (a menu of actions with durations, musts starred). Block Time is committed to a Result, not to single actions. Categories are permanent. 1-year and 90-day outcomes belong to categories. Don't invent RPM concepts the courses don't teach.
3. **Respect the labels** in the product notes. Only `[DECIDED]` items are settled, and those were for the Tony AI integration. Flag it when a design depends on a proposal or assumption.
4. **Don't present working drafts as briefs.** Drafts are proposals, not decisions Esteban has received or signed off on.
5. **Branches and pull requests.** Work on a branch and open a PR. Esteban reviews and merges everything himself, so never push to `main`.
