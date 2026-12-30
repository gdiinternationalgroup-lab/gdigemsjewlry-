import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = mkdtempSync(join(tmpdir(), 'gdi-config-test-'));
const file = join(dir, 'staging.env');
const validator = new URL('./validate-env.mjs', import.meta.url).pathname;
const ref = 'abcdefghijklmnopqrst';
const jwt = (role, project = ref) => `e30.${Buffer.from(JSON.stringify({role,ref:project})).toString('base64url')}.signature`;
const config = (url, key, extra = '') => `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${key}\nMASTER_OS_STAGING_PORT=13199\n${extra}`;
const check = (text, mode = 0o600) => {
  writeFileSync(file, text, {mode: 0o600}); chmodSync(file, mode);
  return spawnSync(process.execPath, [validator, file], {encoding: 'utf8'});
};
const url = `https://${ref}.supabase.co`;
test('accepts explicitly separate test URL and anon key', () => assert.equal(check(config(url, jwt('anon'))).status, 0));
test('accepts a publishable key', () => assert.equal(check(config(url, 'sb_publishable_fake123')).status, 0));
test('rejects the known production project', () => assert.notEqual(check(config('https://arrfwadhuzzpqveuqyvw.supabase.co', jwt('anon'))).status, 0));
test('rejects secret and service role credentials', () => {
  assert.notEqual(check(config(url, 'sb_secret_fake')).status, 0);
  assert.notEqual(check(config(url, jwt('service_role'))).status, 0);
});
test('rejects a different project key and additional fields', () => {
  assert.notEqual(check(config(url, jwt('anon', 'zzzzzzzzzzzzzzzzzzzz'))).status, 0);
  assert.notEqual(check(config(url, jwt('anon'), 'SURPRISE=value\n')).status, 0);
});
test('rejects world-readable file', () => assert.notEqual(check(config(url, jwt('anon')), 0o644).status, 0));
test('cleanup', () => rmSync(dir, {recursive:true, force:true}));
