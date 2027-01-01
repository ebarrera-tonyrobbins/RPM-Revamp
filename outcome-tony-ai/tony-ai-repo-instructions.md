# RPM in Tony AI: mobile concepts

## What this project is
Two things, in this order:
1. **A visual rebuild of the existing Tony Robbins (Tony AI) mobile app**, made from screenshots because we don't have its repo or Figma files. The goal is a faithful, clickable replica to design on top of, not production code.
2. **Mobile concepts for RPM inside Tony AI**: a native RPM section (homepage, categories, weekly planning, Tony AI coaching) that replaces the old RPM software and RPM Go. Target launch is mid-January 2027, ahead of the RPM event in the first week of February.

Owner: Esteban Barrera, senior product designer at RRI. Nothing here is an approved brief. Scope is still being decided.

## Stack (match the real app)
The production app (bundle `com.steno.ai.coachingaiapp`, v2.0.15, built by Steno) is:
- **React Native + Expo** (Hermes engine) with **Expo Router** for file-based navigation
- **Reanimated + Moti** for animation
- **LiveKit / WebRTC** for real-time voice with Tony
- Sentry and Amplitude for monitoring and analytics (leave these out of the rebuild)
- Font: **Suisse Intl** (Regular, Medium, SemiBold). It's a licensed font, so use a close stand-in like Inter until a licensed copy is available.

Build the rebuild with **Expo (latest SDK) + TypeScript + Expo Router + Reanimated/Moti**, so concepts can move toward the real codebase later. Use mock data and no real backend. Voice and chat should be faked UI states.

## Where things live
- `tony-ai-screens/`: 39 screenshots of the current app, plus `screen-map.md` (screen names, navigation paths, visible copy, where each tap leads, and the viewport). **Read `screen-map.md` before building any screen.**
- `rpm-master-context.md`: everything the three RPM courses teach (TOYL main course, mini course, RPM Fast Track). This is very large (~42k words), so read only the sections you need. It's the authority on the **method**.
- `outcome-product-context.md`: product context, i.e. what was decided on Dec 14, constraints, a screen inventory, guardrails, and open questions. It's the authority on **product scope**.

## Rules
1. **Rebuild first, then redesign.** Match the screenshots closely (layout, spacing, type sizes, colors, copy) before changing anything. Keep design enhancements on separate screens, components or branches, so the replica stays intact for comparison.
2. **Method vs. scope:** if the two docs conflict, the course file wins on how RPM works and the product file wins on what we're building.
3. **Respect the labels** in the product file. `[DECIDED]` is settled. `[ASSUMPTION]`, `[OPEN]` and `[PITCH]` are not, so flag it when a design depends on one of them.
4. **Get RPM right:** Result, Purpose, then Massive Action Plan. A block is one Result with several actions, usually done within a week. Projects are larger. 1-year and 90-day outcomes belong to categories. Don't invent RPM concepts the courses don't teach.
5. **Don't copy the old RPM software UI.** Its data model and categories are likely to stay, but it is not a design reference.
6. **AI proposes, the user decides.** Tony suggests plans and calendar changes, and the user confirms them in the UI. No silent writes.
7. **Mobile first** (iPhone). Use the real app's tab, nav and drawer patterns from `screen-map.md`, so RPM feels native to Tony AI.
8. Keep components small and reusable, with a shared theme file for tokens (colors, type scale, spacing, radii) pulled from the screenshots.
