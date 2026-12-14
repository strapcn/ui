import { randomBytes } from 'node:crypto';
import { site } from '../src/site.mjs';

// These are the author-owned public assets. Everything else is generated per build.
export const publicAssets = ['assets', 'scripts', 'showcase', 'favicon.svg', 'og.png'];

export function buildChannel(version, productionUrl, env = process.env) {
  const channel = env.STRAPCN_BUILD_CHANNEL ?? 'release';
  if (channel === 'release') {
    const baseUrl = `https://cdn.jsdelivr.net/npm/strapcn@${version}/dist`;
    return {
      nightly: false,
      version,
      label: 'v' + version,
      badge: 'Beta',
      siteUrl: productionUrl,
      baseUrl,
      previewUrl: baseUrl
    };
  }
  if (channel !== 'nightly') throw new Error('STRAPCN_BUILD_CHANNEL must be release or nightly.');

  const url = new URL(env.STRAPCN_NIGHTLY_URL || site.nightlyUrl);
  const local = url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  if (
    (!local && url.protocol !== 'https:') ||
    url.href !== url.origin + '/' ||
    url.hostname === new URL(productionUrl).hostname
  )
    throw new Error('STRAPCN_NIGHTLY_URL must be a separate HTTPS origin or local development server.');
  // A plain Docker build has no Git checkout. Give each fresh build its own asset paths.
  const revision = env.STRAPCN_BUILD_ID || env.GITHUB_SHA || randomBytes(5).toString('hex');
  if (!/^[0-9a-f]{7,64}$/i.test(revision)) throw new Error('Expected a hexadecimal STRAPCN_BUILD_ID.');
  const id = revision.slice(0, 10);
  const key = 'nightly-' + id;
  const previewUrl = '/cdn/' + key;
  return {
    nightly: true,
    version: key,
    label: 'Nightly',
    badge: id,
    siteUrl: url.origin,
    baseUrl: url.origin + previewUrl,
    previewUrl
  };
}
