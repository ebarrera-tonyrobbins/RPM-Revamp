# Theming plan (tokens first)

**Status: color is back, asked for by Esteban on January 1, 2027. It replaces the grayscale version from earlier that day. The exact colors and the look are a proposal until he approves them.**

## The idea: light, paper, and a color for every part of life

RPM runs on emotion and purpose, so the look does too.

- **Every part of life has its own color.** It follows that part everywhere: its category, Results, Block Time, projects and wins. Color always means something, so nothing is colored for decoration. Names still sit beside colors, so nobody has to tell colors apart.
- **The light opens as you get closer.** Behind every Result there is soft light in its color (`src/components/app/atmosphere.tsx`). The more actions are settled, the more light there is.
- **The why is always in view.** Result and Purpose sit together in the light, before the actions.
- **Actions are paper.** Plans sit on off-white tickets joined by a narrow bridge. When you get a Result, its stub tears off and is kept in the Journal.
- **Type stays quiet.** One family, small sizes, close spacing. Space and light carry the feeling.

Two references from Esteban set the tone: blurred photographic light with paper tickets, and a dark app with clouds made of dots.

## How theming works

1. Set tokens once in the theme file.
2. Import that file after global styles (`src/app/globals.css` already does this).
3. Give every **color** token a light value on `:root` **and** a dark value under `.dark`. A color set only on `:root` also replaces the built-in dark colors.
4. Font and radius do not need a dark value.
5. Dark mode turns on when an ancestor, usually `<html>`, has class `dark` or `data-theme="dark"`.

Docs: https://www.affectui.com/docs/theming

## Single theme file

All RPM brand tokens should live in `src/styles/affectui-theme.css`. Map affectUI tokens to RPM brand tokens there. Do not scatter overrides across screens.

Change a value there and every screen follows. Colors need a value in both `:root` and `.dark`.

## Token map

RPM token names below are working labels to match in Figma later. The code uses the affectUI names directly.

### Type

| affectUI token | Used for | RPM brand token | Light / default | Dark |
|---|---|---|---|---|
| `--aui-font` | Font family of every component | `--rpm-font` | Geist (`var(--font-geist-sans)`) | same as light |
| `--aui-font-mono` | Code, keys, IDs, mono numbers | `--rpm-font-mono` | Geist Mono (`var(--font-geist-mono)`) | same as light |

### Radius

| affectUI token | Used for | RPM brand token | Value |
|---|---|---|---|
| `--aui-radius` | Fields, buttons, selects | `--rpm-radius` | `12px` |
| `--aui-radius-sm` | Chips, tags, keys, menu rows | `--rpm-radius-sm` | `8px` |
| `--aui-radius-lg` | Cards, panels, menus, dialogs | `--rpm-radius-lg` | `20px` |

### Life colors

Put the class on any element, and everything inside takes that color. `deep` fills buttons and carries white text. `shade`, `deep`, `glow` and `light` are the steps of the light. `soft` is for quiet tints. First-time users get the color matching the part of life they pick. Later categories get the color used least so far.

| Class | Starts out as | shade | deep | glow | light | soft |
|---|---|---|---|---|---|---|
| `life-dusk` | No category, and the whole-life pages | `#141722` | `#3d4763` | `#b38a8c` | `#f4d8b8` | `#e9e9ea` |
| `life-coral` | Family | `#45160f` | `#a33f28` | `#e08a63` | `#f8dcc0` | `#f5e7df` |
| `life-teal` | Health | `#0d2e2c` | `#22685f` | `#7db5a1` | `#e6ead2` | `#e2ede7` |
| `life-rose` | Relationship, emotions | `#3c142a` | `#9a3a61` | `#dd8ea0` | `#f9dcd0` | `#f5e4e8` |
| `life-gold` | Friends, finances | `#3a2609` | `#85590f` | `#d3a550` | `#f8ecc6` | `#f4ecd8` |
| `life-blue` | Career | `#15213f` | `#2c5596` | `#8eacd2` | `#e9e3d6` | `#e3e9f2` |
| `life-violet` | Learning, spirituality | `#231c42` | `#5d4b9e` | `#a99bd3` | `#efe0de` | `#eae6f3` |
| `life-sky` | Business | `#0e2c3b` | `#256683` | `#7fb4c6` | `#ebecdc` | `#e1ecf0` |

### Paper and text

