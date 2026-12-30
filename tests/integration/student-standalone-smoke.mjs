// One-shot, local synthetic artifact smoke test. Never accesses Hetzner or Supabase.
// Requires an already-built public-only/synthetic student standalone output.
import { cp, mkdir, readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const app = resolve('apps/student-app');
const root = join(app, '.next/standalone/apps/student-app');
const server = join(root, 'server.js');
await stat(server);
// Both destinations are confined to ignored generated output; no host services.
await mkdir(join(root, '.next'), { recursive: true });
await cp(join(app, '.next/static'), join(root, '.next/static'), { recursive: true });
await cp(join(app, 'public'), join(root, 'public'), { recursive: true });
const finder = createServer();
await new Promise((done, fail) => { finder.once('error', fail); finder.listen(0, '127.0.0.1', done); });
const port = finder.address().port;
await new Promise((done, fail) => finder.close((error) => error ? fail(error) : done()));
const child = spawn(process.execPath, [server], {
  cwd: root,
  env: { PATH: process.env.PATH ?? '', NODE_ENV: 'production', HOSTNAME: '127.0.0.1', PORT: String(port) },
  stdio: ['ignore', 'ignore', 'ignore'],
});
let exited = false;
child.once('exit', () => { exited = true; });
const base = `http://127.0.0.1:${port}`;
try {
  let page;
  for (let i = 0; i < 100; i++) {
    if (exited) throw new Error('Local synthetic server exited before readiness');
    try { page = await fetch(base, { signal: AbortSignal.timeout(500) }); if (page.ok) break; } catch { /* startup */ }
    await delay(100);
  }
  if (!page?.ok) throw new Error('Local synthetic server did not become ready');
  const html = await page.text();
  if (!html.includes('GDI Mobile App')) throw new Error('Expected Mobile App page missing');
  const js = html.match(/src="(\/_next\/static\/[^"?]+\.js)(?:\?[^\"]*)?"/);
  if (!js) throw new Error('Bundled JS reference missing');
  const jsResponse = await fetch(base + js[1]);
  if (!jsResponse.ok || !(await jsResponse.text()).length) throw new Error('Bundled JS unavailable');
  const manifest = await fetch(`${base}/manifest.webmanifest`);
  if (!manifest.ok || (await manifest.json()).display !== 'standalone') throw new Error('Standalone manifest unavailable');
  const image = await fetch(`${base}/images/icon-192.png`);
  if (!image.ok || !(await image.arrayBuffer()).byteLength) throw new Error('Public icon unavailable');
  // Ensure the copied file exists rather than merely hitting a dev server.
  if (!(await readFile(join(root, 'public/images/icon-192.png'))).length) throw new Error('Packaged icon missing');
  console.log('PASS local synthetic standalone server, HTML, JS, PWA manifest and icon');
} finally {
  if (!exited) {
    const closed = new Promise((done) => child.once('exit', done));
    child.kill('SIGTERM');
    await Promise.race([closed, delay(3000)]);
    if (!exited) { child.kill('SIGKILL'); await closed; }
  }
}
