// Read-only synthetic staging connectivity probe. Never prints credentials or rows.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const file = process.argv[2];
if (!file || process.argv.length !== 3) { console.error('Usage: node verify-backend.mjs <protected-staging-env-file>'); process.exit(2); }
const validated = spawnSync(process.execPath, [new URL('./validate-env.mjs', import.meta.url).pathname, file], {stdio: 'inherit'});
if (validated.status !== 0) process.exit(1);
const values = Object.fromEntries(readFileSync(file, 'utf8').split(/\r?\n/).filter(x => /^[A-Z_]+=/.test(x)).map(x => { const i = x.indexOf('='); return [x.slice(0,i), x.slice(i+1)]; }));
const base = values.NEXT_PUBLIC_SUPABASE_URL;
const key = values.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let failed = false;
for (const [name, path] of [['Auth settings', '/auth/v1/settings'], ['REST courses', '/rest/v1/courses?select=id&limit=1']]) {
  try {
    const response = await fetch(base + path, {headers: {apikey:key, Authorization:`Bearer ${key}`}, redirect:'error', signal:AbortSignal.timeout(8000)});
    console.log(`${name}: HTTP ${response.status}`);
    if (!response.ok) failed = true;
    await response.body?.cancel();
  } catch { console.log(`${name}: connection failed or timed out`); failed = true; }
}
console.log('Connectivity only; does not verify login, RLS, MFA, schema parity or write workflows.');
if (failed) process.exitCode = 1;
