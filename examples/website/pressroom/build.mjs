// Rebuild the HTML files in an extracted Pressroom download with Node.js alone.
import { access, mkdir, writeFile } from 'node:fs/promises';
import site from './site.mjs';

const root = new URL('.', import.meta.url);
try {
  await access(new URL('assets/strapcn.lite.min.css', root));
} catch {
  throw new Error('Run this command in the extracted ZIP. In the source repository use bun run generate.');
}
for (const route of site.routes) {
  const dir = route ? new URL(route + '/', root) : root;
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('index.html', dir), site.renderSite(route));
}
console.log('Rebuilt ' + site.routes.length + ' Pressroom pages. Restart the school server if it is running.');
