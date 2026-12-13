import { routes as adminRoutes } from '../../../examples/admin/default/navigation.mjs';
import * as forma from '../../../examples/website/forma/site.mjs';
import * as pip from '../../../examples/website/pip-and-play/site.mjs';
import mira from '../../../examples/website/mira/site.mjs';
import relay from '../../../examples/website/relay/site.mjs';
import oliva from '../../../examples/website/oliva/site.mjs';
import roam from '../../../examples/website/roam/site.mjs';
import fern from '../../../examples/website/fern/site.mjs';
import pressroom from '../../../examples/website/pressroom/site.mjs';
import hearth from '../../../examples/website/hearth/site.mjs';
import common from '../../../examples/website/common/site.mjs';

// Keep the hosted site, documentation, viewer and archive on the same slug.
function template(type, slug, name, pages, niche) {
  const family = type.toLowerCase();
  const source = `/${family}/${slug}/`;
  return {
    slug,
    type,
    edition: type === 'Admin' ? 'strapcn' : 'lite',
    name,
    niche,
    pages,
    source,
    docs: '/guide' + source,
    label: `${name} ${family} template`,
    archive: `strapcn-${family}-${slug}.zip`
  };
}

export const defaultAdmin = {
  ...template('Admin', 'default', 'Default', adminRoutes.length, 'Admin dashboard'),
  routes: adminRoutes
};

export const websites = [
  {
    ...template('Website', 'forma', 'Forma', forma.routes.length, 'Design studio'),
    ...forma,
    blogIndex: 'journal',
    phonePage: 'projects/',
    description: 'Explore a studio portfolio with six projects, a journal and a contact form.'
  },
  {
    ...template('Website', 'pip-and-play', 'Pip & Play', pip.routes.length, 'Play centre'),
    ...pip,
    blogIndex: 'blog',
    phonePage: 'classes/',
    description: 'Explore a play centre for ages 1–6. Find a class, plan a visit or try an idea from the family blog.'
  },
  ...[
    [mira, 'Personal portfolio'],
    [relay, 'SaaS'],
    [oliva, 'Restaurant'],
    [roam, 'Online shop'],
    [fern, 'Landscaping'],
    [pressroom, 'Design courses'],
    [hearth, 'Real estate'],
    [common, 'Community library']
  ].map(([site, niche]) => ({
    ...template('Website', site.slug, site.name, site.routes.length, niche),
    ...site
  }))
];

export const templates = [defaultAdmin, ...websites];
// Keep the header and footer compact. The gallery lists every registered template.
export const featuredTemplates = [defaultAdmin, ...websites.slice(0, 2)];
