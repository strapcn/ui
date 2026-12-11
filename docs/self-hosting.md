# Self-host the strapcn docs

Build the static site from the repository root with `bun install --frozen-lockfile` and `bun run build`. Serve `apps/docs/dist` at the root path of your host. For a permanent domain, set `strapcn.site.url` in the root [package.json](../package.json) before building. If you use the included Nginx configuration, update its apex redirect for your domain too.

## Docker Compose

The [Dockerfile](../Dockerfile) builds the docs and all three editions. The runtime uses Nginx on port `8080`. To try it locally, open <http://127.0.0.1:4388/> after running these commands.

```sh
docker compose config --quiet
docker compose build
docker compose run --rm -p 127.0.0.1:4388:8080 strapcn
```

## Dokploy

1. Create a Docker Compose service from your repository. Use the branch you want to deploy and set the Compose path to `./docker-compose.yml`.
2. Add your domain to the `strapcn` service. Use container port `8080`, path `/`, and leave path stripping off.
3. Enable HTTPS and deploy. Verify that the homepage, `/guide/introduction/`, and `/pagefind/pagefind-entry.json` return HTTP 200.

See the [Dokploy Compose guide](https://docs.dokploy.com/docs/core/docker-compose) and [domain settings](https://docs.dokploy.com/docs/core/docker-compose/domains).

## Optional Bunny cache purge and warmup

Point the Bunny pull zone at your deployed origin. If you want its edge cache to follow Nginx's cache durations, honor the origin's `Cache-Control` headers in the pull zone settings.

In the deployment environment, enable the optional `bunny` Compose profile with `COMPOSE_PROFILES=bunny`. Set `BUNNY_PULL_ZONE_ID` to the pull zone ID and provide `BUNNY_PURGE_API_KEY` through your host's secret storage. Use a [scoped Bunny API key](https://bunny.net/blog/we-made-being-secure-easier-with-scoped-api-keys/) with `PullZone.Purge` for that zone.

The [Compose job](../docker-compose.yml) waits for the `strapcn` service to become healthy. It purges the zone, then warms the homepage, selected docs pages, and assets through the canonical hostname. Point that hostname at the same pull zone and check the job logs for the warmup result.
