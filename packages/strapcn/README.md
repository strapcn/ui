# strapcn

Bootstrap 6 and shadcn-inspired components and blocks for plain HTML, CMS and server-rendered sites.

## Installation

This public beta ships browser assets. For a plain HTML page, add the following tags to the head.

```html
<!-- strapcn Full CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/strapcn@0.2.1/dist/strapcn.min.css" />

<!-- strapcn Full JavaScript -->
<script defer src="https://cdn.jsdelivr.net/npm/strapcn@0.2.1/dist/strapcn.min.js"></script>
```

To install the same files locally, run `npm install --save-exact strapcn@0.2.1` and copy the assets you need from `node_modules/strapcn/dist/`. The script runs in the browser and exposes `window.strapcn`.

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
