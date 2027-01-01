# Design system rules

affectUI is the base of the whole RPM-Revamp design system.

## Build from affectUI

- Install from the registry or the affectUI MCP. Do not rebuild or imitate a component by hand.
- Adapt content and props only. Keep each component’s own styles and motion, per affectUI guidance.
- Import from `@/components/ui/<name>`.
- Build one component or screen at a time. Compare it against that item’s demo page on https://www.affectui.com before moving on.
- Theme through affectUI’s CSS variables (`--aui-*` tokens in `src/styles/affectui-theme.css`). Do not invent a second theme.

## License and git

- This repository is public. Commit **MIT** items only.
- Never commit Pro source, even if it is installed locally.
- Never commit `AFFECTUI_TOKEN` or any `aui_` key.
- If you are unsure whether an item is MIT, check https://www.affectui.com/llms.txt. Free items are marked MIT / Free. Everything else is Pro.

## Order of work

1. Finish theming first. Brand values are still placeholders in [theming.md](theming.md). That approval comes before screens.
2. Then pick components in [component-map.md](component-map.md).
3. Then build screens, one at a time, from the approved map.

## Search and install

Use the affectUI MCP to search and pull components. If MCP is not connected, use llms.txt and the shadcn CLI. See [affectui.md](affectui.md).

Named installs (`@affectui/<name>`) need `AFFECTUI_TOKEN` in `.env.local`. MIT items can also be installed by full registry address without a key.

## What not to do

- Do not add another UI library unless Esteban asks, and explain why in plain words first.
- Do not restyle an affectUI component with Tailwind classes that fight its own CSS. Tailwind v4 utilities sit in a cascade layer; affectUI styles sit outside that layer and win.
- Do not treat product drafts as approved screens. Check [component-map.md](component-map.md) and the product notes’ labels.
