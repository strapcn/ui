// Single source of truth for site metadata. The values live in the root
// package.json under strapcn.site so the canonical domain, author, publisher
// and social image can be changed once for the docs, sitemap and generated
// metadata files.
import rootPackage from '../../../package.json' with { type: 'json' };

const fallback = {
  name: 'strapcn',
  tagline: 'bootstrap with shadcn vibes',
  url: 'https://strapcn.com',
  nightlyUrl: 'https://nightly.strapcn.com',
  description: 'shadcn-inspired components and blocks for Bootstrap 6.',
  author: 'Azad Shaikh',
  publisher: 'Azad Shaikh',
  repository: null,
  ogImage: '/og.png',
  ogImageAlt: 'strapcn - shadcn-inspired components and blocks for Bootstrap 6',
  locale: 'en'
};

const metadata = { ...fallback, ...rootPackage.strapcn?.site };
export const site = { ...metadata, repository: metadata.repository?.replace(/\/+$/, '') || null };

export function pageTitle(name = '') {
  const brandTitle = `${site.name} - ${site.tagline}`;
  return name ? `${name} | ${brandTitle}` : brandTitle;
}
