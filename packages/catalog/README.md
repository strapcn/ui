# strapcn catalog

Each component or block has one authoring directory. The compiler and docs generator both read its `manifest.json` through `catalog.mjs`.

```text
components/data-table/
  manifest.json
  styles.scss
  behavior.js
  page.mdx
  README.md
  examples/
    filter-and-sort.html
```

## Add a feature

Create a folder under `components/` or `blocks/`. Match the manifest name and type to the folder. Supply at least one HTML example. The docs generator creates the item page, overview link, preview and download entry. Include `page.mdx` to provide a custom guide. Supply `overview.summary` only when the index needs a shorter description.

```json
{
  "name": "notice",
  "type": "component",
  "title": "Notice",
  "description": "A short notice with an optional action.",
  "categories": ["feedback"],
  "runtime": {
    "edition": "lite",
    "requires": ["components/button"],
    "styles": ["styles.scss"],
    "behavior": [{ "file": "behavior.js", "export": "mountNotice", "selector": "[data-notice]" }]
  },
  "examples": [{ "id": "basic", "title": "Basic", "html": "examples/basic.html" }]
}
```

Choose the smallest supported edition. Lite covers websites and landing pages. Components adds all Bootstrap plugins, the supported shadcn equivalents and the marketing blocks. Full adds application layouts, authentication blocks and AI features. Dependencies use qualified catalog IDs such as `components/navbar` and `blocks/navbar`. Give an example its own `requires` if its composition needs a larger edition. Pure markup features can use `runtime.edition` alone or reuse another feature through `requires`.

## Styles and behavior

A local SCSS file exposes `@mixin base`. It runs in the components phase at order 500 by default. Use a descriptor such as `{ "file": "styles.scss", "emit": [{ "phase": "states", "order": 250, "mixins": ["editable"] }] }` for rules that need a particular position. The compiler loads selected modules and emits their mixins in cascade order. The phases are foundation, controls, states, overlays, components, details and overrides. Put a genuinely shared style in `shared/styles/` and reference its key from `shared/styles.json`. `runtime.bootstrap` selects upstream Sass for Lite. `runtime.focus` and `runtime.selection` extend the shared control selectors for their edition.

A behavior with `export` and `selector` mounts the named function on each matching element. Omit the selector for a root initializer. A behavior with `global` and `selector` exposes a default-exported class through `window.strapcn` and mounts it using `getOrCreateInstance`. Make repeated `strapcn.init(root)` calls safe. `runtime.plugins` selects Bootstrap constructors by name and can supply a mount selector. Example-specific JavaScript stays alongside its HTML.

Marketing blocks can set `runtime.liteCopy` when their component dependencies are all in Lite. Their shared styles and icons are exported as `dist/blocks/marketing.css`. When an example needs its block’s JavaScript, set `liteScript: true` on that example and declare a named root initializer in `runtime.behavior`. The docs expose the built assets in the example’s code tabs.

Blocks can declare local CSS and a default-exported root initializer under `runtime.family`. Variants reuse a named family in `shared/blocks/`. Login and signup share one layout stylesheet. `runtime.legacyAssets` also emits the existing standalone block URLs. `examples[].preview.legacyPath` preserves flat preview URLs for older blocks.

## Source badges

The docs show a Bootstrap badge for components that select Bootstrap Sass or a Bootstrap plugin. Set `meta.bootstrap: true` for a direct Bootstrap counterpart whose styles are already available through the base styles or a larger edition. Set `runtime.shadcn` to the shadcn/ui counterpart's slug to show the shadcn badge.

## Size an example preview

By default, an example iframe follows its content height. In a component's `page.mdx`, use `minHeight` to reserve space for a short expansion, such as a disclosure or a toast. Measure the open state in pixels, including the preview padding.

```mdx
<Example name="collapsible" id="reference" minHeight={280} />
<Example name="accordion" id="basic" minHeight={{ wide: 288, narrow: 392 }} />
```

Use separate values when text wraps. The narrow value applies when the preview is less than 28rem wide. For trees and stacked messages, reserve space for the first interaction and let the iframe grow as more content opens.

Use `preview.height` in the manifest for a fixed viewport. Remove it before setting `minHeight` so the preview can report changes in content height.

## Develop and verify

Run `bun run dev --host 127.0.0.1 --port 4387` from the workspace root. Changes to feature code, manifests and examples regenerate assets and previews. CSS and JS that belong to an individual example can be declared via `examples[].css` or `examples[].js`.

Run `bun run verify` to build the production docs, check tier membership, load the examples in a browser and install the release tarball into a clean consumer. `dist/editions.json` records support per item and example. Release and archive commands are in the [workspace README](../../README.md).
