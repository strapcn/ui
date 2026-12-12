import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import semver from 'semver';

export const repository = 'https://github.com/strapcn/ui';
export const registry = 'https://registry.npmjs.org';
export const production = 'https://strapcn.com';
export const read = (file) => readFileSync(file, 'utf8');
export const json = (file) => JSON.parse(read(file));
export const hash = (bytes, algorithm = 'sha256', format = 'hex') => createHash(algorithm).update(bytes).digest(format);

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

export function options(args) {
  const [raw, ...flags] = args;
  const version = raw?.replace(/^v/, '');
  check(
    version && semver.valid(version) === version && !semver.prerelease(version),
    'Use a stable version such as 0.2.2 or v0.2.2.'
  );
  const publish = flags.includes('--publish'),
    trusted = flags.includes('--trusted'),
    staged = flags.includes('--staged');
  check(
    flags.every((f) => ['--publish', '--trusted', '--dry-run', '--staged'].includes(f)) &&
      new Set(flags).size === flags.length &&
      !(publish && flags.includes('--dry-run')) &&
      (!trusted || publish),
    'Use one release mode. --trusted requires --publish.'
  );
  return { version, publish, trusted, staged };
}

export function run(file, args, opts = {}) {
  return execFileSync(file, args, { stdio: 'inherit', ...opts });
}
export function capture(file, args, opts = {}) {
  return run(file, args, { stdio: 'pipe', encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts }).trim();
}
export function git(...args) {
  return capture('git', args);
}
export async function temporary(fn) {
  const parent = realpathSync(tmpdir());
  const dir = mkdtempSync(path.join(parent, 'strapcn-release-'));
  try {
    return await fn(dir);
  } finally {
    if (realpathSync(dir) === dir && path.dirname(dir) === parent)
      rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}

export async function response(url, opts = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(45000), ...opts });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
}

// Poll only reads. A failed publish or tag push must never be retried by a timer.
export async function poll(label, inspect, minutes = 6, delay = 15000) {
  const until = Date.now() + minutes * 60000;
  let last = '';
  do {
    const value = await inspect();
    if (value) return value;
    if (Date.now() >= until) break;
    const message = 'Waiting for ' + label + '...';
    if (last !== message) console.log(message);
    last = message;
    await sleep(delay);
  } while (true);
  throw new Error('Timed out waiting for ' + label + '. Recheck the service before resuming the same version.');
}

export async function retryRead(label, inspect, minutes) {
  let failure;
  try {
    return await poll(
      label,
      async () => {
        try {
          await inspect();
          return true;
        } catch (error) {
          if (error.message !== failure) console.warn(error.message.slice(0, 300));
          failure = error.message;
        }
      },
      minutes
    );
  } catch (error) {
    throw new Error(error.message + ' Last error: ' + failure);
  }
}
