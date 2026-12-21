# Strapcn

**shadcn-inspired components for Bootstrap 6.** Add two CDN tags and copy plain HTML into a static page, a PHP view or a CMS template. No Node.js or build step required.

[**Install**](https://strapcn.com/guide/installation/) · [94 components](https://strapcn.com/components/) · [43 blocks](https://strapcn.com/blocks/) · [11 templates](https://strapcn.com/guide/templates/) · [GitHub](https://github.com/strapcn/ui)

[![Strapcn admin dashboard with a monthly revenue chart, recent sales and sidebar navigation](https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/admin-hero/iris-light.webp)](https://strapcn.com/preview/admin/default/)

[**Explore the admin dashboard**](https://strapcn.com/preview/admin/default/) · [Download ZIP](https://strapcn.com/downloads/strapcn-admin-default.zip) · [Setup guide](https://strapcn.com/guide/admin/default/)

## Installation

This public beta ships browser assets. Add the Full stylesheet and script to your page’s `<head>`.

```html
<!-- Strapcn Full CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/strapcn@0.2.5/dist/strapcn.min.css" />

<!-- Strapcn Full JavaScript -->
<script defer src="https://cdn.jsdelivr.net/npm/strapcn@0.2.5/dist/strapcn.min.js"></script>
```

To install the same files locally, run `npm install --save-exact strapcn@0.2.5` and copy the assets you need from `node_modules/strapcn/dist/`. The script runs in the browser and exposes `window.strapcn`.

## Components

[![A command menu with keyboard shortcuts, a calendar, an AI prompt input and settings switches](https://raw.githubusercontent.com/strapcn/ui/main/docs/images/components-light.webp)](https://strapcn.com/components/)

Try the [command menu](https://strapcn.com/components/command/), [calendar](https://strapcn.com/components/calendar/), [AI prompt input](https://strapcn.com/components/prompt-input/) or [switches](https://strapcn.com/components/switch/). Each guide includes a live example and the HTML to copy.

## Website templates

Select a screenshot to explore the site. [Browse all templates](https://strapcn.com/guide/templates/) for setup guides and standalone ZIPs.

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/forma/">
        <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/forma-desktop-light.webp" alt="A timber house among trees">
        <br><strong>Forma</strong>
      </a><br>Architecture
    </td>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/pip-and-play/">
        <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/pip-and-play-desktop-light.webp" alt="Children at play">
        <br><strong>Pip &amp; Play</strong>
      </a><br>Play centre
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/roam/">
        <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/roam-desktop-light.webp" alt="Hiking gear from the Roam shop">
        <br><strong>Roam</strong>
      </a><br>Outdoor gear
    </td>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/oliva/">
        <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/oliva-desktop-light.webp" alt="Fresh pasta from the Oliva kitchen">
        <br><strong>Oliva</strong>
      </a><br>Restaurant
    </td>
  </tr>
</table>

## Editions

Choose one stylesheet and one deferred browser script from the same release.

| Edition    | Stylesheet                   | Script                      | Coverage                                                                               |
| ---------- | ---------------------------- | --------------------------- | -------------------------------------------------------------------------------------- |
| Full       | `strapcn.min.css`            | `strapcn.min.js`            | All components and blocks, including AI, authentication layouts and application shells |
| Components | `strapcn.components.min.css` | `strapcn.components.min.js` | All Bootstrap components, supported shadcn equivalents, and marketing blocks           |
| Lite       | `strapcn.lite.min.css`       | `strapcn.lite.min.js`       | Public-site components and utilities                                                   |

Use the [CDN guide](https://strapcn.com/guide/cdn/) for pinned snippets with SHA-384 integrity. Each pair includes its own Bootstrap foundation. For self-hosting, copy the corresponding files from `dist/`. RTL stylesheets use the suffix `.rtl.min.css`. Call `window.strapcn.init(root)` after inserting new markup.

`dist/editions.json` records the version, supported catalog items and examples, shadcn mapping, and raw, gzip and Brotli sizes. `dist/integrity.json` lists asset hashes. Full retains the existing standalone block URLs. To use marketing blocks with Lite, add `dist/blocks/marketing.css` once and `dist/blocks/team.js` for the Team carousel. The [CDN guide](https://strapcn.com/guide/cdn/#use-marketing-blocks-with-lite) links to the copyable examples.

## Build

In a source checkout, run `bun run build:assets` from the repository root. `bun run pack` builds and verifies a local npm tarball by installing it into a clean consumer. The package is MIT licensed. See `THIRD_PARTY_NOTICES.md` for bundled dependencies.
