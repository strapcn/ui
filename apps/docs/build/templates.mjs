import * as forma from '../../../examples/website/forma/site.mjs';
import * as pip from '../../../examples/website/pip-and-play/site.mjs';

// Keep the hosted site, documentation, viewer and archive on the same slug.
function template(type, slug, name, pages) {
  const family = type.toLowerCase();
  const source = `/${family}/${slug}/`;
  return {
    slug,
    type,
    name,
    pages,
    source,
    docs: '/guide' + source,
    label: `${name} ${family} template`,
    archive: `strapcn-${family}-${slug}.zip`
  };
}

export const defaultAdmin = template('Admin', 'default', 'Default', 26);

export const websites = [
  {
    ...template('Website', 'forma', 'Forma', forma.routes.length),
    ...forma,
    phonePage: 'projects/',
    description: 'Explore a studio portfolio with six projects, a journal and a contact form.'
  },
  {
    ...template('Website', 'pip-and-play', 'Pip & Play', pip.routes.length),
    ...pip,
    phonePage: 'classes/',
    description: 'Explore a play centre for ages 1–6. Find a class by age, check the timetable and plan a visit.'
  }
];

export const templates = [defaultAdmin, ...websites];
