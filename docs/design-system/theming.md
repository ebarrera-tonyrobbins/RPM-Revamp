# Theming plan (tokens first)

**Status: proposed on January 1, 2027, waiting for approval. Do not build screens until Esteban approves these values.**

affectUI already themes every component through 36 CSS variables named `--aui-*`. The theme file is `src/styles/affectui-theme.css`. Tokens are commented out on purpose: until a line is uncommented, each component keeps its own default.

The RPM values below are a **proposal, not a decision**. Nothing in the app uses them yet: the theme file stays commented out until they are approved.

## The idea: calm surface, vivid moments

- **Everyday screens stay quiet.** Cool, near-white surfaces, dark ink, and one strong blue for the main action.
- **Vivid color is saved for a few moments:** the welcome, a messy list turning into Results, and celebrating. Those use the gradient below, alone or over a photo.
- **Color teaches the method.** The Result leads through size, not color. Purpose has its own warm color because it is the fuel. Musts have a gold star.
- **A full day is never shown in red.** Red is only for errors and deleting.

## How theming works

1. Set tokens once in the theme file.
2. Import that file after global styles (`src/app/globals.css` already does this).
3. Give every **color** token a light value on `:root` **and** a dark value under `.dark`. A color set only on `:root` also replaces the built-in dark colors.
4. Font and radius do not need a dark value.
5. Dark mode turns on when an ancestor, usually `<html>`, has class `dark` or `data-theme="dark"`.

Docs: https://www.affectui.com/docs/theming

## Single theme file

All RPM brand tokens should live in `src/styles/affectui-theme.css`. Map affectUI tokens to RPM brand tokens there. Do not scatter overrides across screens.

Pattern to use once the values are approved:

```css
:root {
  --rpm-primary: #2B4BE0;
  --aui-primary: var(--rpm-primary);
}

.dark {
  --rpm-primary: #93A8FF;
  --aui-primary: var(--rpm-primary);
}
```

## Token map

RPM token names below are working labels to match in Figma later. They are part of this proposal.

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
| `--aui-ink` | Text, labels, titles | `--rpm-ink` | `#14162B` | `#F1F2FA` |
| `--aui-muted` | Hints, icons, second lines | `--rpm-muted` | `#5B5F78` | `#A6AAC4` |
| `--aui-placeholder` | Placeholders, faintest text | `--rpm-placeholder` | `#656A82` | `#8B90AC` |
| `--aui-surface` | Fields and cards | `--rpm-surface` | `#FFFFFF` | `#181B2F` |
| `--aui-subtle` | Gray layers, hover washes, chips | `--rpm-subtle` | `#EEF0F7` | `#232740` |
| `--aui-overlay` | Menus, popovers, dialogs | `--rpm-overlay` | `#FFFFFF` | `#20243B` |
| `--aui-border` | Hairline edges at rest | `--rpm-border` | `#E1E4EE` | `#2D3250` |
| `--aui-border-strong` | Hover, focus, unchecked boxes | `--rpm-border-strong` | `#868BA3` | `#6D7395` |
| `--aui-primary` | Primary buttons, checked controls | `--rpm-primary` | `#2B4BE0` | `#93A8FF` |
| `--aui-on-primary` | Text and icons on primary | `--rpm-on-primary` | `#FFFFFF` | `#0E1020` |
| `--aui-focus` | Keyboard focus ring (keep 3:1 contrast) | `--rpm-focus` | `#2B4BE0` | `#93A8FF` |

### Color — status

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-danger` | Errors, destructive actions | `--rpm-danger` | `#C02B2B` | `#FF8F8A` |
| `--aui-danger-soft` | Error badge backgrounds | `--rpm-danger-soft` | `#FDECEC` | `#3A1D27` |
| `--aui-warning` | Needs attention | `--rpm-warning` | `#9A5B00` | `#FFC163` |
| `--aui-warning-soft` | Warning badge backgrounds | `--rpm-warning-soft` | `#FFF3DC` | `#372A1C` |
| `--aui-success` | Done, connected | `--rpm-success` | `#16794A` | `#74D6A0` |
| `--aui-success-soft` | Success badge backgrounds | `--rpm-success-soft` | `#E4F6EC` | `#173329` |
| `--aui-info` | Running, informational | `--rpm-info` | `#2450C8` | `#9DB5FF` |
| `--aui-info-soft` | Info badge backgrounds | `--rpm-info-soft` | `#E8EEFF` | `#202B52` |

### Color — palette (including category colors)

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-blue` | Info, running, chart links | `--rpm-blue` | `#2F6BFF` | `#6E97FF` |
| `--aui-green` | Success, done | `--rpm-green` | `#1F9D5B` | `#5CCB8E` |
| `--aui-amber` | Waiting, queued | `--rpm-amber` | `#B88200` | `#EBC04B` |
| `--aui-orange` | Warning, needs you | `--rpm-orange` | `#E0661A` | `#FF9A5A` |
| `--aui-red` | Danger, failed | `--rpm-red` | `#DC3D3D` | `#FF7A74` |
| `--aui-pink` | Category color | `--rpm-pink` | `#DB3F9D` | `#F57FC4` |
| `--aui-purple` | Category color | `--rpm-purple` | `#8A4FF0` | `#B592FF` |
| `--aui-teal` | Category color | `--rpm-teal` | `#0E9384` | `#4CCBBB` |
| `--aui-cyan` | Category color | `--rpm-cyan` | `#0C8FBF` | `#5CC4EC` |

