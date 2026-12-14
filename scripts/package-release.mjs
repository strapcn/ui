import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { packageDir } from './package-dist.mjs';
import { hash } from './release/common.mjs';
import { npm, receipt, verifyInstall } from './release/npm.mjs';

const root = path.resolve(packageDir, '../..');
const { version } = JSON.parse(readFileSync(path.join(packageDir, 'package.json')));
const nightly = process.env.STRAPCN_BUILD_CHANNEL === 'nightly';
const output = path.join(root, '.cache', nightly ? 'nightly' : 'release');
const archive = path.join(output, 'strapcn-' + version + '.tgz');
const proof = archive + '.sha512';
const command = process.argv[2] ?? 'prepare';
if (command === 'prepare') {
  mkdirSync(output, { recursive: true });
  if (existsSync(proof)) rmSync(proof);
  npm(['pack', '--pack-destination', output, '--loglevel=error'], packageDir);
  await verifyInstall(archive, packageDir, true);
  writeFileSync(proof, hash(readFileSync(archive), 'sha512') + '\n');
  console.log('Verified npm install from ' + archive);
} else if (command === 'publish') {
  if (nightly) throw new Error('Nightly packages are only for local verification.');
  receipt(archive);
  npm(['publish', archive, '--access', 'public', '--tag', 'next'], output);
} else throw new Error('Expected prepare or publish.');
