import { writeChanged as writeFile } from './files.mjs';
import path from 'node:path';
export async function writeLlms(items, { siteUrl, siteDescription, siteName, publicDir, version, baseUrl, coverage }) {
  const site = siteUrl;
  const components = items.filter((item) => item.type === 'component');
  const blocks = items.filter((item) => item.type === 'block');
  const lines = [
    `# ${siteName}`,
    '',
    `> ${siteDescription} Plain HTML, CSS and vanilla JavaScript. No npm install or build step is required in the consuming project.`,
    '',
    `Docs: ${site}`,
    `Full bundle: ${site}/downloads/strapcn-${version}.zip`,
    `Base CSS: ${baseUrl}/strapcn.min.css`,
    `Base JS: ${baseUrl}/strapcn.min.js`,
    ...Object.entries(coverage.editions).map(
      ([name, { stem }]) => `${name}: ${baseUrl}/${stem}.min.css and ${baseUrl}/${stem}.min.js`
    ),
    'License: MIT',
    '',
    '## Guides',
    '',
    `- Introduction — ${site}/guide/introduction/`,
    `- Installation — ${site}/guide/installation/`,
    `- Admin template — ${site}/guide/admin-template/ (demo: ${site}/preview/admin/, ZIP: ${site}/downloads/strapcn-admin.zip)`,
    `- Website template — ${site}/guide/website-template/ (demo: ${site}/preview/website/, ZIP: ${site}/downloads/strapcn-website.zip)`,
    `- CDN and self-hosting — ${site}/guide/cdn/`,
    `- Theming — ${site}/guide/theming/`,
    `- RTL — ${site}/guide/rtl/`,
    `- Coming from shadcn/ui — ${site}/guide/coming-from-shadcn/`,
    '',
    '## Components',
    '',
    ...components.map((item) => `- ${item.title}: ${item.description} — ${site}/components/${item.name}/`),
    '',
    '## Blocks',
    '',
    ...blocks.map((item) => `- ${item.title}: ${item.description} — ${site}/blocks/${item.name}/`),
    ''
  ];
  await writeFile(path.join(publicDir, 'llms.txt'), lines.join('\n'));

  const full = [
    `# ${siteName} full reference`,
    '',
    ...items.flatMap((item) => [
      `# ${item.title}`,
      '',
      item.description,
      '',
      `URL: ${site}/${item.type === 'block' ? 'blocks' : 'components'}/${item.name}/`,
      '',
      item.readme,
      ''
    ])
  ];
  await writeFile(path.join(publicDir, 'llms-full.txt'), full.join('\n'));
}
