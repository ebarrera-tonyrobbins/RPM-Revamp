# Theming plan (tokens first)

**Status: first approval step. Do not build screens until Esteban approves the brand values.**

affectUI already themes every component through 36 CSS variables named `--aui-*`. The theme file is `src/styles/affectui-theme.css`. Tokens are commented out on purpose: until a line is uncommented, each component keeps its own default.

Brand values for RPM are **not decided**. Every RPM value below is a placeholder. Do not invent final colors, type, or radii.

## How theming works

1. Set tokens once in the theme file.
2. Import that file after global styles (`src/app/globals.css` already does this).
3. Give every **color** token a light value on `:root` **and** a dark value under `.dark`. A color set only on `:root` also replaces the built-in dark colors.
4. Font and radius do not need a dark value.
5. Dark mode turns on when an ancestor, usually `<html>`, has class `dark` or `data-theme="dark"`.

Docs: https://www.affectui.com/docs/theming

## Single theme file

All RPM brand tokens should live in `src/styles/affectui-theme.css`. Map affectUI tokens to RPM brand tokens there. Do not scatter overrides across screens.

Placeholder pattern (do not treat these strings as chosen brand values):

```css
:root {
  /* PLACEHOLDER — waiting for RPM brand approval */
  /* --aui-primary: REPLACE_WITH_RPM_PRIMARY; */
}

.dark {
  /* PLACEHOLDER — waiting for RPM brand approval */
  /* --aui-primary: REPLACE_WITH_RPM_PRIMARY_DARK; */
}
```

## Token map

RPM token names below are working labels for Figma later. They are not approved.

### Type

| affectUI token | Used for | RPM brand token | Light / default | Dark |
|---|---|---|---|---|
| `--aui-font` | Font family of every component | `--rpm-font` | `PLACEHOLDER` | same as light |
| `--aui-font-mono` | Code, keys, IDs, mono numbers | `--rpm-font-mono` | `PLACEHOLDER` | same as light |

### Radius

| affectUI token | Used for | RPM brand token | Value |
|---|---|---|---|
| `--aui-radius` | Fields, buttons, selects | `--rpm-radius` | `PLACEHOLDER` |
| `--aui-radius-sm` | Chips, tags, keys, menu rows | `--rpm-radius-sm` | `PLACEHOLDER` |
| `--aui-radius-lg` | Cards, panels, menus, dialogs | `--rpm-radius-lg` | `PLACEHOLDER` |

### Color — text, surfaces, borders, actions

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-ink` | Text, labels, titles | `--rpm-ink` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-muted` | Hints, icons, second lines | `--rpm-muted` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-placeholder` | Placeholders, faintest text | `--rpm-placeholder` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-surface` | Fields and cards | `--rpm-surface` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-subtle` | Gray layers, hover washes, chips | `--rpm-subtle` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-overlay` | Menus, popovers, dialogs | `--rpm-overlay` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-border` | Hairline edges at rest | `--rpm-border` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-border-strong` | Hover, focus, unchecked boxes | `--rpm-border-strong` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-primary` | Primary buttons, checked controls | `--rpm-primary` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-on-primary` | Text and icons on primary | `--rpm-on-primary` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-focus` | Keyboard focus ring (keep 3:1 contrast) | `--rpm-focus` | `PLACEHOLDER` | `PLACEHOLDER` |

### Color — status

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-danger` | Errors, destructive actions | `--rpm-danger` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-danger-soft` | Error badge backgrounds | `--rpm-danger-soft` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-warning` | Needs attention | `--rpm-warning` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-warning-soft` | Warning badge backgrounds | `--rpm-warning-soft` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-success` | Done, connected | `--rpm-success` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-success-soft` | Success badge backgrounds | `--rpm-success-soft` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-info` | Running, informational | `--rpm-info` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-info-soft` | Info badge backgrounds | `--rpm-info-soft` | `PLACEHOLDER` | `PLACEHOLDER` |

### Color — palette (including category colors)

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-blue` | Info, running, chart links | `--rpm-blue` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-green` | Success, done | `--rpm-green` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-amber` | Waiting, queued | `--rpm-amber` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-orange` | Warning, needs you | `--rpm-orange` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-red` | Danger, failed | `--rpm-red` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-pink` | Category color | `--rpm-pink` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-purple` | Category color | `--rpm-purple` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-teal` | Category color | `--rpm-teal` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-cyan` | Category color | `--rpm-cyan` | `PLACEHOLDER` | `PLACEHOLDER` |

### Depth and motion

| affectUI token | Used for | RPM brand token | Light | Dark |
|---|---|---|---|---|
| `--aui-shadow-card` | Cards and fields | `--rpm-shadow-card` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-shadow-popover` | Menus, popovers, dialogs | `--rpm-shadow-popover` | `PLACEHOLDER` | `PLACEHOLDER` |
| `--aui-ease` | Enter, glide, morph easing | `--rpm-ease` | `PLACEHOLDER` | same as light |

## Approval checklist

- [ ] RPM brand colors chosen for light
- [ ] RPM brand colors chosen for dark
- [ ] Font family chosen
- [ ] Radius scale chosen
- [ ] Tokens uncommented in `src/styles/affectui-theme.css`
- [ ] Placeholder home checked in light and dark, desktop and mobile

Until those boxes are checked, leave the theme file commented out and keep building no product screens.
