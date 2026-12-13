// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import { docsCode } from './build/code-block.mjs';
import { listComponents } from './src/components/catalog/component-lists.mjs';
import { site as siteConfig } from './src/site.mjs';

const catalogPath = new URL('./src/data/catalog.json', import.meta.url);
const catalog = existsSync(catalogPath)
  ? JSON.parse(readFileSync(catalogPath, 'utf8'))
  : { components: [], blocks: [] };

// Cloudflare preview deployments must not compete with the canonical domain.
const isCloudflarePreview = process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH !== 'main';

const blockCategories = [
  ['navigation', 'Navigation'],
  ['authentication', 'Authentication'],
  ['marketing', 'Marketing'],
  ['ai', 'AI'],
  ['other', 'Other']
];

function sidebarLinks(items, collection) {
  return items.map((item) => ({ label: item.title, slug: `${collection}/${item.name}` }));
}

function groupItems(items, collection, categories) {
  const known = new Set(categories.map(([key]) => key));
  const groups = [];

  for (const [key, label] of categories) {
    const members = items.filter((item) => {
      const category = item.categories?.[0];
      return (category && known.has(category) ? category : 'other') === key;
    });

    if (members.length) {
      groups.push({ label, items: sidebarLinks(members, collection) });
    }
  }

  return groups;
}

const componentLinks = (group) => sidebarLinks(listComponents(catalog.components, group), 'components');
const componentGroups = [
  { label: 'Forms', items: componentLinks('forms') },
  { label: 'AI', items: componentLinks('ai') }
].filter((group) => group.items.length);
const blockGroups = groupItems(catalog.blocks, 'blocks', blockCategories);

export default defineConfig({
  site: siteConfig.url,
  markdown: { shikiConfig: docsCode() },
  integrations: [
    // Demo subpages duplicate each other across templates and must not compete
    // with the component and guide pages, so they are noindexed in the route.
    // The 11 template home pages are indexable and stay in the sitemap; every
    // deeper /website/ path is excluded. The pattern is anchored to the start of
    // the path, so /guide/website/<template>/ is untouched.
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        if (/^\/(preview|admin|showcase)(\/|$)/.test(pathname)) return false;
        if (pathname.startsWith('/website/')) return /^\/website\/[^/]+\/?$/.test(pathname);
        return true;
      }
    }),
    starlight({
      expressiveCode: false,
      title: siteConfig.name,
      description: siteConfig.description,
      logo: {
        src: './src/assets/logo.svg',
        // The adjacent site title already names the home link.
        alt: ''
      },
      favicon: '/favicon.svg',
      social: siteConfig.repository ? [{ icon: 'github', label: 'GitHub', href: siteConfig.repository }] : [],
      editLink: siteConfig.repository ? { baseUrl: `${siteConfig.repository}/edit/main/apps/docs/` } : undefined,
      lastUpdated: true,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      components: {
        Header: './src/components/docs/Header.astro',
        Head: './src/components/docs/Head.astro',
        Hero: './src/components/docs/Hero.astro',
        PageFrame: './src/components/docs/PageFrame.astro',
        PageTitle: './src/components/docs/PageTitle.astro',
        Footer: './src/components/docs/ContentFooter.astro',
        TableOfContents: './src/components/docs/TableOfContents.astro',
        ThemeSelect: './src/components/docs/ThemeSelect.astro'
      },
      customCss: [
        './src/styles/custom.css',
        './src/styles/docs-skin.css',
        './src/styles/docs-chrome.css',
        './src/styles/code-block.scss',
        './src/styles/examples.css',
        './src/styles/home.css'
      ],
      head: [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#18181b' } },
        ...(isCloudflarePreview
          ? [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } }]
          : [
              {
                tag: 'meta',
                attrs: {
                  name: 'robots',
                  content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
                }
              }
            ]),
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/remixicon@4.7.0/fonts/remixicon.css'
          }
        },
        { tag: 'script', attrs: { src: '/scripts/docs.js', defer: true } }
      ],
      sidebar: [
        {
          label: 'Guide',
          items: [
            { label: 'Introduction', slug: 'guide/introduction' },
            { label: 'Installation', slug: 'guide/installation' },
            { label: 'Templates', slug: 'guide/templates' },
            { label: 'CDN and self-hosting', slug: 'guide/cdn' },
            { label: 'Theming', slug: 'guide/theming' },
            { label: 'Theme designer', link: '/theme-designer/' },
            { label: 'RTL', slug: 'guide/rtl' },
            { label: 'Coming from shadcn/ui', slug: 'guide/coming-from-shadcn' }
          ]
        },
        {
          label: 'Components',
          items: [{ label: 'Overview', slug: 'components' }, ...componentLinks('general'), ...componentGroups]
        },
        {
          label: 'Blocks',
          items: [{ label: 'Overview', slug: 'blocks' }, ...blockGroups]
        },
        {
          label: 'Resources',
          items: [
            { label: 'Component showcase', link: '/preview/showcase/' },
            { label: 'Changelog', slug: 'resources/changelog' },
            { label: 'Contributing', slug: 'resources/contributing' },
            { label: 'License', slug: 'resources/license' },
            { label: 'LLM docs', slug: 'resources/llms' }
          ]
        }
      ]
    })
  ]
});
