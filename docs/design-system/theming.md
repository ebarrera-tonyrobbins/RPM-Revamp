# Theming plan (tokens first)

**Status: grayscale, chosen by Esteban on January 1, 2027, because the designs are mid-fidelity. Brand color comes later.**

affectUI already themes every component through 36 CSS variables named `--aui-*`. The theme file is `src/styles/affectui-theme.css`. The RPM values below are set there.

## Working in grayscale

- **No color anywhere yet.** Size, weight, spacing and words carry the meaning.
- **The Result leads through size.** It is the largest text in a block.
- **Musts use a filled star and heavier text.** Status messages use words, because their grays look alike.
- **Categories are told apart by name,** not by color.
- **Dark values are ready but off.** Every screen is light for now.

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

### Color — text, surfaces, borders, actions

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-ink` | Text, labels, titles | `--rpm-ink` | `#171717` | `#F2F2F2` |
| `--aui-muted` | Hints, icons, second lines | `--rpm-muted` | `#5E5E5E` | `#A8A8A8` |
| `--aui-placeholder` | Placeholders, faintest text | `--rpm-placeholder` | `#666666` | `#959595` |
| `--aui-surface` | Fields and cards | `--rpm-surface` | `#FFFFFF` | `#1B1B1B` |
| `--aui-subtle` | Gray layers, hover washes, chips | `--rpm-subtle` | `#EEEEEE` | `#282828` |
| `--aui-overlay` | Menus, popovers, dialogs | `--rpm-overlay` | `#FFFFFF` | `#222222` |
| `--aui-border` | Hairline edges at rest | `--rpm-border` | `#E2E2E2` | `#343434` |
| `--aui-border-strong` | Hover, focus, unchecked boxes | `--rpm-border-strong` | `#878787` | `#7A7A7A` |
| `--aui-primary` | Primary buttons, checked controls | `--rpm-primary` | `#171717` | `#F2F2F2` |
| `--aui-on-primary` | Text and icons on primary | `--rpm-on-primary` | `#FFFFFF` | `#121212` |
| `--aui-focus` | Keyboard focus ring (keep 3:1 contrast) | `--rpm-focus` | `#171717` | `#F2F2F2` |

### Color — status

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-danger` | Errors, destructive actions | `--rpm-danger` | `#404040` | `#CFCFCF` |
| `--aui-danger-soft` | Error badge backgrounds | `--rpm-danger-soft` | `#EBEBEB` | `#2C2C2C` |
| `--aui-warning` | Needs attention | `--rpm-warning` | `#404040` | `#CFCFCF` |
| `--aui-warning-soft` | Warning badge backgrounds | `--rpm-warning-soft` | `#EBEBEB` | `#2C2C2C` |
| `--aui-success` | Done, connected | `--rpm-success` | `#404040` | `#CFCFCF` |
| `--aui-success-soft` | Success badge backgrounds | `--rpm-success-soft` | `#EBEBEB` | `#2C2C2C` |
| `--aui-info` | Running, informational | `--rpm-info` | `#404040` | `#CFCFCF` |
| `--aui-info-soft` | Info badge backgrounds | `--rpm-info-soft` | `#EBEBEB` | `#2C2C2C` |

### Color — palette (including category colors)

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-blue` | Info, running, chart links | `--rpm-blue` | `#6E6E6E` | `#9A9A9A` |
| `--aui-green` | Success, done | `--rpm-green` | `#6E6E6E` | `#9A9A9A` |
| `--aui-amber` | Waiting, queued | `--rpm-amber` | `#6E6E6E` | `#9A9A9A` |
| `--aui-orange` | Warning, needs you | `--rpm-orange` | `#6E6E6E` | `#9A9A9A` |
| `--aui-red` | Danger, failed | `--rpm-red` | `#6E6E6E` | `#9A9A9A` |
| `--aui-pink` | Category color | `--rpm-pink` | `#6E6E6E` | `#9A9A9A` |
| `--aui-purple` | Category color | `--rpm-purple` | `#6E6E6E` | `#9A9A9A` |
| `--aui-teal` | Category color | `--rpm-teal` | `#6E6E6E` | `#9A9A9A` |
| `--aui-cyan` | Category color | `--rpm-cyan` | `#6E6E6E` | `#9A9A9A` |

### Depth and motion

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-shadow-card` | Cards and fields | `--rpm-shadow-card` | `0 0 0 1px #E2E2E2, 0 1px 2px rgba(0, 0, 0, 0.05)` | `0 0 0 1px #343434, 0 1px 2px rgba(0, 0, 0, 0.4)` |
| `--aui-shadow-popover` | Menus, popovers, dialogs | `--rpm-shadow-popover` | `0 0 0 1px #E2E2E2, 0 16px 40px -12px rgba(0, 0, 0, 0.22)` | `0 0 0 1px #343434, 0 16px 40px -12px rgba(0, 0, 0, 0.6)` |
| `--aui-ease` | Enter, glide, morph easing | `--rpm-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` (affectUI default) | same as light |

### RPM additions

| RPM token | Used for | Light | Dark |
|---|---|---|---|
| `--rpm-page` | Background behind cards | `#F5F5F5` | `#0F0F0F` |

### Type scale

One family, Geist, which the app already loads. It is free to use.

| RPM token | Used for | Desktop size / line | Phone size / line | Weight |
|---|---|---|---|---|
| `--rpm-text-display` (`text-display`) | Welcome and celebration | 56 / 60 | 40 / 44 | 600 |
| `--rpm-text-result` (`text-result`) | The Result in focus | 40 / 44 | 30 / 36 | 600 |
| `--rpm-text-heading` (`text-heading`) | Page headings, Results in a list | 28 / 34 | 24 / 30 | 600 |
| `--rpm-text-title` (`text-title`) | Card and section titles | 20 / 28 | 18 / 26 | 600 |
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

## Contrast

Calculated with the WCAG contrast formula for both light and dark:

- Text reaches at least 4.5:1 on the page, card, subtle and overlay backgrounds.
- Strong borders and the focus ring reach at least 3:1 on the page and on cards.

`--aui-border` is a decorative hairline and is not held to a contrast target.

## When color comes back

The installed Button draws its main style with fixed near-black values and ignores `--aui-primary`. That suits grayscale. affectUI's Clean style (`button-clean`, MIT) does follow the token, but its buttons are smaller: 24 to 32px high, against 32 to 48px. Choose between them when a brand color is added.

## Checklist

- [x] Grayscale chosen for mid-fidelity
- [x] Values set in `src/styles/affectui-theme.css`
- [ ] Brand colors chosen for light and dark
- [ ] Button style that follows `--aui-primary` confirmed
