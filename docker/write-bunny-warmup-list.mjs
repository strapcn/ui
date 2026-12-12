import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { site } from '../apps/docs/src/site.mjs';

const output = new URL('../apps/docs/dist/', import.meta.url);
const { origin } = new URL(site.url);
const { version } = JSON.parse(readFileSync(new URL('../packages/strapcn/package.json', import.meta.url), 'utf8'));

function filesIn(directory, extension) {
  return readdirSync(new URL(directory + '/', output), { withFileTypes: true })
    .filter((entry) => entry.isFile() && extension.test(entry.name))
    .map((entry) => `/${directory}/${entry.name}`)
    .sort();
}

const sitemaps = readdirSync(output)
  .filter((name) => /^sitemap-\d+\.xml$/.test(name))
  .sort();
const pages = sitemaps.flatMap((name) =>
  Array.from(readFileSync(new URL(name, output), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g), ([, location]) => {
    const url = new URL(location);
    if (url.origin !== origin) throw new Error(`Warmup sitemap URL uses a different origin: ${location}`);
    return url.pathname;
  })
);
if (!pages.includes('/')) throw new Error('The sitemap did not list the homepage for the cache warmup.');

const paths = new Set([
  '/',
  ...filesIn('_astro', /\.(?:css|js|svg|woff2)$/),
  '/favicon.svg',
  '/assets/images/logo.svg',
  '/scripts/docs.js',
  ...filesIn(`cdn/${version}`, /(?:\.min\.(?:css|js)|^editions\.json)$/),
  ...filesIn('pagefind', /\.(?:css|js|json|pagefind|pf_meta)$/),
  ...filesIn('showcase', /\.(?:css|js)$/),
  ...filesIn('theme-designer', /\.(?:css|js|json|woff2)$/),
  '/previews/preview.css',
  '/sitemap-index.xml',
  ...sitemaps.map((name) => '/' + name),
  ...pages
]);

writeFileSync(new URL('bunny-cache-warmup.txt', output), [origin, ...paths].join('\n') + '\n');
console.log(`Bunny warmup list contains ${paths.size} URLs.`);
