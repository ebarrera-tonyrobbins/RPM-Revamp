# RPM-Revamp

RPM course material and product context for rebuilding RPM, Tony Robbins' Rapid Planning Method software. Collected January 1, 2027.

**For any RPM question, start with [LIBRARY.md](LIBRARY.md).** It tells an agent how to look up the answer in these files instead of guessing.

## How to read this repository

1. Read [CLAUDE.md](CLAUDE.md) for working rules.
2. Read [rpm-master-context.md](rpm-master-context.md), a detailed summary of all three courses. It is a summary; check the original material when wording matters.
3. Go to [course/](course/) for the original course material. [course/INDEX.md](course/INDEX.md) lists every audio track and reading document.
4. Use notes, quizzes, and product documents as secondary material.

**Course material wins if it conflicts with any notes or product document.** The **Time of Your Life (TOYL) main course is the primary reference**; its audio transcripts come first. The TOYL Mini-Course, the 2025 RPM guide, RPM Fast Track, the 2025 RPM manual, and the 2026 RPM workbook are secondary. Keep course content separate from product notes.

**Product documents, brainstorms, mockups, and handoffs are drafts.** They are not an approved brief or decided scope, even when a filename contains "brief" or "decisions." The old RPM app is food for thought only, not the design reference.

## Contents

| Path | What it contains |
|---|---|
| [LIBRARY.md](LIBRARY.md) | Lookup guide for any RPM question: procedure, topic index, and file catalog. |
| [CLAUDE.md](CLAUDE.md) | Instructions for working on the RPM-Revamp rebuild. |
| [docs/design-system/](docs/design-system/affectui.md) | **Design system.** affectUI setup, build rules, theming placeholders, and a draft component map. |
| `src/`, `package.json` | Next.js app. Run `npm install && npm run dev`. The first complete draft: see [docs/build-plan.md](docs/build-plan.md). |
| [rpm-master-context.md](rpm-master-context.md) | Consolidated, cited summary of the three courses. Distilled, not verbatim. |
| [course/transcripts/](course/transcripts/) | **Course, verbatim transcription.** 134 machine-transcribed audio tracks: TOYL main course (10 days, 123 tracks), TOYL Mini-Course (4 tracks), and RPM Fast Track (7 tracks). Occasional transcription errors are possible. |
| [course/reading/](course/reading/) | **Course, converted from the originals.** 35 Markdown documents: the TOYL workbook and summary cards, the Mini-Course workbook, and the RPM Fast Track guide, plus 98 page images in figures/. |
| [course/reading/rpm-2025-manual/](course/reading/rpm-2025-manual/rpm25-manual-digital.md) | **Course, extracted text.** 2025 RPM manual ("Master Your Time & Design Your Life", 218 pages). Different from the 49-page Fast Track guide. Original PDF: [course/source-pdfs/rpm25-manual-digital.pdf](course/source-pdfs/rpm25-manual-digital.pdf). |
| [course/reading/rpm-2026-manual/](course/reading/rpm-2026-manual/rpm26-manual-interactive.md) | **Course, extracted text.** 2026 RPM workbook ("Master Your Time & Design Your Life", 188 pages). Original PDF: [course/source-pdfs/rpm26-manual-interactive.pdf](course/source-pdfs/rpm26-manual-interactive.pdf). |
| [course/source-pdfs/](course/source-pdfs/) | **Course originals.** Workbook and guide PDFs, plus the 2025 and 2026 RPM manuals and the Oct 2026 master calendar PDF. |
| [course/source/](course/source/) | Course catalog metadata for these three courses, audio and reading indexes, text/XML extractions of the PDFs, and Slack text extractions of the 2026 manual and the Oct 2026 master calendar. |
| [course/tools/](course/tools/README.md) | Archived scripts used to create the course collection, and manual conversion corrections. |
| [course/INDEX.md](course/INDEX.md) | Index of transcripts and reading documents. |
| [course/course-documentation-README.md](course/course-documentation-README.md) | How the audio was transcribed and the reading documents were converted. |
| [course/resource-pack-README.md](course/resource-pack-README.md) | Mapping from the December 25 resource pack to this repository. |
| [notes/](notes/README.md) | **Distilled notes and drafts.** Glossary, method reference, session notes, stakeholder primer, and personal course notebook. |
| [product/](product/README.md) | **Product drafts.** Proposed briefs, information architecture, roadmaps, questions, and weekly-loop diagrams. |
| [product/revamp-decisions-and-direction-log.md](product/revamp-decisions-and-direction-log.md) | **Product draft.** Dated record of revamp decisions and direction, with sources. Separate from [product/decisions-log.md](product/decisions-log.md). |
| [quizzes/](quizzes/README.md) | **Learning material derived from the courses.** Daily, mixed, and final recap TOYL quizzes, question banks, and coverage maps. |
| [design/](design/figma-references.md) | Earlier RPM Figma references and the 2025 #rpm-app-design history. Old-app history, not the design reference. |
| [research/](research/old-app/help-center/README.md) | Old-app research (support, dev history, Help Center), Slack threads on naming, AI training, feedback and visual direction, event calendar text ([research/events/rpm-oct-2026-master-calendar-v3.md](research/events/rpm-oct-2026-master-calendar-v3.md); original PDF: [course/source-pdfs/rpm-oct-2026-master-calendar-v3.pdf](course/source-pdfs/rpm-oct-2026-master-calendar-v3.pdf)), and Esteban's inspiration saves. Food for thought only. |
| [meetings/](meetings/) | Granola meeting notes about RPM (Dec 4–16, 2026). AI summaries; transcripts were not available. |
| [reviews/](reviews/README.md) | Reviews of the RPM-in-Tony-AI prototype and Claude mockups, and the RRI ecosystem map. Working notes. |
| [outcome-tony-ai/](outcome-tony-ai/README.md) | **Drafts for a separate initiative.** OUTCOME™, the integration of RPM into Tony AI: research, executive pitch, feedback, prototypes, and handoffs. |
| [outcome-tony-ai/tony-ai-screens/](outcome-tony-ai/tony-ai-screens/screen-map.md) | 39 screenshots of the Tony AI app and a screen map. |
| [MISSING.md](MISSING.md) | Sources that could not be collected, and why. |

