import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const dir = mkdtempSync(join(tmpdir(), 'gdi-fingerprint-'));
const path = join(dir, 'config');
const script = new URL('./config-fingerprint.mjs', import.meta.url).pathname;
const run = (url, key, port) => {
  writeFileSync(path, `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${key}\nMASTER_OS_STAGING_PORT=${port}\n`);
  const result = spawnSync(process.execPath, [script, path], {encoding:'utf8'});
  assert.equal(result.status, 0);
  return result.stdout.trim();
};
test('config fingerprint is independent of recovery port but changes with credentials', () => {
  const a = run('https://staging.example','public-key',13247);
  assert.equal(a, run('https://staging.example','public-key',13248));
  assert.notEqual(a, run('https://staging.example','different-key',13248));
  assert.notEqual(a, run('https://other.example','public-key',13248));
  rmSync(dir, {recursive:true,force:true});
});
