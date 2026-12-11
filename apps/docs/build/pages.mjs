export function pageMdx(item) {
  if (!item.examples.length) {
    throw new Error(`Catalog item "${item.name}" has no examples`);
  }

  const isBlock = item.type === 'block';
  const intro = isBlock
    ? 'A full page section you can copy into an existing layout. Replace the sample content with your own.'
    : 'A standalone component. Copy the markup, keep the base assets loaded and adapt the classes to your page.';

  return `---
title: ${JSON.stringify(item.title)}
description: ${JSON.stringify(item.description)}
editUrl: false
${isBlock ? 'tableOfContents: false\n' : ''}---

import Example from '../../../components/catalog/Example.astro';

${intro}

${
  item.examples.length === 1 && item.examples[0].id === 'default'
    ? `<Example name="${item.name}" id="default" />`
    : item.examples
        .map((example) => `## ${example.title}\n\n<Example name="${item.name}" id="${example.id}" />`)
        .join('\n\n')
}
`;
}
