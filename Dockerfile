FROM node:24-bookworm-slim AS build
COPY --from=oven/bun:1.4.5 /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

# Keep the dependency layer reusable when only catalog or docs sources change.
COPY package.json bun.lock ./
COPY apps/docs/package.json apps/docs/
COPY packages/catalog/package.json packages/catalog/
COPY packages/strapcn/package.json packages/strapcn/
RUN bun install --frozen-lockfile

COPY apps/docs/ apps/docs/
COPY examples/admin/ examples/admin/
COPY examples/website/ examples/website/
COPY packages/ packages/
COPY releases/ releases/
COPY scripts/check-links.mjs scripts/verify-integrity.mjs scripts/
COPY docker/write-bunny-warmup-list.mjs docker/
COPY CHANGELOG.md LICENSE README.md THIRD_PARTY_NOTICES.md ./

ARG STRAPCN_BUILD_CHANNEL=release
ARG STRAPCN_NIGHTLY_URL
ARG STRAPCN_BUILD_ID
ENV NODE_ENV=production ASTRO_TELEMETRY_DISABLED=1
RUN bun run build \
    && bun run verify:integrity \
    && bun run verify:links \
    && test -s apps/docs/dist/pagefind/pagefind-entry.json \
    && test -s apps/docs/dist/sitemap-index.xml \
    && test -s apps/docs/dist/404.html \
    && if [ "$STRAPCN_BUILD_CHANNEL" = release ]; then node docker/write-bunny-warmup-list.mjs; fi

FROM nginxinc/nginx-unprivileged:stable-alpine
ARG STRAPCN_BUILD_CHANNEL=release
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/cache-${STRAPCN_BUILD_CHANNEL}.conf /etc/nginx/cache-policy.conf
COPY --from=build /app/apps/docs/dist/ /srv/strapcn/
RUN nginx -t
EXPOSE 8080
