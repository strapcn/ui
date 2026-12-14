---
title: Introduction
description: Build a dashboard in one HTML file by hand or with an AI agent, or use strapcn for a Bootstrap 6 website.
---

strapcn gives **Bootstrap 6** a shadcn-inspired look with plain HTML, CSS and vanilla JavaScript. You can use it without React, npm or a build step.

## One-file dashboard

[Try the launch dashboard](/previews/launch-dashboard.html) or <a href="/previews/launch-dashboard.html" download="launch-dashboard.html">download the HTML</a> and open it in your browser. Add a task, tick it off and save a note. Reload the page to see your progress. The page loads its styles and components from the CDN, so you’ll need an internet connection.

To build your own, put the [Components tags](/guide/cdn/#components) in the document head. Combine [cards](/components/card/), [checkboxes](/components/checkbox/) and a [progress bar](/components/progress/). A few lines of JavaScript update the totals and save your changes in the browser.

Or copy this prompt into your AI agent and change the tasks to suit your project.

```text
Build a launch dashboard in one HTML file using strapcn.
Read https://strapcn.com/llms.txt and use the matching
Components CSS and JS links. Do not install packages.
Show tasks left, a checklist, a progress bar and notes.
Save changes in localStorage. Make it work on phones.
Return the complete HTML so I can open it in a browser.
```

## Bootstrap websites

For a new site, use strapcn in place of the standard Bootstrap files. [Components](/guide/cdn/#components) includes the full Bootstrap 6 stack. Keep the grid, responsive utilities, navigation and forms, and add a [command menu](/components/command/), [calendar](/components/calendar/) or [data table](/components/data-table/).

For example, use the grid and a [pricing block](/blocks/pricing/) on a product site, then add a searchable data table to the customer area. The same markup works in plain HTML, Laravel Blade and WordPress themes.

Choose [Full](/guide/cdn/#full) for every block and AI element, or [Lite](/guide/cdn/#lite) for a smaller set of website components. Use one matching CSS and JavaScript pair. On an existing site, try the change on one page first and check any markup or plugins that depend on an older Bootstrap version.

## Release status

strapcn is in beta. Every v0.x release is a beta release; v1.0 will be the first production release.

## How it works

1. Add the strapcn CSS and JavaScript from the [installation guide](/guide/installation/).
2. Copy the component or block HTML into your page.
3. Adjust the markup and styles to fit your project.

You can [use the CDN or host the files yourself](/guide/cdn/). Both options work in plain HTML without npm.

## What is included

- 94 components, including 27 AI element patterns
- 43 blocks for navigation, authentication and marketing
- 655 examples across components and blocks
- A standalone [Default admin template](/guide/admin/default/) with 26 pages, including dashboards, data tables, chats and settings
- [Forma](/guide/website/forma/) for studios and [Pip & Play](/guide/website/pip-and-play/) for play centres, both built with strapcn Lite

Browse the [component catalog](/components/) and [block catalog](/blocks/).

## Contribute on GitHub

If you use strapcn, [star the repository](https://github.com/strapcn/ui) to find it again. To report a problem, use **Report issue** beside the page title. It includes the page URL. Add the example name, your browser, and the steps to reproduce the problem.

For a fix, a new example, or a docs correction, follow the [contributing guide](https://github.com/strapcn/ui/blob/main/CONTRIBUTING.md) and [open a pull request](https://github.com/strapcn/ui/compare) from your branch.
