---
title: Changelog
description: Release dates, changes and downloads for Strapcn.
editUrl: https://github.com/strapcn/ui/edit/main/CHANGELOG.md
lastUpdated: false
tableOfContents:
  maxHeadingLevel: 2
---

<!-- Generated from CHANGELOG.md. Edit the root changelog and run bun run changelog:sync. -->

All 0.x versions of Strapcn are beta releases.

## 0.2.7

2026-12-31 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.7)

### Fixed

- Avatar, Aspect Ratio, Attachment and Sidebar examples now show their images offline in the full ZIP, including full-size attachment previews.

## 0.2.6

2026-12-30 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.6)

### Added

- Explore payments with filtering, paging, selection, column toggles and row actions in the [Data Table guide](https://strapcn.com/components/data-table/#row-selection-and-pagination).
- Try a delivery-time picker, a drawer with two snap points, nested resizable panes, a compact popover form and a right-to-left scrolling list.
- Try a Persian calendar with keyboard navigation, read quarterly visitor counts without JavaScript, build a daily traffic chart in stages, paste over a prefilled verification code, and explore custom spinners and markers with icons.
- Try Arabic payments, a three-month traffic chart, a rounded drawer, conditional questionnaires and payment forms in both reading directions.

### Changed

- Replay 14 AI examples, watch code arrive block by block, try approval decisions and choose where to resume a conversation. Copy replies, rate responses and select attachments in the message examples.
- Pick dates from typed phrases or a calendar, adjust both ends of a budget range and try grouped input menus, copy actions and a growing message field.
- Try inset drawers, draggable scrollbars, an icon rail for collapsed sidebars, corner notifications and a right-to-left slider. Explore nested menus, shortcuts and grouped choices with a keyboard.
- Match sheet, drawer, menu and popover transitions to their shadcn examples. Replay now shows each active step immediately, streams replies by word and reveals terminal output one line at a time. It respects reduced motion.

### Fixed

- Form examples now keep values, validation, counts and translated labels in sync after changes and resets, even for controls added later and forms that stop reset events from bubbling. Message forms reject empty submissions and show full model names.
- Keep buttons legible while pressed, show one focus ring on verification codes, and prevent checkbox tables, navigation, labels and animated traces from collapsing or overflowing in narrow layouts.
- Restore sidebar focus after resizing, dismiss hovered guide previews with Escape, keep nested dividers independent and copy working attachment links.
- Keep stacked inputs wide enough to type in and prevent dropdown arrows from covering right-to-left values.
- Prevent carousels from skipping a card after reversing direction and preserve code wrapping when Geist Mono is unavailable.
- Move the nearest slider thumb on track clicks, keep long choices readable and let nested dividers reset independently. Restore saved chat positions and show complete list markers in replies.
- Leave room at the edges of short windows, keep focused menu items visible and anchor context menus to the pointer in both reading directions. Restore missing groups and separators in complex menus. Respect canceled context menu dismissals on Escape, Tab and outside clicks.
- Wrap radio selections at both ends in WebKit and make the Right arrow increase vertical sliders in Firefox.
- Start typing in the responsive profile editor as soon as it opens. The first keystroke replaces the sample email, and the animation no longer reselects your edits.
- Use the bundled stylesheet when opening downloaded component and block examples offline with JavaScript disabled.
- Keep seconds and AM/PM visible in Firefox, match native menu colors to the system theme and align the date, time and file controls.

## 0.2.5

2026-12-21 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.5)

### Changed

- Edit the launch dashboard prompt in the [introduction guide](https://strapcn.com/guide/introduction/#one-file-dashboard), then copy it into your AI chat or reset it to the original wording.
- Preview the admin dashboard, components and website templates directly in the GitHub and npm READMEs.
- The homepage heading now reads “Strapcn UI for Bootstrap 6.” The page title and description highlight components and templates. Other page titles end with just the brand name, now spelled Strapcn.

## 0.2.4

2026-12-16 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.4)

### Added

- Try a launch dashboard in one HTML file, copy a prompt for an AI agent and learn which strapcn edition to use for a Bootstrap website.

