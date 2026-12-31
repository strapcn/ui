# Strapcn

**shadcn-inspired components for Bootstrap 6.** Add two CDN tags and copy plain HTML into a static page, a PHP view or a CMS template. No Node.js or build step required.

[**Quick start**](#quick-start) · [94 components](https://strapcn.com/components/) · [43 blocks](https://strapcn.com/blocks/) · [11 templates](https://strapcn.com/guide/templates/) · [npm](https://www.npmjs.com/package/strapcn)

<a href="https://strapcn.com/preview/admin/default/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/admin-hero/iris-dark.webp">
    <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/admin-hero/iris-light.webp" alt="Strapcn admin dashboard with a monthly revenue chart, recent sales and sidebar navigation" width="100%">
  </picture>
</a>

[**Explore the admin dashboard**](https://strapcn.com/preview/admin/default/) · [Download ZIP](https://strapcn.com/downloads/strapcn-admin-default.zip) · [Source and demo notes](examples/admin/default/README.md)

Open `index.html` from the extracted ZIP to explore 26 pages, including data tables, chats, sign-in screens and theme settings.

## Quick start

Add the Full stylesheet and script to your page’s `<head>`. The bundle includes Bootstrap 6. Paste a [button](https://strapcn.com/components/button/) or [card](https://strapcn.com/components/card/) directly into the page without a wrapper class.

```html
<!-- Strapcn Full CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/strapcn@0.2.7/dist/strapcn.min.css" />

<!-- Strapcn Full JavaScript -->
<script defer src="https://cdn.jsdelivr.net/npm/strapcn@0.2.7/dist/strapcn.min.js"></script>
```

Try the [one-file launch dashboard](https://strapcn.com/previews/launch-dashboard.html) or [adapt the prompt](https://strapcn.com/guide/introduction/#one-file-dashboard) to build your own.

For a local install, run `npm install --save-exact strapcn@0.2.7` and copy the files from `node_modules/strapcn/dist/`. See the [CDN and self-hosting guide](https://strapcn.com/guide/cdn/) for integrity hashes and other editions.

> **Beta** · All v0.x releases are beta releases. The first production release will be v1.0.

## Components

<a href="https://strapcn.com/components/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/strapcn/ui/main/docs/images/components-dark.webp">
    <img src="https://raw.githubusercontent.com/strapcn/ui/main/docs/images/components-light.webp" alt="A command menu with keyboard shortcuts, a calendar, an AI prompt input and settings switches" width="100%">
  </picture>
</a>

Try the [command menu](https://strapcn.com/components/command/), [calendar](https://strapcn.com/components/calendar/), [AI prompt input](https://strapcn.com/components/prompt-input/) or [switches](https://strapcn.com/components/switch/). Each guide includes a live example and the HTML to copy.

## Website templates

Select a screenshot to explore the site. [Browse all templates](https://strapcn.com/guide/templates/) for setup guides and standalone ZIPs.

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/forma/">
        <picture>
          <source media="(max-width: 540px)" srcset="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/forma-phone-light.webp">
          <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/forma-desktop-light.webp" alt="A timber house among trees">
        </picture>
        <br><strong>Forma</strong>
      </a><br>Architecture
    </td>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/pip-and-play/">
        <picture>
          <source media="(max-width: 540px)" srcset="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/pip-and-play-phone-light.webp">
          <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/pip-and-play-desktop-light.webp" alt="Children at play">
        </picture>
        <br><strong>Pip &amp; Play</strong>
      </a><br>Play centre
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/roam/">
        <picture>
          <source media="(max-width: 540px)" srcset="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/roam-phone-light.webp">
          <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/roam-desktop-light.webp" alt="Hiking gear from the Roam shop">
        </picture>
        <br><strong>Roam</strong>
      </a><br>Outdoor gear
    </td>
    <td width="50%" align="center">
      <a href="https://strapcn.com/preview/website/oliva/">
        <picture>
          <source media="(max-width: 540px)" srcset="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/oliva-phone-light.webp">
          <img src="https://raw.githubusercontent.com/strapcn/ui/main/apps/docs/src/assets/oliva-desktop-light.webp" alt="Fresh pasta from the Oliva kitchen">
        </picture>
        <br><strong>Oliva</strong>
      </a><br>Restaurant
    </td>
  </tr>
</table>

Download [Forma](https://strapcn.com/downloads/strapcn-website-forma.zip) or [Pip & Play](https://strapcn.com/downloads/strapcn-website-pip-and-play.zip), extract the ZIP and open `index.html`. Each website includes Strapcn Lite, local fonts, sample content and a blog.

<details>
<summary>Source and features for all 10 website templates</summary>

| Template                                              | Example features                                  | Blog                                       |
| ----------------------------------------------------- | ------------------------------------------------- | ------------------------------------------ |
| [Forma](examples/website/forma/README.md)             | Architecture portfolio and project filters        | Studio journal                             |
| [Pip & Play](examples/website/pip-and-play/README.md) | Play centre, classes and parties                  | Activities by age                          |
| [Mira Sen](examples/website/mira/README.md)           | Interactive portfolio, résumé and hiring inbox    | Searchable design journal                  |
| [Relay](examples/website/relay/README.md)             | Event studio, plan calculator and inbox           | Searchable guides with JSON exercises      |
| [Oliva](examples/website/oliva/README.md)             | Restaurant menus, private dining and reservations | Printable recipes with adjustable portions |
| [Roam](examples/website/roam/README.md)               | Gear comparisons, saved kits and direct orders    | Field tests and downloadable checklists    |
| [Fern](examples/website/fern/README.md)               | Garden services, briefs and visit scheduling      | Garden transformations and seasonal notes  |
| [Pressroom](examples/website/pressroom/README.md)     | Design courses, lessons and enrolment service     | Printable workbook                         |
| [Hearth](examples/website/hearth/README.md)           | Property search, comparisons and viewing requests | Mapped neighbourhood walks                 |
| [Common Room](examples/website/common/README.md)      | Book loans, events, volunteering and pledges      | Noticeboard and project accounts           |

Most forms prepare email drafts. Mira Sen, Relay, Oliva, Roam, Fern, Hearth, Pressroom and Common Room also include optional Node.js and SQLite services. See each template’s README for setup. After building the docs, run `node scripts/preview-pressroom.mjs` to preview the class request service locally on port 4387.

</details>

## Editions and downloads

Use one matching CSS and JavaScript pair from the same release.

- **Full** (`strapcn.min.*`) includes all components and blocks, including AI elements and application layouts.
- **Components** (`strapcn.components.min.*`) includes Bootstrap components, shadcn-inspired components and marketing blocks.
- **Lite** (`strapcn.lite.min.*`) covers public websites. To add marketing blocks, copy the [optional styles and scripts](https://strapcn.com/guide/cdn/#use-marketing-blocks-with-lite).

`dist/editions.json` lists the minimum edition for each example and the compressed sizes of each pair. The [full ZIP](https://strapcn.com/guide/installation/#full-bundle) includes ready-to-open pages in `pages/` and copyable fragments in `examples/`. Both use relative paths to bundled images in `assets/images/`. The pages and all template ZIPs use jsDelivr when served and bundled assets when opened directly.

For AI tools, see [llms.txt](https://strapcn.com/llms.txt) and [llms-full.txt](https://strapcn.com/llms-full.txt).

## Repository layout

```text
apps/docs                       Astro + Starlight documentation and download generation
examples/admin/default          Standalone Bootstrap admin template and demo data
examples/website                Multi-page website templates and their standalone assets
packages/catalog                Component and block manifests, examples, styles and behaviors
packages/strapcn                Package source and built assets
```

## Development

```bash
bun install
bun run dev
```

Edit a feature in `packages/catalog/components/` or `packages/catalog/blocks/`. The dev server watches the catalog, shared runtimes and build sources. Pass a separate port with `bun run dev --host 127.0.0.1 --port 4387`. See [Contributing](CONTRIBUTING.md) for the component workflow and checks.

```bash
bun run build:assets   # CSS, JS, RTL, SRI and block assets
bun run build:nightly  # current docs, previews, assets and a temporary ZIP
bun run build          # strict release build with immutable version checks
bun run preview        # serve the built docs
bun run format
bun run format:check
bun run verify:nightly # full checks for development and pull requests
bun run verify         # full checks for a release
```

Install Chromium once with `bunx playwright install chromium` to run the edition browser checks. A local Chrome or Edge installation can also be selected with `STRAPCN_BROWSER_CHANNEL=chrome` or `msedge`.

Run `node scripts/capture-readme-previews.mjs` after `bun run build:assets` to refresh the component screenshots in both READMEs.

To add another website, put its files in a new `examples/website/<slug>/` directory and register its renderer and preview details in [templates.mjs](apps/docs/build/templates.mjs). Add a matching guide under `apps/docs/src/content/docs/guide/website/`. Run `bun run build:nightly` and `node scripts/capture-website-previews.mjs` to refresh the gallery images. The template list drives the hosted pages, previews, ZIP files and navigation.

## Hosting the docs

See [Self-host the docs](docs/self-hosting.md) for Docker Compose, Dokploy, and optional Bunny cache setup.

## Publishing

Record user-facing changes in the [changelog](https://github.com/strapcn/ui/blob/main/CHANGELOG.md) under `Unreleased`. Follow the [release process](https://github.com/strapcn/ui/blob/main/AGENTS.md#releasing-strapcn) for npm, jsDelivr and Dokploy.

Set `strapcn.site.repository` in the root `package.json` to the public GitHub repository URL to enable source links and restore published release downloads. Set the npm repository and issue URLs in `packages/strapcn/package.json` before publishing the package.

From the repository root, run `bun run release:pack`. npm's prepack hook builds all editions and verifies the dist inventory. The release command installs the resulting tarball in an isolated consumer, checks its files against the build, and writes a SHA-512 receipt in `.cache/release/`. To publish that verified tarball with the `next` tag, run `bun run release:publish`.

After bumping the version, run `bun run release:record` to move the pending changes into the new release, build the download and pin its SHA-256 in `releases/history.json`. Use the complete contents of `.cache/release/strapcn-<version>.md` as the GitHub release notes. Attach the exact `apps/docs/public/downloads/strapcn-<version>.zip` to the GitHub release tagged `v<version>` and commit the history entry. A fresh production docs build restores each recorded ZIP and its versioned CDN assets. The original 0.1.0 ZIP in `releases/archives/` preserves legacy integrity-pinned URLs. Set `STRAPCN_RELEASE_STORE` to a directory of the same versioned ZIPs to build offline. Once a version is recorded, change the package version before shipping different contents. Verify the pinned CDN pairs after publication.

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
