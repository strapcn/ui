import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { verifyPackage } from '../package-dist.mjs';
import { capture, check, hash, json, read, registry, response, run, temporary } from './common.mjs';

export function npm(args, cwd, quiet = false) {
  const execute = quiet ? capture : run;
  if (process.platform !== 'win32') return execute('npm', args, { cwd });
  const shim = capture('where.exe', ['npm.cmd']).split(/\r?\n/)[0];
  const cli = path.join(path.dirname(shim), 'node_modules/npm/bin/npm-cli.js');
  return execute(process.execPath, [cli, ...args], { cwd });
}

export async function verifyInstall(source, dir, offline = false) {
  await temporary((temp) => {
    writeFileSync(path.join(temp, 'package.json'), '{"name":"strapcn-consumer","private":true}');
    npm(
      [
        'install',
        offline ? '--offline' : '--prefer-online',
        '--registry=' + registry,
        '--ignore-scripts',
        '--no-fund',
        '--no-audit',
        '--no-package-lock',
        source
      ],
      temp
    );
    const installed = path.join(temp, 'node_modules/strapcn');
    check(
      json(path.join(installed, 'package.json')).version === json(path.join(dir, 'package.json')).version,
      'Installed version mismatch.'
    );
    const files = verifyPackage(installed);
    for (const file of files) {
      check(
        readFileSync(path.join(installed, 'dist', file)).equals(readFileSync(path.join(dir, 'dist', file))),
        'Installed asset mismatch: ' + file
      );
    }
    console.log('Verified ' + files.length + ' installed assets.');
  });
}

export function receipt(archive) {
  const bytes = readFileSync(archive);
  const sha512 = hash(bytes, 'sha512');
  check(read(archive + '.sha512').trim() === sha512, 'Verified tarball checksum has changed.');
  return { sha512, integrity: 'sha512-' + hash(bytes, 'sha512', 'base64') };
}

export function checkPack(archive, version) {
  const verified = receipt(archive);
  const result = JSON.parse(
    npm(['pack', archive, '--dry-run', '--ignore-scripts', '--json', '--offline'], path.dirname(archive), true)
  );
  const pkg = result[0];
  check(
    pkg.id === 'strapcn@' + version && pkg.integrity === verified.integrity,
    'Dry run does not match the verified tarball.'
  );
  const names = pkg.files.map((f) => f.path);
  check(
    names.includes('dist/integrity.json') &&
      names.every((n) => /^(dist\/|LICENSE$|README\.md$|THIRD_PARTY_NOTICES\.md$|package\.json$)/.test(n)),
    'Unexpected files in the npm package.'
  );
  console.log('Verified npm dry run for ' + pkg.id + ' (' + names.length + ' files).');
  return verified;
}

export async function npmState(version) {
  const data = await (
    await response(registry + '/strapcn?release=' + version, { headers: { 'cache-control': 'no-cache' } })
  ).json();
  return { latest: data['dist-tags'].latest, entry: data.versions[version] };
}

export function matchesRegistry(state, version, integrity) {
  if (!state.entry) return false;
  check(
    state.entry.name === 'strapcn' && state.entry.version === version && state.entry.dist.integrity === integrity,
    'Published npm version has a different identity or checksum. Do not overwrite it.'
  );
  return state.latest === version;
}

export async function verifyRegistry(version, integrity) {
  const state = await npmState(version);
  check(matchesRegistry(state, version, integrity), 'Waiting for npm latest to resolve to ' + version);
  const url = registry + '/strapcn/-/strapcn-' + version + '.tgz';
  check(state.entry.dist.tarball === url, 'Unexpected npm tarball URL.');
  const bytes = await (await response(url)).arrayBuffer();
  check(
    'sha512-' + hash(Buffer.from(bytes), 'sha512', 'base64') === integrity,
    'Registry tarball differs from the tested tarball.'
  );
}

export async function verifyCdn(dir, version) {
  const dist = path.join(dir, 'dist');
  const manifest = json(path.join(dist, 'editions.json'));
  const hashes = json(path.join(dist, 'integrity.json'));
  check(manifest.version === version, 'Wrong edition manifest.');
  const files = new Set([
    'editions.json',
    manifest.marketingCopy.css,
    ...Object.values(manifest.marketingCopy.scripts)
  ]);
  for (const name of ['full', 'components', 'lite']) {
    for (const ext of ['.min.css', '.rtl.min.css', '.min.js']) files.add(manifest.editions[name].stem + ext);
  }
  for (const file of files) {
    const res = await response(`https://cdn.jsdelivr.net/npm/strapcn@${version}/dist/${file}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    check(
      res.status === 200 &&
        res.headers.get('access-control-allow-origin') === '*' &&
        'sha384-' + hash(bytes, 'sha384', 'base64') === hashes[file],
      'jsDelivr CORS or SHA-384 mismatch for ' + file
    );
  }
  console.log('Verified ' + files.size + ' jsDelivr files for ' + version + '.');
}
