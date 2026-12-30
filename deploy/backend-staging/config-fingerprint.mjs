// Fingerprint only the validated public URL/key, not the staging bind port.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const lines = readFileSync(process.argv[2], 'utf8').split(/\r?\n/);
const fields = ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY'];
const values = fields.map(key => {
  const matches = lines.filter(line => line.startsWith(key + '='));
  if (matches.length !== 1) throw new Error('configuration invalid');
  return matches[0];
});
console.log(createHash('sha256').update(values.join('\n')).digest('hex'));
