# strapcn

strapcn is a collection of shadcn-inspired components and blocks for **Bootstrap 6**.

The product is **CDN-first and copy-paste**:

- No npm install for consumers.
- No Node.js or build step in the consuming project.
- Copy the versioned CSS and JavaScript from the [CDN guide](https://strapcn.com/guide/cdn/) or self-host the files from the full ZIP.
- Components and blocks are copied into plain HTML, PHP, CMS or static pages.
- No wrapper class is required.

> **Status:** Beta. All v0.x releases are beta releases; v1.0 will be the first production release.

## Repository layout

```text
apps/docs                       Astro + Starlight documentation and download generation
examples/admin/default          Standalone Bootstrap admin template and demo data
examples/website/forma          Multi-page studio website, images and shared layouts
examples/website/pip-and-play   Play centre website, timetable and enquiries
packages/catalog                Component and block manifests, examples, styles and behaviors
packages/strapcn                Package source and built assets
```

One release offers Full (`strapcn.min.*`), Components (`strapcn.components.min.*`), and Lite (`strapcn.lite.min.*`). Use one matching CSS/JS pair. If you use marketing blocks with Lite, copy the [optional block styles and scripts](https://strapcn.com/guide/cdn/#use-marketing-blocks-with-lite). The generated `dist/editions.json` lists the minimum edition for each example and the compressed sizes of each pair.

The docs publish `/llms.txt` and `/llms-full.txt` for machine-readable discovery.

## Default admin template

[Preview the dashboard](https://strapcn.com/preview/admin/default/) or [download the standalone ZIP](https://strapcn.com/downloads/strapcn-admin-default.zip). Open the extracted `index.html` to explore the dashboard, tables, chats, auth screens and theme settings. See [the example guide](examples/admin/default/README.md) for source files and demo limitations.

## Website templates

[Preview Forma](https://strapcn.com/preview/website/forma/) or [download the website ZIP](https://strapcn.com/downloads/strapcn-website-forma.zip). Open `index.html` for a 15-page studio site built with strapcn Lite. It includes a filterable portfolio, services, journal and email draft form. See the [website guide](examples/website/forma/README.md) to customize it.

[Preview Pip & Play](https://strapcn.com/preview/website/pip-and-play/) or [download the play centre ZIP](https://strapcn.com/downloads/strapcn-website-pip-and-play.zip). Its six pages use strapcn Lite for age filters, weekly classes, birthday parties and email enquiries. See the [play centre guide](examples/website/pip-and-play/README.md).

To add another website, put its files in a new `examples/website/<slug>/` directory and register its renderer and preview details in [templates.mjs](apps/docs/build/templates.mjs). Add a matching guide under `apps/docs/src/content/docs/guide/website/`. Run `bun run generate` and `node scripts/capture-website-previews.mjs` before building the docs. The template list drives the hosted pages, previews, ZIP files and navigation.

## Development

```bash
bun install
bun run dev
```

Edit a feature in `packages/catalog/components/` or `packages/catalog/blocks/`. The dev server watches the catalog, shared runtimes and build sources. Pass a separate port with `bun run dev --host 127.0.0.1 --port 4387`. See [Contributing](CONTRIBUTING.md) for the component workflow and checks.

```bash
bun run build:assets   # CSS, JS, RTL, SRI and block assets
bun run generate       # previews, docs pages, downloads and catalog data
bun run build          # assets + generate + Astro build
bun run preview        # serve the built docs
bun run format
bun run format:check
bun run verify         # format, build, integrity, links, catalog, size and browser checks
```

Install Chromium once with `bunx playwright install chromium` to run the edition browser checks. A local Chrome or Edge installation can also be selected with `STRAPCN_BROWSER_CHANNEL=chrome` or `msedge`.

## Hosting the docs

See [Self-host the docs](docs/self-hosting.md) for Docker Compose, Dokploy, and optional Bunny cache setup.

## Publishing

Set `strapcn.site.repository` in the root `package.json` to the public GitHub repository URL to enable source links and restore published release downloads. Set the npm repository and issue URLs in `packages/strapcn/package.json` before publishing the package.

From the repository root, run `bun run release:pack`. npm's prepack hook builds all editions and verifies the dist inventory. The release command installs the resulting tarball in an isolated consumer, checks its files against the build, and writes a SHA-512 receipt in `.cache/release/`. To publish that verified tarball with the `next` tag, run `bun run release:publish`.

Run `bun run release:record` for a release candidate to build its reproducible download and pin its SHA-256 in `releases/history.json`. Attach the exact `apps/docs/public/downloads/strapcn-<version>.zip` to the GitHub release tagged `v<version>` and commit the history entry. A fresh production docs build restores each recorded ZIP and its versioned CDN assets. Set `STRAPCN_RELEASE_STORE` to a directory of the same versioned ZIPs to build offline. Once a version is recorded, change the package version before shipping different contents. Verify the pinned CDN pairs after publication.

## License

MIT. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
