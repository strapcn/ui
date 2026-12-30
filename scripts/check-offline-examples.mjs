import assert from 'node:assert/strict';
import { mkdir, mkdtempDisposable, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const JSZip = createRequire(new URL('../apps/docs/package.json', import.meta.url))('jszip');
const archive =
  process.argv[2] ?? 'apps/docs/dist' + JSON.parse(await readFile('apps/docs/src/data/catalog.json')).bundle;
const zip = await JSZip.loadAsync(await readFile(archive), { checkCRC32: true });
const { examples, editions } = JSON.parse(await zip.file('dist/editions.json').async('string'));
const pages = Object.keys(zip.files).filter((name) => /^(components|blocks)\/[^/]+\/pages\/[^/]+\.html$/.test(name));
assert.ok(pages.length);
assert.equal(pages.length, Object.keys(examples).length);

const root = await mkdtempDisposable(path.join(tmpdir(), 'strapcn examples '));
const local = (name) => pathToFileURL(path.join(root.path, name)).href;
const base = local('/');
const errors = [];
try {
  // Use real file URLs. Serving a fixture over HTTP can hide root-relative paths and CDN requests.
  for (const entry of Object.values(zip.files)) {
    if (entry.dir) continue;
    const file = path.resolve(root.path, entry.name);
    assert.ok(file.startsWith(root.path + path.sep), entry.name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, await entry.async('nodebuffer'));
  }
  const channel = process.env.STRAPCN_BROWSER_CHANNEL;
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    await Promise.all([checkPages(browser, true), checkPages(browser, false)]);
  } finally {
    await browser.close();
  }
} finally {
  await root.remove();
}
assert.equal(errors.length, 0, errors.join('\n'));

async function checkPages(browser, javaScriptEnabled) {
  const mode = javaScriptEnabled ? 'JS' : 'no JS';
  const page = await browser.newPage({ offline: true, javaScriptEnabled, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  let label,
    images = 0,
    links = 0;
  page.on('pageerror', (error) => errors.push(label + error.message));
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(base) && !/^(data|blob):/.test(url)) errors.push(label + 'external request ' + url);
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith('file:')) errors.push(label + 'failed to load ' + request.url());
  });
  for (const file of pages) {
    label = file + ' (' + mode + ') ';
    const edition = examples[file.replace('/pages/', '/').slice(0, -5)];
    const css = local('dist/' + editions[edition].stem + '.min.css');
    await page.goto(local(file));
    const result = await page.evaluate(async (css) => {
      const images = Array.from(document.images);
      for (const image of images) image.loading = 'eager';
      const decoded = await Promise.allSettled(images.map((image) => image.decode()));
      const broken = images.filter((image, i) => !image.naturalWidth || decoded[i].status === 'rejected');
      const hiddenAvatar = images.some(
        (image) => image.matches('[data-strapcn-avatar] > img.avatar-img') && getComputedStyle(image).opacity === '0'
      );
      const links = Array.from(document.querySelectorAll('.chat-attachment:has(img) a.chat-attachment-trigger'));
      return {
        styled: Array.from(document.styleSheets).some((sheet) => sheet.href === css && !sheet.disabled),
        ready: typeof window.strapcn?.init === 'function' && !document.querySelector('template[data-bundle]'),
        images: images.length,
        hiddenAvatar,
        broken: broken.map((image) => image.src),
        links: links.map((link) => [link.href, link.closest('.chat-attachment').querySelector('img').src])
      };
    }, css);
    if (!result.styled) errors.push(label + 'missing edition stylesheet');
    if (javaScriptEnabled && !result.ready) errors.push(label + 'incomplete bundle');
    if (javaScriptEnabled && result.hiddenAvatar) errors.push(label + 'avatar still showing fallback initials');
    for (const src of result.broken) errors.push(label + 'broken image ' + src);
    if (file === 'components/attachment/pages/image.html' && result.links.length !== 3)
      errors.push(label + 'expected three full-size image links');
    for (const [href, src] of result.links) {
      if (!href.startsWith(base) || href !== src) errors.push(label + 'invalid image link ' + href);
    }
    images += result.images;
    links += result.links.length;
  }
  console.log(mode + ': ' + pages.length + ' offline pages, ' + images + ' images, ' + links + ' attachment links.');
}
