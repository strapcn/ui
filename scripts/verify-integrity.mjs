import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const integrity = JSON.parse(readFileSync('packages/strapcn/dist/integrity.json', 'utf8'));
let ok = 0;
let failed = 0;
for (const [file, hash] of Object.entries(integrity)) {
  const actual =
    'sha384-' +
    createHash('sha384')
      .update(readFileSync(`packages/strapcn/dist/${file}`))
      .digest('base64');
  if (actual === hash) ok++;
  else {
    failed++;
    console.error(`MISMATCH ${file}`);
  }
}
console.log(`${ok}/${Object.keys(integrity).length} integrity hashes match`);
if (failed) process.exitCode = 1;
