# affectUI

affectUI is the base of the RPM-Revamp design system. It is a React 19 library of components, screens, blocks, illustrations, and motion effects. Each item is one `.tsx` file with its styles inside. You install it with the shadcn CLI or copy it by hand. Previews on the site run the same source you install.

This page is the setup guide for this repo. Follow it instead of guessing.

## Links

| What | Address |
|---|---|
| Site | https://www.affectui.com |
| Docs | https://www.affectui.com/docs |
| Installation | https://www.affectui.com/docs/installation |
| Theming | https://www.affectui.com/docs/theming |
| Using with AI / MCP | https://www.affectui.com/docs/ai |
| Accessibility | https://www.affectui.com/docs/accessibility |
| Catalog index for agents | https://www.affectui.com/llms.txt |
| Full docs in one file | https://www.affectui.com/llms-full.txt |
| MCP server | https://www.affectui.com/api/mcp |
| Pricing | https://www.affectui.com/pricing |
| License | https://www.affectui.com/license |
| Create a Pro key | https://www.affectui.com/account/downloads |

## License split (checked January 1, 2027)

The catalog is mixed. Counted item by item in [llms.txt](https://www.affectui.com/llms.txt):

| | Count | License |
|---|---|---|
| Free items | **75** | MIT, open source |
| Pro items | **270** | affectUI Pro |
| Whole catalog | **345** | |

That matches the llms.txt header and the homepage: 75 items are free and open source (MIT); the other 270 are Pro.

Some other pages are out of date or count a smaller slice:

- The pricing page still says “77 items are free forever.”
- The introduction docs say Pro components are “159 today.” That figure is Pro **components**, not the whole catalog of screens, blocks, illustrations, and motion.

**This public repo may only contain MIT items.** Never commit Pro source. Pro previews and docs are public; the source is not. Esteban installs Pro items on his own machine with his key. Do not paste Pro source into chat, docs, or git.

The MIT items today are:

- Components: Avatar, Badge, Breadcrumb, Button, Card, Change Summary, Checkbox, Code Block, Color Picker, Comment Thread, Context Menu, Date Picker, Decision Inbox, Dialog, Dropdown Menu, Email Draft, Empty State, Filter Menu, Form Field, Hover Card, Icon Button, Kbd, Message Actions, Notification Stack, Number Input, OTP Input, Pagination, Popover, Profile Menu, Progress Tracker, Rating, Reaction Bar, Resizable, Scroll Area, Segmented Control, Select, Separator, Skeleton, Smart Recommendation, Spinner, Switch, Tag Input, Text Area, Text Field, Thinking Loader, Time Picker, Tips Panel, Toggle Group, Tool Call Card, Tooltip, Tree View
- Blocks: Logo Marquee, Testimonial Wall
- Illustrations: Agent Team, Cover Flow, DACH Region, Empty Calendar, Enrichment Orbit, Frost Cloud, Ghosted Chat, Glow Cloud, Integration Beam, Integration Grid, Layer Stack, Lead Sourcing, Logo Cluster, Model Orbit, Model Wheel, Side Folder, Tab Overload, Team Invite
- Motion: Grid Background, Number Ticker, Shimmer Loader, Text Reveal

If an item is not on that list, treat it as Pro until llms.txt says it is Free.

## How the library is organized

Four parts: **Components**, **Blocks**, **Illustrations**, and **Motion**. Categories from the live catalog:

**Components:** Chat, Agents, Cards, Text, Data display, Navigation, Buttons, Inputs, Feedback

**Screens:** App screens (all Pro)

**Blocks:** Feature sections, Sidebars, Agents, Integrations, Productivity, Billing, Analytics, Social proof, Pricing

**Illustrations:** Product scenes, Card illustrations, Maps

**Motion:** Backgrounds, Transitions, Text, Numbers, Loaders, Hover

Some component pages offer two looks: the default file (`button`) and a Clean style (`button-clean`). This repo installed the default registry names.

## What is already in this repo

The Next.js app lives at the **repo root**, next to the course and product docs. That keeps `npm install && npm run dev`, `components.json`, and Claude Code’s project files in one place. Next.js routes live in `src/app/`, so they do not collide with folders such as `course/` and `product/`.

Already installed, all MIT:

- Button, Card, Badge, Thinking Loader, Checkbox, Dialog, Dropdown Menu, Icon Button, Segmented Control, Text Area, Text Field, Toggle Group
- Avatar, Date Picker, Kbd, Popover, Select, Skeleton, Switch, Time Picker, Tooltip (added for the first draft)
- The affectUI theme file at `src/styles/affectui-theme.css` (set to the RPM colors)

When used, Thinking Loader reads the clock, so on Next.js 16 it sits inside a `Suspense` boundary. That is a Next.js requirement, not a change to the component.

## Setup on Esteban’s Mac

Do these steps in the repo folder.

### 1. Install and run the app

```bash
npm install
npm run dev
```

Open http://localhost:3000. You should see the first visit, or Today if you've been there before. If another app already uses 3000, run `npm run dev -- -p 3210` and open http://localhost:3210.

### 2. Add the Pro key (needed for Pro source, and for short install names)

1. Sign in at affectUI and open Account → Downloads.
2. Create a personal access key. It starts with `aui_`.
3. Copy `.env.example` to `.env.local`.
4. Set `AFFECTUI_TOKEN=aui_…` in `.env.local`.
5. Never commit `.env.local`. `.env*` is gitignored, except `.env.example`.

The shadcn CLI reads `.env.local`. Once `components.json` sends `Authorization: Bearer ${AFFECTUI_TOKEN}`, the CLI refuses named installs (`@affectui/button`) until that variable is set, even for MIT items. Without a key, MIT items can still be installed by full address:

```bash
npx shadcn@latest add https://www.affectui.com/r/button.json
```

With the key in `.env.local`:

```bash
npx shadcn@latest add @affectui/button
npx shadcn@latest add @affectui/<name>
```

Pro items without a valid key return 401. That is expected.

### 3. MCP for Claude Code

**Use the project file.** This repo already has `.mcp.json` at the root. It connects `https://www.affectui.com/api/mcp` and sends `Authorization: Bearer ${AFFECTUI_TOKEN}`. The key is never written in the file.

Claude Code expands `${AFFECTUI_TOKEN}` from the environment of the Claude Code process. `.env.local` is for Next.js and the shadcn CLI; Claude Code does not always load it. Before starting Claude Code, export the same key in that terminal:

```bash
export AFFECTUI_TOKEN=aui_YOURKEY
```

Or add that export to `~/.zshrc`, then open a new terminal.

Then, from the repo folder:

```bash
CLAUDE_CONFIG_DIR=~/.claude-work claude
```

Approve the project MCP server when asked. Type `/mcp` and confirm `affectui` is connected.

**The user-scope command is optional.** Use it only if you want affectUI in every project, not just this repo:

```bash
CLAUDE_CONFIG_DIR=~/.claude-work claude mcp add --scope user --transport http affectui https://www.affectui.com/api/mcp --header "Authorization: Bearer aui_YOURKEY"
```

If both are set, you can get two copies of the same server. Prefer the project `.mcp.json` for RPM-Revamp, and skip the user-scope command unless you need affectUI outside this repo.

Without a key, MCP can still search the catalog, read docs, and fetch MIT source. Pro source needs the key.

MCP tools: `search_components`, `list_components`, `get_component`, `get_source`.

If MCP is unavailable, point the assistant at https://www.affectui.com/llms.txt.

## How to verify it works

1. `npm run dev` shows the onboarding, built from affectUI components.
2. `npx shadcn@latest add @affectui/empty-state` succeeds after `AFFECTUI_TOKEN` is in `.env.local` (Empty State is MIT).
3. `npx shadcn@latest add @affectui/calendar` fails without a valid key (Calendar is Pro). Do not commit Calendar even after a local install.
4. In Claude Code, `/mcp` shows `affectui` connected, and a search such as “empty state” returns affectUI items.

## Related pages in this folder

- [rules.md](rules.md) — how to build with affectUI
- [theming.md](theming.md) — theme tokens and life colors
- [component-map.md](component-map.md) — draft map of RPM areas to components
