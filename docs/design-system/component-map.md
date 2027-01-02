# Component map

What each part of the first draft is made of. The look is a proposal until Esteban approves it. Only affectUI's MIT items are in this public repo. No Pro component has been needed so far.

| Part | affectUI components | Our own |
|---|---|---|
| Every page | Button, Icon button, Avatar, Dropdown menu, Skeleton | `Page`, navigation, undo notice, `Tip` (on Popover) |
| A plan of actions | Checkbox, Dropdown menu, Text field | `ActionList` with musts, minutes, drag and swipe |
| The light behind a Result | none | `Lit`, `Atmosphere` |
| Calendar, day and week | Date picker, Time picker, Select | `TimeGrid`, `DayRibbon`: affectUI has no free calendar you can drag in |
| Result, Capture, Search, closing the day | Dialog, which becomes a bottom sheet on phones | Screens in `src/screens/` |
| Settings | Switch, Segmented control, Select, Text field | |
| AI waiting states | Thinking loader | |
