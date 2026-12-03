import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const { packages } = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));

function apply(directory, patch) {
  const file = join(root, 'tooling', 'patches', patch);
  const run = (...flags) => spawnSync('git', ['apply', '--no-index', ...flags, file], {
    cwd: directory,
    env: { ...process.env, GIT_CEILING_DIRECTORIES: dirname(directory) },
    encoding: 'utf8',
  });
  if (run('--reverse', '--check').status === 0) return;
  const result = run('--check');
  if (result.status !== 0) throw new Error(`Cannot apply ${patch} in ${directory}: ${result.stderr || result.error}`);
  if (run().status !== 0 || run('--reverse', '--check').status !== 0) {
    throw new Error(`Could not verify ${patch} in ${directory}`);
  }
}

for (const [path, entry] of Object.entries(packages)) {
  const directory = join(root, path);
  if (path.endsWith('/@n8n/backend-common')) {
    if (entry.version !== '2.4.1') throw new Error('Review the stream-json migration for the new n8n release.');
    apply(directory, 'n8n-stream-json.patch');
  } else if (path.endsWith('/zod')) {
    if (!['4.6.6', '4.6.7'].includes(entry.version)) throw new Error('Review the validation backport for the new Zod release.');
    apply(directory, 'zod-collection-bounds.patch');
    if (entry.version === '4.6.6') apply(directory, 'zod-legacy-entry.patch');
  }
}