### Depth and motion

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-shadow-card` | Cards and fields | `--rpm-shadow-card` | `0 0 0 1px #E1E4EE, 0 1px 2px rgba(20,22,43,.05)` | `0 0 0 1px #2D3250, 0 1px 2px rgba(0,0,0,.4)` |
| `--aui-shadow-popover` | Menus, popovers, dialogs | `--rpm-shadow-popover` | `0 0 0 1px #E1E4EE, 0 16px 40px -12px rgba(20,22,43,.22)` | `0 0 0 1px #2D3250, 0 16px 40px -12px rgba(0,0,0,.6)` |
| `--aui-ease` | Enter, glide, morph easing | `--rpm-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` (affectUI default) | same as light |

### RPM additions

affectUI has no tokens for these, so they use `--rpm-*` names only and live in the same theme file.

| RPM token | Used for | Light | Dark |
|---|---|---|---|
| `--rpm-page` | Background behind cards | `#F6F7FB` | `#0E1020` |
| `--rpm-purpose` | Purpose text | `#A62E93` | `#F08FDF` |
| `--rpm-must` | The star on a must. Always a star shape too, never color alone | `#B88200` | `#EBC04B` |
| `--rpm-gradient` | Welcome, chunking and celebration moments only. White text on top | `linear-gradient(100deg, #2F5BFF, #8A4FF0 55%, #BF37AA)` | same as light |

**Category colors:** blue, green, orange, pink, purple, teal, cyan. Amber is left out because it means a must, and red because it means an error. People can have more than seven categories, so colors may repeat and the category name is always shown beside the color.

### Type scale

One family, Geist, which the app already loads. It is free to use.

| RPM token | Used for | Desktop size / line | Phone size / line | Weight |
|---|---|---|---|---|
| `--rpm-text-display` | Welcome and celebration | 56 / 60 | 40 / 44 | 600 |
| `--rpm-text-result` | The Result in focus | 40 / 44 | 30 / 36 | 600 |
| `--rpm-text-heading` | Page headings, Results in a list | 28 / 34 | 24 / 30 | 600 |
| `--rpm-text-title` | Card and section titles | 20 / 28 | 18 / 26 | 600 |
| `--rpm-text-body` | Reading text, Purpose, text fields | 16 / 24 | 16 / 24 | 400 |
| `--rpm-text-label` | Buttons, actions, navigation | 14 / 20 | 14 / 20 | 500 |
| `--rpm-text-caption` | Times and short hints | 12 / 16 | 12 / 16 | 500 |

Text fields stay at 16 on phones because iPhones zoom the page when a field is smaller. affectUI components set their own text sizes inside, and those stay as they are.

### Spacing

Steps of 4, matching Tailwind's built-in spacing, so no extra setup is needed.

| RPM token | Value | Used for |
|---|---|---|
| `--rpm-space-1` | 4px | Icon to text |
| `--rpm-space-2` | 8px | Inside chips, between buttons |
| `--rpm-space-3` | 12px | Between list rows |
| `--rpm-space-4` | 16px | Phone page edge, inside small cards |
| `--rpm-space-6` | 24px | Inside cards, between columns |
| `--rpm-space-8` | 32px | Between cards |
| `--rpm-space-12` | 48px | Between sections |
| `--rpm-space-16` | 64px | Desktop page top |
| `--rpm-space-24` | 96px | Space around a single question |

## Contrast

Calculated with the WCAG contrast formula for both light and dark:

- Every text color reaches at least 4.5:1 on the page, card, subtle and overlay backgrounds.
- Status text reaches at least 4.5:1 on its soft background and on cards.
- Category colors, the must star, strong borders and the focus ring reach at least 3:1 on the page and on cards. Category colors are for dots and bars, not small text.
- White reaches at least 4.5:1 on all three gradient colors.

`--aui-border` is a decorative hairline and is not held to a contrast target.

## Known issue: the installed Button ignores the primary color

The default Button in this repo draws its main style with fixed near-black values, so `--aui-primary` does not change it. affectUI also offers a Clean style (`button-clean`), which may follow the token. Check that before applying the theme. Do not override the Button's own styles.

## Approval checklist

- [ ] RPM brand colors chosen for light
- [ ] RPM brand colors chosen for dark
- [ ] Font family chosen
- [ ] Radius scale chosen
- [ ] Type scale and spacing chosen
- [ ] Button style that follows `--aui-primary` confirmed
- [ ] Tokens uncommented in `src/styles/affectui-theme.css`
- [ ] Placeholder home checked in light and dark, desktop and mobile

Until those boxes are checked, leave the theme file commented out and keep building no product screens.
