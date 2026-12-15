# RPM-Revamp: overhaul of the RPM software

## What this project is
**RPM-Revamp is the overhaul of the actual RPM software**, Tony Robbins' Rapid Planning Method app. Esteban Barrera, senior product designer at RRI (Tony Robbins), is working on it over the holidays.

This repo is separate from the RPM-in-Tony-AI integration (repo `RPM-TonyAI`), which covers bringing RPM into the Tony AI mobile app. Nothing here is an approved brief. Scope is still being decided.

## Where things live
- `rpm-master-context.md`: everything the three RPM courses teach (TOYL main course, mini course, RPM Fast Track). This is very large (~42k words), so read only the sections you need. It's the **primary reference for the method** and wins any conflict on how RPM works.
- `outcome-product-context.md`: working product notes and drafts, **not an approved brief or decided scope**. It was written for the RPM-in-Tony-AI integration, so treat its Tony AI-specific parts as related context only. Items marked `[DECIDED <date>]` came from meetings. Everything else (`[ASSUMPTION]`, `[OPEN]`, `[PITCH]`, or unlabeled) is a proposal or assumption.

Keep course content separate from product notes. Don't mix product proposals into the course file.

## Rules
1. **Method first.** If any doc, note, or the existing app conflicts with the course file on how RPM works, the course file wins.
2. **Respect the labels** in the product notes. Only `[DECIDED]` items are settled, and they were decided for the Tony AI integration, so don't assume they carry over here. Flag it when a design depends on a proposal or assumption.
3. **Don't present working drafts as briefs.** Drafts in this repo or in product notes are proposals, not decisions Esteban has received or signed off on.
4. **Get RPM right:** Result, Purpose, then Massive Action Plan. A block is one Result with several actions, usually done within a week. Projects are larger. 1-year and 90-day outcomes belong to categories. Don't invent RPM concepts the courses don't teach.
5. **The existing RPM software is the baseline to study.** It is the thing being overhauled: learn its data model, features, and flows from it. Method fidelity still comes from the course, not from how the existing app happens to implement it.
6. Keep components small and reusable, with a shared theme file for tokens (colors, type scale, spacing, radii).

## To fill in
- **Stack:** _To fill in._
- **Repo layout:** _To fill in._
- **Existing RPM software access** (URL, test account owner, screenshots or Figma): _To fill in._
