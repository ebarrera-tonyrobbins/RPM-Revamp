> **Note:** This is the original documentation for the course collection, preserved as a record of how it was made. It describes the original working layout. In this repository, audio-transcripts/ is course/transcripts/, reading/ is course/reading/, the original PDFs are in course/source-pdfs/, and metadata is in course/source/. Raw audio is not included. See [tools/README.md](tools/README.md) for the other path changes. Current index: [INDEX.md](INDEX.md).

# RPM Course Documentation (audio + reading)

This folder documents the three RPM audio courses and their reading material, **organized by course → day/session → track**.
It is **separate** from the product methodology notes in `/workspace/rpm-revamp/` (`rpm-methodology-notes.md`, `time-of-your-life-notes.md`, `weekly-loop-flow.html`), which are not modified or combined with anything here.
Purpose: a faithful record of what each course says (audio) and what each handout says (reading), so product decisions can be traced back to a source.

**Start with [`INDEX.md`](INDEX.md)** — a tracker of every audio track and every reading document with status, duration, and relative path.

## Courses covered

| # | Course | Audio | Reading material |
|---|---|---|---|
| 1 | **Time of Your Life** (10-day program, Breakthrough app) | 10 days, 123 tracks, ~11 h 38 m | Digital Workbook (156 pp.), Summary Cards (42 pp.) |
| 2 | **Time of Your Life Mini-Course** | Part 1: 4 audio tracks, ~1 h 16 m. (Part 2, a 42-minute video, is **excluded**) | Mini-Course Digital Workbook (12 pp.) |
| 3 | **RPM Fast Track** | 7 sessions, 1 audio track each, ~3 h 0 m | "RPM: Rapid Planning Method" guide, © 2025 (49 pp.) |

## Layout

```
rpm-course-docs/
├── INDEX.md                      tracker: every track + every reading doc, with status
├── README.md                     this file
├── audio/                        the source MP3s (one folder per course / session)
├── audio-transcripts/            one Markdown file per audio track
│   ├── 01-time-of-your-life/session-01 … session-10/   (= Day 1 … Day 10)
│   ├── 02-time-of-your-life-mini-course/session-01/    (Part 1 audio)
│   └── 03-rpm-fast-track/session-01 … session-07/
│        └── NN-<track-title>.md   NN = track number in the app
├── reading/                      one document per reading section, by course
│   ├── time-of-your-life/workbook/        00-front-matter, day-01 … day-10, 11-audio-program-track-list
│   ├── time-of-your-life/summary-cards/   00-front-matter, day-01 … day-10 (cards grouped by their "DAY n" label)
│   ├── time-of-your-life-mini-course/workbook/   cover, part-1-audio, part-2-video, recap-and-back-cover
│   ├── rpm-fast-track/guide/              00-front-matter, session-01 … session-07
│   └── figures/<pdf>/p-NNN.png            page images for form / table / diagram pages
├── source/
│   ├── manifest.json             134 audio tracks: course, session, track number, title, url, local path
│   ├── pdf/                      copies of the four PDFs (+ text/XML extractions used to build reading docs)
│   └── reading_index.json        machine-readable list of reading docs
└── scripts/                      download, transcription, reading-conversion and index-building scripts
```

Folder `session-NN` means **Day NN** for Time of Your Life and **Session NN** for RPM Fast Track. The exact day/session title is in each transcript's header and in INDEX.md.

## Audio transcripts

- Each file starts with a header: course, day/session title, track number, track title, duration, source audio path, transcription model.
- Body = the spoken text, lightly paragraphed (a new paragraph at pauses > 1.5 s or about every 6 sentences). Nothing is summarized or removed (apart from non-speech such as music/silence).
- Transcribed automatically with **faster-whisper `distil-large-v3`** (CPU, float32, beam size 5, VAD filter on, fixed temperature 0.0, repetition thresholds disabled). The first attempt used `medium.en` with int8, which produced garbled output when two workers ran in parallel, so those transcripts were discarded and everything was re-run. Throughput is roughly 0.5–1x real time per worker (two workers sharing 8 cores). Expect occasional recognition errors in names, jargon and quoted material. The text is verbatim enough to quote, but check against the audio before using a quote publicly.
- Audio durations come from `ffprobe` on the downloaded files (the app's stored duration for two mini-course tracks was wrong).

## Reading documents

- One document per day/session/part, with the PDF page number marked as `*— p. N —*` before each page's content, so any line can be traced to its page.
- Headings, exercise names, numbered questions and form-field labels (e.g. RESULT / PURPOSE / MASSIVE ACTION PLAN, L-D-P columns, Time Target / Control Model labels) are preserved as printed. Blank writing space in the workbook is not represented.
- Prose pages are converted to Markdown (headings by font size, **bold** kept).
- **Form / table / diagram pages** (RPM Blocks, planners, Time Targets, wheel of life, decision tables, etc.) are shown as the PDF's *layout text* plus the same text in *reading order*, with a link to a page image in `reading/figures/`. A few diagram-only pages have a short hand-written description marked "described from the page image".
- This is documentation of the sources, not a rewrite. Interpretation for the product stays in the methodology notes.

## Status and regenerating

- INDEX.md is generated from `source/manifest.json`, the transcript files present on disk, and `source/reading_index.json`: run `python3 scripts/build_index.py`.
- Reading docs are regenerated with `python3 scripts/run_reading.py` (uses `source/pdf/*.xml|txt`; manual patches live in `scripts/patches/`).
- Transcription: `.venv/bin/python scripts/transcribe.py <worker-id> <threads>` skips tracks that already have a transcript (safe to re-run). Download: `download.sh` (log `download.log`).
