# Self-host the strapcn docs

Use Node 24 and the Bun version pinned in [package.json](../package.json). Run `bun install --frozen-lockfile` from the repository root.

| Channel | Build                   | Verify                   | Output                                                                |
| ------- | ----------------------- | ------------------------ | --------------------------------------------------------------------- |
| Nightly | `bun run build:nightly` | `bun run verify:nightly` | Current source, self-hosted assets and a temporary ZIP                |
| Release | `bun run build`         | `bun run verify`         | Versioned jsDelivr links, verified release ZIPs and historical assets |

Serve `apps/docs/dist` at the root of the host. `bun run dev` uses the nightly channel locally. Ordinary pushes to `main` and pull requests run the nightly checks. Release commits run strict verification before publishing. The checksum guard rejects changes to a recorded release.

## Docker Compose

Both channels use the same [Compose file](../docker-compose.yml) and [Dockerfile](../Dockerfile). The default channel is `release`. To test an unreleased checkout locally, set the following in a local, untracked `.env` file at the repository root.

```dotenv
STRAPCN_BUILD_CHANNEL=nightly
STRAPCN_NIGHTLY_URL=http://127.0.0.1:4388
```

```sh
docker compose config --quiet
docker compose build strapcn
docker compose run --rm -p 127.0.0.1:4388:8080 strapcn
```

Open <http://127.0.0.1:4388/>. Leave the Bunny profile off for local testing. Compose passes the channel and public URL into the build. Changing either requires a rebuild. A plain Docker build creates a fresh build ID when it rebuilds the site. CI uses the first ten characters of the commit SHA. If your deployment system supplies a revision, pass it as `STRAPCN_BUILD_ID` (7 to 64 hexadecimal characters). Leave it unset otherwise.

## Dokploy

Use two separate [Docker Compose services](https://docs.dokploy.com/docs/core/docker-compose). In each, select the GitHub repository `strapcn/ui`, Compose type **Docker Compose** and path `./docker-compose.yml`. Keep the build context at the repository root. Add the domain to service `strapcn`, container port `8080`, path `/`, with HTTPS enabled and path stripping off. Use a unique origin hostname per deployment.

### Nightly

1. Name the new service `nightly`. Select branch `main`, enable [automatic deployment on push](https://docs.dokploy.com/docs/core/auto-deploy) and leave watch paths empty. A push containing multiple commits deploys the latest one.
2. Point a DNS A or AAAA record for `nightly-origin.strapcn.com` at the Dokploy host. Add that origin domain to the service and issue its HTTPS certificate.
3. Configure a dedicated Bunny pull zone with origin `https://nightly-origin.strapcn.com`. Use the origin hostname for the upstream Host header. Add `nightly.strapcn.com` as its custom hostname, point that CNAME to the zone's assigned `.b-cdn.net` hostname and enable HTTPS. Keep the origin DNS independent of the CDN to avoid a loop.
4. In Dokploy **Environment**, enter the following values. Replace both placeholders. Use a [scoped key](https://bunny.net/blog/we-made-being-secure-easier-with-scoped-api-keys/) with only `PullZone.Purge` on the nightly zone. Keep the key in Dokploy.

```dotenv
STRAPCN_BUILD_CHANNEL=nightly
STRAPCN_NIGHTLY_URL=https://nightly.strapcn.com
COMPOSE_PROFILES=bunny
BUNNY_NIGHTLY_PULL_ZONE_ID=<numeric-nightly-zone-id>
BUNNY_PURGE_API_KEY=<nightly-only-purge-key>
```

Use the public hostname for `STRAPCN_NIGHTLY_URL`. It appears in copied install snippets, download links and issue reports. Nightly canonical URLs point to the same paths on `strapcn.com`. The release site's version menu uses `strapcn.site.nightlyUrl` in [package.json](../package.json) to link to the public preview.

Leave `BUNNY_PULL_ZONE_ID` unset on nightly. Missing, malformed or conflicting zone IDs stop the purge job. The key is a runtime Compose secret available only to that job.

Configure Bunny to respect the origin's cache policy and avoid browser cache overrides. Mutable pages revalidate on reload and allow five minutes of shared caching. Build-specific URLs can be cached long term. After Nginx becomes healthy, the job purges the nightly zone and exits. The next request fills the edge cache. Nightly emits no warmup list, sends no warmup requests and disables search indexing.

### Production

Keep the existing release-tag trigger and production domain. The optional Bunny profile continues to purge and warm the production zone after a healthy release deployment. Existing production settings work without adding a channel variable.

```dotenv
STRAPCN_BUILD_CHANNEL=release
COMPOSE_PROFILES=bunny
BUNNY_PULL_ZONE_ID=<numeric-production-zone-id>
BUNNY_PURGE_API_KEY=<production-only-purge-key>
```

The public hostname in `strapcn.site.url` must resolve to this production zone. For a different production domain, update that setting in [package.json](../package.json) and the apex redirect in [Nginx](../docker/nginx.conf). Omit the Bunny profile and credentials entirely for an origin without Bunny.

## Verify a deployment

- Check that `/`, `/guide/installation/` and `/pagefind/pagefind-entry.json` return HTTP 200.
- On nightly, compare the build ID in the version menu on the origin and public site. Confirm a new build changes the ID, the download works and the examples load from the matching `/cdn/nightly-…/` directory.
- Check the `bunny-cache-purge` job exit status and logs. Expect `Nightly purge complete. Skipping cache warmup.` and a 404 for `/bunny-cache-warmup.txt` on nightly. Production should report the warmup URL count.
- If the origin is current and the public site is stale, check the zone ID, key scope, purge logs and cache overrides. A successful image build alone does not confirm a successful purge.
