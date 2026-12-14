# strapcn

strapcn is a collection of shadcn-inspired components and blocks for **Bootstrap 6**.

The product is **CDN-first and copy-paste**:

- Load an exact npm release from jsDelivr or install locally with `npm install --save-exact strapcn@0.2.3`.
- No Node.js or build step in the consuming project.
- Copy the versioned CSS and JavaScript from the [CDN guide](https://strapcn.com/guide/cdn/) or self-host the files from the full ZIP.
- Components and blocks are copied into plain HTML, PHP, CMS or static pages.
- No wrapper class is required.

> **Status:** Beta. All v0.x releases are beta releases; v1.0 will be the first production release.

## Quick start

```html
<!-- strapcn Full CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/strapcn@0.2.3/dist/strapcn.min.css" />

<!-- strapcn Full JavaScript -->
<script defer src="https://cdn.jsdelivr.net/npm/strapcn@0.2.3/dist/strapcn.min.js"></script>
```

See [strapcn on npm](https://www.npmjs.com/package/strapcn) for package files. Each downloaded example includes a ready-to-open page in `pages/` and the original fragment in `examples/`. The pages and all template ZIPs use jsDelivr when served. Opening a file directly uses the bundled assets.

## Repository layout

```text
apps/docs                       Astro + Starlight documentation and download generation
examples/admin/default          Standalone Bootstrap admin template and demo data
examples/website                Multi-page website templates and their standalone assets
packages/catalog                Component and block manifests, examples, styles and behaviors
packages/strapcn                Package source and built assets
```

One release offers Full (`strapcn.min.*`), Components (`strapcn.components.min.*`), and Lite (`strapcn.lite.min.*`). Use one matching CSS/JS pair. If you use marketing blocks with Lite, copy the [optional block styles and scripts](https://strapcn.com/guide/cdn/#use-marketing-blocks-with-lite). The generated `dist/editions.json` lists the minimum edition for each example and the compressed sizes of each pair.

The docs publish `/llms.txt` and `/llms-full.txt` for machine-readable discovery.

## Default admin template

[Preview the dashboard](https://strapcn.com/preview/admin/default/) or [download the standalone ZIP](https://strapcn.com/downloads/strapcn-admin-default.zip). Open the extracted `index.html` to explore the dashboard, tables, chats, auth screens and theme settings. See [the example guide](examples/admin/default/README.md) for source files and demo limitations.

## Website templates

[Browse all templates](https://strapcn.com/guide/templates/) to preview a site, read its guide or download a standalone ZIP. Every website includes a blog index and individual articles designed for its audience.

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

Try [Forma](https://strapcn.com/preview/website/forma/) ([ZIP](https://strapcn.com/downloads/strapcn-website-forma.zip)) or [Pip & Play](https://strapcn.com/preview/website/pip-and-play/) ([ZIP](https://strapcn.com/downloads/strapcn-website-pip-and-play.zip)). Extract the ZIP and open `index.html`. Each website includes strapcn Lite, local fonts and sample content. Most forms prepare email drafts. Mira Sen, Relay, Oliva, Roam, Fern, Hearth, Pressroom and Common Room include optional Node.js and SQLite services for hiring enquiries, walkthroughs, table bookings, shop orders, garden visits, property appointments, class requests and library services. See the README in each download for setup. After building the docs, run `node scripts/preview-pressroom.mjs` to preview the class request service locally on port 4387.

To add another website, put its files in a new `examples/website/<slug>/` directory and register its renderer and preview details in [templates.mjs](apps/docs/build/templates.mjs). Add a matching guide under `apps/docs/src/content/docs/guide/website/`. Run `bun run build:nightly` and `node scripts/capture-website-previews.mjs` to refresh the gallery images. The template list drives the hosted pages, previews, ZIP files and navigation.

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

## Hosting the docs

See [Self-host the docs](docs/self-hosting.md) for Docker Compose, Dokploy, and optional Bunny cache setup.

## Publishing

Record user-facing changes in the [changelog](https://github.com/strapcn/ui/blob/main/CHANGELOG.md) under `Unreleased`. Follow the [release process](https://github.com/strapcn/ui/blob/main/AGENTS.md#releasing-strapcn) for npm, jsDelivr and Dokploy.

Set `strapcn.site.repository` in the root `package.json` to the public GitHub repository URL to enable source links and restore published release downloads. Set the npm repository and issue URLs in `packages/strapcn/package.json` before publishing the package.

From the repository root, run `bun run release:pack`. npm's prepack hook builds all editions and verifies the dist inventory. The release command installs the resulting tarball in an isolated consumer, checks its files against the build, and writes a SHA-512 receipt in `.cache/release/`. To publish that verified tarball with the `next` tag, run `bun run release:publish`.

After bumping the version, run `bun run release:record` to move the pending changes into the new release, build the download and pin its SHA-256 in `releases/history.json`. Use the complete contents of `.cache/release/strapcn-<version>.md` as the GitHub release notes. Attach the exact `apps/docs/public/downloads/strapcn-<version>.zip` to the GitHub release tagged `v<version>` and commit the history entry. A fresh production docs build restores each recorded ZIP and its versioned CDN assets. The original 0.1.0 ZIP in `releases/archives/` preserves legacy integrity-pinned URLs. Set `STRAPCN_RELEASE_STORE` to a directory of the same versioned ZIPs to build offline. Once a version is recorded, change the package version before shipping different contents. Verify the pinned CDN pairs after publication.

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
