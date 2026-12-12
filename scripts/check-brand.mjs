import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Include new files locally and skip binary assets, dependencies and generated output.
const files = execFileSync('git', ['grep', '--untracked', '-Iliz', '-e', 'strapcn'], { encoding: 'utf8' });
let errors = 0;
for (const file of files.split('\0').filter(Boolean)) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(/strapcn/gi)) {
    if (match[0] === 'strapcn') continue;
    if (match[0] === match[0].toUpperCase() && /^_[A-Z]/.test(source.slice(match.index + match[0].length))) continue;
    const line = source.slice(0, match.index).split('\n').length;
    console.error(`${file}:${line} — use lowercase "strapcn" instead of "${match[0]}".`);
    errors++;
  }
}
if (errors) process.exitCode = 1;
else console.log('Verified lowercase strapcn branding.');
