# Contributing to strapcn

Use the Bun version listed in [package.json](package.json). The Dockerfile and CI workflow document the production and test environments.

```sh
bun install --frozen-lockfile
bun run dev --host 127.0.0.1 --port 4387
```

## Add or change a component

1. Use the [catalog guide](packages/catalog/README.md) to find or create the component or block directory. Keep its manifest, examples, styles, and behavior together.
2. Choose the smallest edition that covers its dependencies. Lite targets websites and landing pages. Components adds the full configured Bootstrap stack, shadcn-style components, and marketing blocks. Full adds the rest of the library. Marketing examples with Lite support get copyable styles and scripts in the docs.
3. Check the docs preview and try the copied markup with the advertised CSS and JavaScript pair. Exercise relevant keyboard states, narrow layouts, light and dark modes, and RTL. Use the [parity guide](.agents/skills/strapcn-component-parity/SKILL.md) when comparing an example with shadcn/ui.
4. Keep demo media small. Record the source and redistribution license of any third-party asset in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Verify before opening a pull request

```sh
bunx playwright install chromium
bun run verify
```

For a focused check, use `bun run verify:catalog` to validate manifests. After `bun run build`, use `bun run verify:editions` to check bundle membership and `bun run verify:edition-browser` to run the copied examples against their shipped bundles.

On Windows, if Bun's Astro launcher reports `Tsconfig not found astro/tsconfigs/strict`, run `bun run build:assets` and `bun run generate` from the repository root. Then run `node node_modules/astro/bin/astro.mjs build` from `apps/docs`. The [Docker build](docs/self-hosting.md#docker-compose) also verifies the production build.
