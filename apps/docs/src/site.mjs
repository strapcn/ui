// Single source of truth for site metadata. The values live in the root
// package.json under strapcn.site so the canonical domain, author, publisher
// and social image can be changed once for the docs, sitemap and generated
// metadata files.
import rootPackage from '../../../package.json' with { type: 'json' };

const fallback = {
  name: 'Strapcn',
  homeTitle: 'Bootstrap 6 UI Components and Templates',
  url: 'https://strapcn.com',
  nightlyUrl: 'https://nightly.strapcn.com',
  description: 'shadcn-inspired components and blocks for Bootstrap 6.',
  author: 'Azad Shaikh',
  publisher: 'Azad Shaikh',
  repository: null,
  ogImage: '/og.png',
  ogImageAlt: 'Strapcn – Bootstrap 6 UI Components and Templates',
  locale: 'en'
};

const metadata = { ...fallback, ...rootPackage.strapcn?.site };
export const site = { ...metadata, repository: metadata.repository?.replace(/\/+$/, '') || null };

export function pageTitle(name = '') {
  return name ? `${name} | ${site.name}` : `${site.name} – ${site.homeTitle}`;
}
