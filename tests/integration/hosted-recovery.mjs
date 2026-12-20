// Hosted source is hard-pinned; all recovery writes go only to a local stack.
// Sensitive manifests and bytes stay in RUNNER_TEMP and are never printed.
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';

const mode = process.argv[2];
assert.ok(['create','backup-storage','restore-storage','verify','cleanup'].includes(mode));
const source = ['create','backup-storage','cleanup'].includes(mode);
const expected = source ? 'https://qxzraecsywjqefjzsmca.supabase.co' : 'http://127.0.0.1:55321';
assert.equal(new URL(process.env.API_URL).origin, expected);
const u = new URL(process.env.API_URL); assert.equal(u.pathname, '/'); assert.equal(u.search, ''); assert.equal(u.hash, '');
const root = process.env.RUNNER_TEMP; assert.ok(root?.startsWith('/'));
const fixtureFile = path.join(root, 'gdi-hosted-recovery-fixture.json');
const storageDir = path.join(root, 'gdi-hosted-storage');
const storageManifest = path.join(root, 'gdi-hosted-storage.json');
const options = {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
assert.ok(process.env.ANON_KEY && process.env.SERVICE_ROLE_KEY);
const service = createClient(u.href,process.env.SERVICE_ROLE_KEY,options);
const client = createClient(u.href,process.env.ANON_KEY,options);
const student = createClient(u.href,process.env.ANON_KEY,options);
const other = createClient(u.href,process.env.ANON_KEY,options);
function ok(r,label){if(r.error)throw new Error(label);return r.data;}
async function save(file,data){await writeFile(file,JSON.stringify(data),{mode:0o600});}
function totp(secret){let b='';for(const c of secret.replace(/=+$/,'').toUpperCase()){const n='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c);assert.ok(n>=0);b+=n.toString(2).padStart(5,'0');}const k=Buffer.from((b.match(/.{8}/g)||[]).map(x=>parseInt(x,2)));const t=Buffer.alloc(8);t.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const h=createHmac('sha1',k).update(t).digest(),i=h[19]&15;return String((h.readUInt32BE(i)&0x7fffffff)%1000000).padStart(6,'0');}
let stage='initialization'; let browser;
try {
 if(mode==='create') {
  const runId=randomUUID(), password=`Recovery-${randomUUID()}-aA1!`;
  const f={runId,password,users:[],objects:[]}; await save(fixtureFile,f);
  for(const kind of ['admin','student','other']) {
   stage='create synthetic users';
   const email=`gdi-test-${runId}-${kind}@example.invalid`;
   const user=ok(await service.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{gdi_test_run:runId}}),'create user').user;
   f.users.push({id:user.id,email}); await save(fixtureFile,f);
  }
  stage='create MFA and application fixture';
  ok(await service.from('profiles').update({role:'admin'}).eq('id',f.users[0].id),'admin role');
  ok(await client.auth.signInWithPassword({email:f.users[0].email,password}),'admin login');
  const factor=ok(await client.auth.mfa.enroll({factorType:'totp'}),'MFA enroll');
  const challenge=ok(await client.auth.mfa.challenge({factorId:factor.id}),'MFA challenge');
  ok(await client.auth.mfa.verify({factorId:factor.id,challengeId:challenge.id,code:totp(factor.totp.secret)}),'MFA verify');
  f.totp=factor.totp.secret; await save(fixtureFile,f);
  const course=ok(await client.from('courses').insert({title:`Recovery synthetic ${runId}`,category:'online',format:'test'}).select('id').single(),'course'); f.courseId=course.id;
  const row=ok(await service.from('students').select('id').eq('profile_id',f.users[1].id).single(),'student');
  ok(await service.from('students').update({status:'active'}).eq('id',row.id),'approve student');
  ok(await service.from('enrollments').insert({student_id:row.id,course_id:course.id,status:'active'}),'enroll');
  const objectPath=`synthetic/${runId}/resource.txt`, content=`GDI recovery fixture ${runId}`;
  ok(await service.storage.from('library-content').upload(objectPath,new Blob([content]),{contentType:'text/plain'}),'upload fixture');
  f.objects.push({bucket:'library-content',path:objectPath}); f.objectPath=objectPath; f.content=content; await save(fixtureFile,f);
  ok(await client.from('library_items').insert({title:`Recovery synthetic ${runId}`,type:'guide',is_free:false,course_id:course.id,file_url:objectPath}),'library');
  await save(fixtureFile,f); console.log('PASS hosted synthetic recovery fixture created.');
 } else if(mode==='backup-storage') {
  stage='enumerate private staging buckets';
  const buckets=ok(await service.storage.listBuckets(),'list buckets');
  assert.deepEqual(buckets.map(x=>x.id).sort(),['library-content','student-qrs']);
  assert.ok(buckets.every(x=>x.public===false));
  await mkdir(storageDir,{mode:0o700}); const entries=[]; let total=0;
  async function list(bucket,prefix){
   for(let offset=0;;offset+=100){
    const items=ok(await service.storage.from(bucket).list(prefix,{limit:100,offset,sortBy:{column:'name',order:'asc'}}),'list storage');
    for(const item of items){
     const key=prefix?`${prefix}/${item.name}`:item.name;
     if(item.id===null){await list(bucket,key);continue;}
     const blob=ok(await service.storage.from(bucket).download(key),'download storage');
     const bytes=Buffer.from(await blob.arrayBuffer()); total+=bytes.length;
     assert.ok(total<=512*1024*1024,'storage export exceeds limit');
     const file=randomUUID(); await writeFile(path.join(storageDir,file),bytes,{mode:0o600,flag:'wx'});
     entries.push({bucket,key,file,contentType:blob.type||'application/octet-stream'});
    }
    if(items.length<100)break;
   }
  }
  for(const bucket of buckets)await list(bucket.id,'');
  await save(storageManifest,entries); console.log('PASS private staging bucket bytes exported to runner-only storage.');
 } else if(mode==='restore-storage') {
  stage='restore object bytes to local stack';
  const entries=JSON.parse(await readFile(storageManifest,'utf8'));
  for(const entry of entries){
   assert.ok(['library-content','student-qrs'].includes(entry.bucket)); assert.match(entry.file,/^[0-9a-f-]{36}$/);
   const bytes=await readFile(path.join(storageDir,entry.file));
   ok(await service.storage.from(entry.bucket).upload(entry.key,bytes,{contentType:entry.contentType,upsert:false}),'restore object');
   const restored=ok(await service.storage.from(entry.bucket).download(entry.key),'verify object');
   assert.deepEqual(Buffer.from(await restored.arrayBuffer()),bytes);
  }
  console.log('PASS exported object bytes restored and compared locally.');
 } else if(mode==='verify') {
  stage='verify recovered synthetic authentication and RLS';
  const f=JSON.parse(await readFile(fixtureFile,'utf8'));
  ok(await student.auth.signInWithPassword({email:f.users[1].email,password:f.password}),'student login');
  ok(await other.auth.signInWithPassword({email:f.users[2].email,password:f.password}),'other login');
  const own=ok(await student.from('enrollments').select('course_id,status'),'student enrollment'); assert.ok(own.some(x=>x.course_id===f.courseId&&x.status==='active'));
  const others=ok(await other.from('enrollments').select('course_id,status'),'other enrollment'); assert.ok(!others.some(x=>x.course_id===f.courseId));
  const signed=ok(await student.storage.from('library-content').createSignedUrl(f.objectPath,60),'authorized object');
  const response=await fetch(signed.signedUrl); assert.equal(response.status,200); assert.equal(await response.text(),f.content);
  assert.ok((await other.storage.from('library-content').createSignedUrl(f.objectPath,60)).error);
  stage='verify recovered admin MFA';
  ok(await client.auth.signInWithPassword({email:f.users[0].email,password:f.password}),'admin login');
  const factors=ok(await client.auth.mfa.listFactors(),'factors'); const factor=factors.totp.find(x=>x.status==='verified'); assert.ok(factor);
  const challenge=ok(await client.auth.mfa.challenge({factorId:factor.id}),'challenge');
  ok(await client.auth.mfa.verify({factorId:factor.id,challengeId:challenge.id,code:totp(f.totp)}),'verify MFA');
  const course=ok(await client.from('courses').select('title').eq('id',f.courseId).single(),'course'); assert.equal(course.title,`Recovery synthetic ${f.runId}`);
  stage='verify local recovery application';
  browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']}); const page=await browser.newPage(); page.setDefaultTimeout(30000);
  await page.goto('http://127.0.0.1:13248/login'); await page.locator('input[type=email]').fill(f.users[0].email); await page.locator('input[type=password]').fill(f.password);
  await page.getByRole('button',{name:'Sign In to Master OS'}).click(); await page.waitForURL(/\/mfa/); await page.locator('#totp-code').fill(totp(f.totp));
  await page.getByRole('button',{name:'Verify and continue'}).click(); await page.waitForURL(/\/dashboard/);
  await page.goto('http://127.0.0.1:13248/academy/courses'); await page.getByText(`Recovery synthetic ${f.runId}`,{exact:true}).waitFor();
  console.log('PASS recovered fixture Auth, MFA, RLS, storage authorization and application browser.');
 } else {
  stage='narrow hosted fixture cleanup';
  let f; try {f=JSON.parse(await readFile(fixtureFile,'utf8'));} catch(e){if(e.code==='ENOENT'){console.log('No recovery fixture manifest to clean.');process.exit(0);}throw e;}
  assert.match(f.runId,/^[0-9a-f-]{36}$/); let failures=0;
  for(const obj of f.objects){
   assert.equal(obj.bucket,'library-content'); assert.equal(obj.path,`synthetic/${f.runId}/resource.txt`);
   try {if((await service.storage.from(obj.bucket).remove([obj.path])).error)failures++;} catch{failures++;}
  }
  for(const user of f.users){
   try {
    assert.match(user.id,/^[0-9a-f-]{36}$/); assert.ok(['admin','student','other'].some(k=>user.email===`gdi-test-${f.runId}-${k}@example.invalid`));
    const current=ok(await service.auth.admin.getUserById(user.id),'lookup');
    assert.equal(current.user.email,user.email); assert.equal(current.user.user_metadata.gdi_test_run,f.runId);
    if((await service.auth.admin.deleteUser(user.id)).error)failures++;
   } catch {failures++;}
  }
  if(failures)throw new Error('cleanup failed');
  console.log('PASS registered hosted synthetic users and objects cleaned; synthetic course/library metadata intentionally remains.');
 }
} catch { console.error(`::error title=Hosted staging recovery::Failed at ${stage}; sensitive details withheld.`); process.exitCode=1; }
finally {if(browser)await browser.close();}
