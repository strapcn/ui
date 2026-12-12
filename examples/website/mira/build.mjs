// Rebuild an extracted Mira portfolio with Node.js. No package installation required.
import { access, mkdir, writeFile } from 'node:fs/promises';
import site from './site.mjs';
const root = new URL('.', import.meta.url);
try {
  await access(new URL('assets/strapcn.lite.min.css', root));
} catch {
  throw new Error('Use this command in the extracted ZIP. From the repository, run bun run generate.');
}
for (const file of site.extraFiles) await access(new URL(file, root));
for (const route of site.routes) {
  const dir = route ? new URL(route + '/', root) : root;
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('index.html', dir), site.renderSite(route));
}
console.log('Rebuilt ' + site.routes.length + ' pages. Check your PDF and open index.html to review.');
