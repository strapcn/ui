---
title: Coming from shadcn/ui
description: Map shadcn/ui ideas onto Bootstrap 6 primitives and strapcn components.
---

strapcn is inspired by shadcn/ui, but it is not a React compatibility layer. The components are plain HTML, CSS and optional vanilla JavaScript on top of Bootstrap 6.

Start with the browser primitive. A dialog is a `<dialog>`, a disclosure is `<details>`, a menu is a list of buttons and a table is a table. Bootstrap supplies the behavior; strapcn supplies the tokens, styles and a few adapters.

## Component map

| shadcn/ui    | strapcn                                   |
| ------------ | ----------------------------------------- |
| Accordion    | [Accordion](/components/accordion/)       |
| Alert        | [Alert](/components/alert/)               |
| Alert dialog | [Alert dialog](/components/alert-dialog/) |
| Avatar       | [Avatar](/components/avatar/)             |
| Badge        | [Badge](/components/badge/)               |
| Breadcrumb   | [Breadcrumb](/components/breadcrumb/)     |
| Button       | [Button](/components/button/)             |
| Calendar     | [Calendar](/components/calendar/)         |
| Card         | [Card](/components/card/)                 |
| Carousel     | [Carousel](/components/carousel/)         |
| Checkbox     | [Checkbox](/components/checkbox/)         |
| Combobox     | [Combobox](/components/combobox/)         |
| Command      | [Command](/components/command/)           |
| Context menu | [Context menu](/components/context-menu/) |
| Data table   | [Data table](/components/data-table/)     |
| Date picker  | [Datepicker](/components/datepicker/)     |
| Dialog       | [Dialog](/components/dialog/)             |
| Drawer       | [Drawer](/components/drawer/)             |
| Dropdown     | [Menu](/components/menu/)                 |
| Input        | [Form control](/components/input/)        |
| Label        | [Label](/components/label/)               |
| Pagination   | [Pagination](/components/pagination/)     |
| Popover      | [Popover](/components/popover/)           |
| Progress     | [Progress](/components/progress/)         |
| Radio group  | [Radio](/components/radio/)               |
| Select       | [Select](/components/select/)             |
| Separator    | [Separator](/components/separator/)       |
| Sheet        | [Sheet](/components/sheet/)               |
| Skeleton     | [Skeleton](/components/skeleton/)         |
| Sonner       | [Sonner](/components/sonner/)             |
| Switch       | [Switch](/components/switch/)             |
| Table        | [Table](/components/table/)               |
| Tabs         | [Tab](/components/tab/)                   |
| Toast        | [Toasts](/components/toasts/)             |
| Toggle       | [Toggle](/components/toggle/)             |
| Tooltip      | [Tooltip](/components/tooltip/)           |

## Patterns

- **No provider.** There is no context provider or theme wrapper. Set `data-bs-theme` and use theme classes.
- **No props.** Copy the markup and change the classes. State lives in the native element (`open`, `checked`, `aria-expanded`, `aria-current`).
- **Compose first.** A data table is a `.table` with a filter, sort buttons and a status region. A sheet is the Drawer.
- **Adapters are small.** Select, Combobox, Datepicker, Command, context menu, hover card and message scroller add a focused behavior without creating a framework.
- **Blocks are pages.** Sidebar, authentication and marketing blocks are complete layouts you can copy into a page.

## Where to start

1. Read [Installation](/guide/installation/) and add the base CSS and JavaScript.
2. Pick a component and copy an example.
3. Use [Theming](/guide/theming/) to set the palette and color mode.
4. Reach for a block when you need a complete page shell.

The [full bundle](/guide/cdn/#self-hosting) contains every component, block and example if you prefer to browse locally.
