import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { site } from '../apps/docs/src/site.mjs';

if (site.name !== 'Strapcn') throw new Error('Use "Strapcn" for the site name.');

// Include new files locally and skip binary assets, dependencies and generated output.
const files = execFileSync('git', ['grep', '--untracked', '-Iliz', '-e', 'strapcn'], { encoding: 'utf8' });
let errors = 0;
for (const file of files.split('\0').filter(Boolean)) {
  const source = readFileSync(file, 'utf8');
  // Technical names stay lowercase. Check standalone words in site copy separately.
  const copy = /\.(astro|mdx?|html|svg)$/.test(file) && !/(^|\/)(AGENTS|changelog|CHANGELOG)\.md$/.test(file);
  const text = file.endsWith('.md')
    ? source.replace(/^```[\s\S]*?^```/gm, (block) => block.replace(/[^\n]/g, ' '))
    : source;
  for (const match of text.matchAll(/strapcn/gi)) {
    const before = text.slice(Math.max(0, match.index - 24), match.index);
    const after = text.slice(match.index + match[0].length);
    if (match[0] === match[0].toUpperCase() && /^_[A-Z]/.test(after)) continue;
    const identifier = /[\w./@-]$|(?:value|class|data-rtl-label)="$/.test(before) || /^[\w@:/-]|^\.\w/.test(after);
    if (match[0] === 'strapcn' && before.endsWith('`') && after.startsWith('`')) continue;
    if (match[0] === 'Strapcn' && !identifier) continue;
    if (match[0] === 'strapcn' && (!copy || identifier)) continue;
    const line = source.slice(0, match.index).split('\n').length;
    console.error(`${file}:${line} — use "Strapcn" for the brand and "strapcn" for technical identifiers.`);
    errors++;
  }
}
if (errors) process.exitCode = 1;
else console.log('Verified Strapcn branding and lowercase technical identifiers.');