### Fixed

- Requests to `/sitemap.xml` now return a permanent (301) redirect to [the sitemap index](https://strapcn.com/sitemap-index.xml).

## 0.2.3

2026-12-14 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.3)

### Added

- The Drawer guide shows four nested panels with focus return. Carousel adds a vertical example, and Chart shows four annotated tooltip layouts.
- Nightly previews provide the latest examples, matching install links and a downloadable ZIP after each push to main.
- Contributors can run `bun run build:nightly` and `bun run verify:nightly` to preview and test changes without creating a release.

### Changed

- All 26 admin pages include complete HTML in the demo and standalone ZIP. When served over HTTP or HTTPS, page changes keep the header, sidebar and saved appearance in place. Direct links work without JavaScript, and existing hash bookmarks still work with JavaScript enabled.
- The calendar example now collects separate start and end times with seconds. The week-number example opens in January with Sunday-first weeks numbered from 01.
- The Collapsible guide now includes Bootstrap Collapse alongside native disclosures. Existing guide links redirect to Collapsible, and the Collapse JavaScript API remains available.
- Installation now follows the website templates on the homepage in place of the theme designer preview. Each CDN tag fits on one line in the full-width code panel, with setup links below.
- The version menu links the published site and nightly preview. A new [nightly guide](https://strapcn.com/guide/nightly/) explains how to test changes, and nightly pages now point search engines to the matching pages on strapcn.com.
- Edition badges now show which strapcn editions include each component or block. The GitHub actions below page titles are now **Report issue** and **View**.
- The sitemap now includes all 11 website template homepages. Template subpages, admin demos and previews remain excluded from indexing.

### Removed

- **Breaking** for docs hosted on Cloudflare Pages. The repository no longer ships Wrangler settings, redirects or headers for Pages. Supply your own hosting rules or follow the [Docker Compose guide](https://github.com/strapcn/ui/blob/v0.2.3/docs/self-hosting.md).

### Fixed

- Context menus stay closed on primary clicks and quick taps. Right-click, keyboard shortcuts and touch long-press still open them.
- Sample navigation, dropdown and submenu links keep you in the example. Sidebar selections still work with browser history.
- Compact examples such as Collapsible and Accordion reserve room to expand, even when a fallback font wraps text onto another line. Larger previews can still grow to fit their content.

## 0.2.2

2026-12-14 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.2)

### Added

- Maintainers can rehearse a release and publish it with one command that checks npm, jsDelivr, GitHub and the deployed site.
- The homepage now gives search engines structured data about strapcn, including its MIT license, free access and source repository.

### Changed

- The sitemap now excludes demos and previews while keeping template guides. Website and admin demos also ask search engines to skip indexing them.

## 0.2.1

2026-12-13 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.1)

### Added

- The changelog groups changes by type and supplies the full list of changes for each GitHub release.

### Changed

- The homepage and installation guides now label the CSS and JavaScript files separately. Copied snippets keep the HTML comments and a blank line between the tags.

### Fixed

- Self-hosted documentation builds now try the published site when GitHub cannot serve a previous release ZIP. The download must still match its recorded SHA-256 checksum.

## 0.2.0

2026-12-13 · [GitHub release](https://github.com/strapcn/ui/releases/tag/v0.2.0)

### Added

- Install strapcn from npm or load Full, Components or Lite from a versioned jsDelivr URL.
- Open 652 runnable examples in the full download or copy their original markup.
- Browse ten website templates with individual blog indexes and articles, plus an admin dashboard. Each download includes local assets for offline use.
- Preview templates in the theme designer and compare light and dark layouts.

## 0.1.0

2026-12-12 · First public snapshot · [Download ZIP](https://strapcn.com/downloads/strapcn-0.1.0.zip)

### Added

- 95 components, including 27 AI element patterns.
- 43 blocks for navigation, authentication and marketing.
- 558 copyable examples across components and blocks.
- CDN installation with integrity checks for CSS and JavaScript.
- Light, dark and right-to-left layouts.
- A full download with every component, block, example and license.
