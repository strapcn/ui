import { readFileSync } from 'node:fs';
import path from 'node:path';

const catalog = JSON.parse(readFileSync('apps/docs/src/data/catalog.json'));
export const cdn = 'https://cdn.jsdelivr.net/npm/strapcn@' + catalog.version + '/dist/';

// Resolve only the exact pinned release against its local build in offline browser tests.
// Chromium still checks the same SRI values and CORS policy as on the public CDN.
export function routeCdn(page) {
  return page.route(cdn + '**', (route) => {
    const file = route.request().url().slice(cdn.length);
    if (!Object.hasOwn(catalog.integrity, file)) return route.abort();
    return route.fulfill({
      path: path.join('packages/strapcn/dist', file),
      headers: { 'Access-Control-Allow-Origin': '*' }
    });
  });
}
