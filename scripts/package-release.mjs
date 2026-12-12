import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { packageDir, verifyPackage } from './package-dist.mjs';

const root = path.resolve(packageDir, '../..');
const { version } = JSON.parse(readFileSync(path.join(packageDir, 'package.json')));
const output = path.join(root, '.cache/release');
const archive = path.join(output, 'strapcn-' + version + '.tgz');
const receipt = archive + '.sha512';
const hash = () => createHash('sha512').update(readFileSync(archive)).digest('hex');
function npm(args, cwd) {
  const options = { cwd, stdio: 'inherit' };
  if (process.platform !== 'win32') return execFileSync('npm', args, options);
  const shim = execFileSync('where.exe', ['npm.cmd'], { encoding: 'utf8' }).trim().split(/\r?\n/)[0];
  const cli = path.join(path.dirname(shim), 'node_modules/npm/bin/npm-cli.js');
  return execFileSync(process.execPath, [cli, ...args], options);
}
function installAndVerify() {
  const temp = mkdtempSync(path.join(tmpdir(), 'strapcn-consumer-'));
  try {
    writeFileSync(path.join(temp, 'package.json'), '{"name":"strapcn-consumer","private":true}');
    npm(['install', '--offline', '--ignore-scripts', '--no-fund', '--no-audit', '--no-package-lock', archive], temp);
    const installed = path.join(temp, 'node_modules/strapcn');
    for (const file of verifyPackage(installed)) {
      if (!readFileSync(path.join(installed, 'dist', file)).equals(readFileSync(path.join(packageDir, 'dist', file))))
        throw new Error('Installed tarball differs from the release build: ' + file);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
const command = process.argv[2] ?? 'prepare';
if (command === 'prepare') {
  mkdirSync(output, { recursive: true });
  if (existsSync(receipt)) rmSync(receipt);
  npm(['pack', '--pack-destination', output, '--loglevel=error'], packageDir);
  installAndVerify();
  writeFileSync(receipt, hash() + '\n');
  console.log('Verified npm install from ' + archive);
} else if (command === 'publish') {
  if (readFileSync(receipt, 'utf8').trim() !== hash()) throw new Error('Verified tarball checksum has changed.');
  npm(['publish', archive, '--access', 'public', '--tag', 'next'], output);
} else throw new Error('Expected prepare or publish.');