[MANIFEST.md](MANIFEST.md) maps each original source file to its location here.

## Known gaps

The following were never provided as course content:

- **The rest of RPM Fast Track:** Tony's own day plan, the capture-and-chunking demo, the weekly planning walkthrough, running meetings, more on projects, and the new software and AI. Only one audio track for each of the seven sessions, plus the guide, was provided.
- **The Mini-Course chunking video:** the 42-minute Part 2 video was not provided or transcribed. Only its workbook pages are here.
- **Other Breakthrough courses:** no course content from any other Breakthrough course was provided.

Raw audio (about 1.3 GB) is not stored in this repository; the transcripts are included instead. Duplicate copies, logs, and screenshots used only for visual checks were also left out.

The following were not collected, or were collected only in part, with the January 1, 2027 additions. [MISSING.md](MISSING.md) has the full list and reasons.

- **Earlier RPM Figma files:** RPM-2025, High-Fidelity, RPM - 2024 Changes, and the Global Search flowchart could not be opened. Links are in [design/figma-references.md](design/figma-references.md).
- **Granola transcripts** for the Dec 4, 9, 14, and 16 meetings: AI summaries are in [meetings/](meetings/); transcripts need a paid Granola plan. The Dec 14 shared-screen screenshots were not exported.
- **Help Center videos:** page text and Vimeo links are in [research/old-app/help-center/](research/old-app/help-center/README.md); the videos were not transcribed.
- **rpmplanner.com Wayback snapshot:** fetched, but the snapshot is an empty JavaScript app shell. See [research/old-app/wayback/rpmplanner-com-2026-08-17.md](research/old-app/wayback/rpmplanner-com-2026-08-17.md).
- **Slack attachments** in the channel histories: listed by name, not downloaded, except the inspiration images and Jay's image. One video is over 50 MB.
- **Inspiration images:** saved as downscaled previews (up to 1024 px), smaller than the originals.
- **Jay's PSD files and the AIR imagery:** still missing. Esteban needs to ask Jay Lane and Ginny Kim.

The Slack exports in this public repository include internal discussion and, in #rpmsupport, customer names, emails, and account links as posted. Passwords and one login-link token were redacted.
