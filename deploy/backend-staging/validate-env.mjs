import { readFileSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const fail = (message) => { console.error(`Invalid staging configuration: ${message}`); process.exit(1); };
const path = process.argv[2];
if (!path || process.argv.length !== 3) fail('provide exactly one environment file path');
let file, stat;
try { stat = lstatSync(path); if (!stat.isFile() || stat.isSymbolicLink()) fail('must be a regular non-symlink file'); file = realpathSync(path); } catch { fail('cannot read file'); }
const root = resolve(import.meta.dirname, '../..');
if (file === root || file.startsWith(root + sep)) fail('keep the environment file outside the checkout');
if (process.platform !== 'win32' && ((stat.mode & 0o077) !== 0 || stat.uid !== process.getuid())) fail('file must be owned by this user and mode 0600 or stricter');
const values = Object.create(null);
for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
  if (!line.trim() || line.trimStart().startsWith('#')) continue;
  const match = /^([A-Z_]+)=([^\s'"$#]*)$/.exec(line);
  if (!match || Object.hasOwn(values, match[1])) fail('use unique KEY=value lines without spaces, quotes or interpolation');
  values[match[1]] = match[2];
}
const allowed = ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','MASTER_OS_STAGING_PORT'];
if (Object.keys(values).some(k => !allowed.includes(k)) || allowed.some(k => !values[k])) fail('provide only the three required fields');
let url;
try { url = new URL(values.NEXT_PUBLIC_SUPABASE_URL); } catch { fail('invalid Supabase URL'); }
if (url.protocol !== 'https:' || !/^[a-z0-9]{20}\.supabase\.co$/.test(url.hostname) || url.port || url.pathname !== '/' || url.search || url.hash || url.username || url.password) fail('use the exact HTTPS staging Supabase project URL');
if (url.hostname === 'arrfwadhuzzpqveuqyvw.supabase.co') fail('GDI production project is forbidden in rehearsal');
const key = values.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (key.startsWith('sb_publishable_')) {
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) fail('invalid publishable key');
} else {
  const parts = key.split('.');
  let payload;
  try { if (parts.length !== 3) throw new Error(); payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()); } catch { fail('use only a publishable or legacy anon key'); }
  if (payload.role !== 'anon' || payload.ref !== url.hostname.split('.')[0]) fail('legacy anon key must match staging project');
}
const port = Number(values.MASTER_OS_STAGING_PORT);
if (!/^\d+$/.test(values.MASTER_OS_STAGING_PORT) || port < 1024 || port > 65535) fail('choose a valid unprivileged port');
console.log('Basic staging validation passed. Owner must independently verify project ownership, isolation, policies and port availability.');
