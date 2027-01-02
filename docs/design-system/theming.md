# Theming plan (tokens first)

**Status: color is back, asked for by Esteban on January 1, 2027. It replaces the grayscale version from earlier that day. The exact colors and the look are a proposal until he approves them.**

## The idea: light, and a color for every part of life

RPM runs on emotion and purpose, so the look does too.

- **Every part of life has its own color.** It follows that part everywhere: its category, Results, Block Time, projects and wins. Color always means something, so nothing is colored for decoration. Names still sit beside colors, so nobody has to tell colors apart.
- **The light opens as you get closer.** Behind every Result there is soft light in its color (`src/components/shared/atmosphere.tsx`). One per screen, behind the one thing that matters most. The more actions are settled, the more light there is. It is never shown as a score.
- **The why is always in view.** Result and Purpose sit together in the light, before the actions.
- **Plans are plain lists.** The paper tickets and the tear-off stub are gone (January 1, 2027): they leaned toward the paper look Esteban rejected. A plan is words, hairlines and space.
- **Type stays quiet.** One family, small sizes, close spacing. Space and light carry the feeling.
- **The person's words are the biggest thing.** The app's own words are small and muted.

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

Put the class on any element, and everything inside takes that color. `deep` fills buttons and carries white text. `shade`, `deep`, `glow` and `light` are the steps of the light. `soft` is for quiet tints. `ink` is for words and dots in the color: it is `deep` in light mode, and a lighter mix of `glow` in dark mode. First-time users get the color matching the part of life they pick. Later categories get the color used least so far.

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

### Ground and text

| Token | Used for | Light | Dark |
|---|---|---|---|
| `--rpm-page` | Background behind everything | `#f6f5f2` | `#131211` |
| `--aui-surface` | Cards, fields, dialogs | `#ffffff` | `#1d1c1a` |
| `--aui-subtle` | Hover, quiet fills | `#edebe7` | `#2a2825` |
| `--aui-border` | Hairlines | `#e4e2dd` | `#35322e` |
| `--aui-border-strong` | Edges of checks and fields | `#87837c` | `#857f76` |
| `--aui-ink` | Text | `#1b1a18` | `#f3f1ed` |
| `--aui-muted` | Second lines | `#5f5c57` | `#aaa59d` |
| `--aui-placeholder` | Placeholders | `#6b6863` | `#999389` |
| `--rpm-must` | The star on a must | `#a46f00` | `#e0ae4c` |

Status colors and shadows are in the theme file. Red is only for deleting. Nothing turns red for being late.

### Type scale

One family, Geist, which the app already loads. It is free to use. Titles are weight 500, everything else 400.

| RPM token | Used for | Desktop size / line | Phone size / line |
|---|---|---|---|
| `text-display` | The Result in focus, celebration | 48 / 53 | 36 / 41 |
| `text-result` | The big line of a page | 34 / 41 | 27 / 33 |
| `text-heading` | Groups, sections that carry weight | 22 / 30 | 20 / 27 |
| `text-title` | Section titles, the why | 18 / 26 | 17 / 24 |
| `text-body` | Reading text, actions, fields | 16 / 24 | 16 / 24 |
| `text-label` | Buttons, second lines | 14 / 20 | 15 / 21 |
| `text-caption` | Times, category names | 13 / 18 | 13 / 18 |

Text fields stay at 16 on phones because iPhones zoom the page when a field is smaller.

### Motion

`ease-rpm` is the one curve. Three jobs only: settle thoughts into groups, connect a Result to a day, celebrate. People can turn motion off in Settings or in their system, and every end state stays the same.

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
- Swipe an action right for done, left to carry it over. Both are also in its menu.

The shared rules are at the end of `src/app/globals.css`.

## Contrast

`tests/color.spec.ts` checks these in light and dark, and fails when a change breaks them:

- Text, second lines and placeholders on the page and on surfaces reach at least 4.5:1.
- White on every `deep`, and every `ink` on the page, on surfaces and on its own `soft`, reaches at least 4.5:1.
- Words on the light stay where there is little of it: the left side on wide screens, the lower part on phones.

`--aui-border` is a decorative hairline and is not held to a contrast target.

## Checklist

- [x] Life colors, paper and light set up
- [ ] Look approved by Esteban
- [x] Dark mode, with its own life color text and tints
