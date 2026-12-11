import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function writeChanged(file, contents) {
  const bytes = Buffer.from(contents);
  const old = await readFile(file).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
  });
  if (old?.equals(bytes)) return;
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
}

// Only callers owning the entire generated subtree may prune it.
export async function prune(dir, keep) {
  const entries = await readdir(dir, { withFileTypes: true }).catch((e) => {
    if (e.code === 'ENOENT') return [];
    throw e;
  });
  for (const e of entries) {
    const file = path.join(dir, e.name);
    if (e.isDirectory()) {
      await prune(file, keep);
      if (!(await readdir(file)).length) await rm(file, { recursive: true });
    } else if (!keep.has(file)) await rm(file);
  }
}
