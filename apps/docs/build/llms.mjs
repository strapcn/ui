import { templates } from './templates.mjs';
import { writeChanged as writeFile } from './files.mjs';
import path from 'node:path';
export async function writeLlms(
  items,
  { siteUrl, siteDescription, siteName, publicDir, version, baseUrl, coverage, nightly }
) {
  const site = siteUrl;
  const components = items.filter((item) => item.type === 'component');
  const blocks = items.filter((item) => item.type === 'block');
  const usage = [
    `## Using ${siteName}`,
    '',
    `- Build a dashboard in one HTML file with the Components CSS and JS pair. See ${site}/previews/launch-dashboard.html for a checklist, progress bar, dialog and local notes. No npm or React setup is required.`,
    '- For a Bootstrap site, load one matching pair in place of the standard Bootstrap files. Components and Full include the Bootstrap 6 stack and extra controls. Lite includes a subset for simpler sites.',
    ''
  ];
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
    ...usage,
    '## Guides',
    '',
    `- Introduction — ${site}/guide/introduction/`,
    `- Installation — ${site}/guide/installation/`,
    `- Templates — ${site}/guide/templates/`,
    ...templates.map(
      ({ label, source, docs, archive }) =>
        `- ${label} — ${site}${docs} (demo: ${site}/preview${source}, ZIP: ${site}/downloads/${archive})`
    ),
    `- CDN and self-hosting — ${site}/guide/cdn/`,
    `- Nightly builds — ${site}/guide/nightly/`,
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
    ...(nightly
      ? [`Nightly download: ${site}/downloads/strapcn-${version}.zip`, `Nightly assets: ${baseUrl}/`]
      : [`jsDelivr: ${baseUrl}/`, `For an optional local install, run npm install --save-exact strapcn@${version}`]),
    '',
    ...usage,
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
