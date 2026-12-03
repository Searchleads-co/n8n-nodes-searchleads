import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const fromDependency = (name) => createRequire(require.resolve(name));

async function checkLegacy(z) {
  assert.ok(Array.isArray(z.string().safeParse(2).error.errors));
  let visits = 0;
  const item = z.string().transform(value => { visits++; return value; });
  const cases = [
    [z.array(item).max(1), ['a', 'b']],
    [z.array(item).length(1), ['a', 'b']],
    [z.tuple([item]), ['a', 'b']],
    [z.set(item).max(1), new Set(['a', 'b'])],
  ];
  for (const [schema, value] of cases) {
    assert.equal(schema.safeParse(value).error.issues[0].code, 'too_big');
    assert.equal((await schema.safeParseAsync(value)).error.issues[0].code, 'too_big');
  }
  assert.equal(visits, 0);
  assert.deepEqual(z.array(item).max(1).parse(['ok']), ['ok']);
  assert.equal(visits, 1);
  assert.equal(z.map(z.string(), z.number()).parse(new Map([['n', 5]])).get('n'), 5);
  // Ordinary build metadata above the development limit is declined before item work.
  const largerThanBudget = new Array(100_001).fill('ok');
  assert.equal(z.array(item).safeParse(largerThanBudget).error.issues[0].code, 'custom');
  assert.equal(visits, 1);
}

const legacy = fromDependency('n8n-workflow');
const modern = fromDependency('@langchain/core/messages');
assert.equal(legacy('zod/package.json').version, '4.6.6');
assert.equal(modern('zod/package.json').version, '4.6.7');
assert.ok(modern('zod').string()._zod);
assert.ok(legacy('zod/v4').string()._zod);
for (const resolver of [legacy, modern]) {
  const dir = dirname(resolver.resolve('zod/package.json'));
  await checkLegacy(resolver('zod/v3'));
  await checkLegacy(await import(pathToFileURL(join(dir, 'v3/index.js'))));
}
await checkLegacy(legacy('zod'));

const dir = dirname(require.resolve('@n8n/backend-common/package.json'));
const { parseFlattedAsync } = require(join(dir, 'dist/utils/flatted-async.js'));
const parsed = await parseFlattedAsync('[{"self":"0","label":"1"},"ok"]');
assert.equal(parsed.self, parsed);
assert.equal(parsed.label, 'ok');
assert.equal(await parseFlattedAsync('["plain"]'), 'plain');
await assert.rejects(parseFlattedAsync('['));
console.log('Verified the n8n parser migration and legacy and modern Zod entry points.');