| Token | Used for | Value |
|---|---|---|
| `--rpm-page` | Background behind everything | `#f1f1ec` |
| `--aui-surface` | Paper: tickets, cards, fields | `#fcfcfa` |
| `--aui-subtle` | Hover, quiet fills | `#ecece6` |
| `--aui-border` | Hairlines | `#e1e1da` |
| `--aui-border-strong` | Stronger edges | `#868680` |
| `--aui-ink` | Text | `#181816` |
| `--aui-muted` | Second lines | `#5c5c58` |
| `--aui-placeholder` | Placeholders | `#686864` |
| `--rpm-must` | The star on a must | `#b07a00` |

Status colors and shadows are in the theme file. The `.dark` values are still gray and nothing turns them on.

### Type scale

One family, Geist, which the app already loads. It is free to use.

| RPM token | Used for | Desktop size / line | Phone size / line | Weight |
|---|---|---|---|---|
| `--rpm-text-display` (`text-display`) | Welcome and celebration | 48 / 52 | 40 / 44 | 600 |
| `--rpm-text-result` (`text-result`) | The Result in focus | 34 / 40 | 28 / 33 | 600 |
| `--rpm-text-heading` (`text-heading`) | Page headings, Results in a list | 22 / 30 | 20 / 27 | 600 |
| `--rpm-text-title` (`text-title`) | Card and section titles | 18 / 26 | 17 / 24 | 600 |
| `--rpm-text-body` (`text-body`) | Reading text, Purpose, text fields | 16 / 24 | 16 / 24 | 400 |
| `--rpm-text-label` (`text-label`) | Buttons, actions, navigation | 14 / 20 | 14 / 20 | 500 |
| `--rpm-text-caption` (`text-caption`) | Times and short hints | 12 / 16 | 12 / 16 | 500 |

Text fields stay at 16 on phones because iPhones zoom the page when a field is smaller. affectUI components set their own text sizes inside, and those stay as they are.

### Spacing

Steps of 4, using Tailwind's built-in spacing. No tokens to set up.

| Step | Value | Used for |
|---|---|---|
| `1` | 4px | Icon to text |
| `2` | 8px | Inside chips, between buttons |
| `3` | 12px | Between list rows |
| `4` | 16px | Phone page edge, inside small cards |
| `6` | 24px | Inside cards, between columns |
| `8` | 32px | Between cards |
| `12` | 48px | Between sections |
| `16` | 64px | Desktop page top |
| `24` | 96px | Space around a single question |

## Phone

Esteban asked for affectUI Mobile's design language on phones (January 1, 2027). affectUI Mobile is a separate product made in React Native for iPhone apps. Its code doesn't run in this web app and isn't used here. We follow the look of its public previews with our own web components, below 768px:

- Large page titles with round controls floating beside them. There is no solid top bar.
- A floating capsule for the five main pages, with Capture as a round button next to it.
- Soft grouped cards with 22 to 28px corners, and no borders.
- Capsule buttons. The main one is full width.
- Round checks, 24px.
- Menus and dialogs rise from the bottom.
- Days as a strip of round buttons. Swipe sideways to move between the day's Results.

The shared rules are at the end of `src/app/globals.css`.

## The quiet place

A proposal from January 1, 2027, after Esteban asked for onboarding and Capture to feel like a safe space. Both share one setting, in `src/components/app/quiet.tsx`:

- Misty watercolor hills, drawn in code. The light gets warmer the more someone shares, and the nearest hills take the color of the part of life they chose.
- One question on the left and one white card on the right. On a phone, the question sits above the card.
- What someone already said stays on the card in their own words. Pressing it goes back to change it.
- Every personal question can be put off: "I'm not sure yet" or "I'll come back to this".
- Capture saves each thing as it's sent. Closing never loses anything, and nothing asks to be sorted.
- After three or more things, Capture ends on "Breathe for a moment." This is from the course: "After you've had this brain dump, breathe for a moment. Don't get overwhelmed by the list" (Time of Your Life, Day 6, track 11).

"Only you can see this" is true while everything is saved in the person's own browser. It becomes a promise the real product has to keep, so it needs a decision before there are accounts or an AI that reads entries.

## Contrast

- White text on every `deep` color, and every `deep` color on its `soft` tint, reaches at least 4.5:1.
- The light never falls behind white text. It was measured on the real screens at desktop and phone sizes: the lowest was 5.2:1.

`--aui-border` is a decorative hairline and is not held to a contrast target.

## Checklist

- [x] Life colors, paper and light set up
- [ ] Look approved by Esteban
- [ ] Dark values for the life colors, if the app gets a dark mode
